#!/usr/bin/env python3
"""
Quantum-Safe CBOM Scanner
Scans source code repositories for cryptographic assets, classifies quantum risks,
and generates CycloneDX 1.6-compliant CBOM JSON and prioritized findings CSV.
"""

import os
import sys
import re
import json
import csv
import uuid
import datetime
from pathlib import Path

# Attempt to import PyYAML, with standard library fallback parser for portability
try:
    import yaml
    HAS_YAML = True
except ImportError:
    HAS_YAML = False


def clean_yaml_val(val: str) -> str:
    """Helper to unquote YAML values."""
    val = val.strip()
    if (val.startswith("'") and val.endswith("'")) or (val.startswith('"') and val.endswith('"')):
        val = val[1:-1]
        val = val.replace("''", "'")
    return val


def load_yaml_rules(rules_path: Path) -> list:
    """Load detection rules from YAML file using PyYAML or lightweight fallback parser."""
    if not rules_path.is_file():
        raise FileNotFoundError(f"Rules file not found at: {rules_path}")

    with open(rules_path, "r", encoding="utf-8") as f:
        content = f.read()

    if HAS_YAML:
        data = yaml.safe_load(content)
        return data.get("rules", [])

    # Built-in lightweight fallback parser for rules.yaml format
    rules = []
    current_rule = None
    for line in content.splitlines():
        line = line.rstrip()
        if not line or line.strip().startswith("#"):
            continue

        item_match = re.match(r"^\s*-\s*([a-zA-Z0-9_-]+):\s*(.*)$", line)
        field_match = re.match(r"^\s+([a-zA-Z0-9_-]+):\s*(.*)$", line)

        if item_match:
            if current_rule:
                rules.append(current_rule)
            key, val = item_match.groups()
            current_rule = {key.strip(): clean_yaml_val(val)}
        elif field_match and current_rule is not None:
            key, val = field_match.groups()
            current_rule[key.strip()] = clean_yaml_val(val)

    if current_rule:
        rules.append(current_rule)

    return rules


def get_context_metadata(file_path_str: str) -> tuple:
    """Derive data lifetime (years) and business impact based on folder and subsystem."""
    normalized_path = file_path_str.replace("\\", "/").lower()

    if "firmware" in normalized_path:
        return 15, "critical"
    elif "api/payments" in normalized_path or "payments" in normalized_path:
        return 7, "severe"
    elif "api/auth" in normalized_path or "auth" in normalized_path:
        return 5, "severe"
    elif "gateway" in normalized_path or "infra" in normalized_path:
        return 5, "severe"
    elif "legacy_reports" in normalized_path:
        return 3, "moderate"
    else:
        return 3, "moderate"


def calculate_priority_score(quantum_risk: str, lifetime_years: int, business_impact: str, primitive: str, file_path_str: str) -> float:
    """
    Compute priority score: riskWeight x lifetimeWeight x impactWeight.
    Adds +50% multiplier if the primitive is digital signature in firmware updates.
    """
    risk_weights = {
        "critical": 10.0,
        "high": 7.0,
        "medium": 4.0,
        "low": 1.0
    }
    impact_weights = {
        "critical": 3.0,
        "severe": 2.0,
        "moderate": 1.2,
        "low": 1.0
    }
    lifetime_weights = {
        15: 3.0,
        7: 2.0,
        5: 1.5,
        3: 1.0
    }

    r_w = risk_weights.get(quantum_risk.lower(), 4.0)
    i_w = impact_weights.get(business_impact.lower(), 1.2)
    l_w = lifetime_weights.get(lifetime_years, 1.0 if lifetime_years <= 3 else (lifetime_years / 5.0))

    base_score = r_w * l_w * i_w

    # +50% multiplier for firmware signing (long operational lifespan + critical blast radius)
    is_firmware_sig = (primitive.lower() == "signature") and ("firmware" in file_path_str.lower())
    if is_firmware_sig:
        base_score *= 1.5

    return round(base_score, 1)


def is_file_matching_language(file_path: Path, rule_lang: str) -> bool:
    """Check if file matches the rule language constraint."""
    rule_lang = rule_lang.lower()
    if rule_lang == "any":
        return True

    ext = file_path.suffix.lower()
    name = file_path.name.lower()

    if rule_lang == "python" and ext in [".py"]:
        return True
    if rule_lang == "javascript" and ext in [".js", ".jsx", ".ts", ".tsx", ".mjs", ".cjs"]:
        return True
    if rule_lang == "nginx" and (ext in [".conf"] or "nginx" in name):
        return True

    return False


def extract_current_function(lines: list, current_idx: int) -> str:
    """Infer enclosing function, method, or block name from previous lines."""
    for i in range(current_idx, -1, -1):
        line = lines[i].strip()
        py_func = re.match(r"^(?:async\s+)?def\s+([a-zA-Z0-9_]+)", line)
        if py_func:
            return f"{py_func.group(1)}()"
        js_func = re.match(r"^(?:const|let|var|function)\s+([a-zA-Z0-9_]+)", line)
        if js_func:
            return f"{js_func.group(1)}()"
        server_match = re.match(r"^server\s*=\s*https\.createServer", line)
        if server_match:
            return "https.createServer()"
        nginx_block = re.match(r"^(?:server|location)\s*([^\{]*)", line)
        if nginx_block:
            return f"nginx:{nginx_block.group(0).strip()}"
    return "module-level"


def scan_repository(target_dir: Path, rules: list) -> list:
    """Walk repository, match rules against files line-by-line, and gather findings."""
    compiled_rules = []
    for r in rules:
        try:
            compiled_rules.append({
                "rule": r,
                "regex": re.compile(r["pattern"])
            })
        except re.error as e:
            print(f"[Warning] Invalid regex in rule {r.get('id')}: {e}", file=sys.stderr)

    raw_findings = []
    # Ignore typical non-source directories
    skip_dirs = {".git", "node_modules", "__pycache__", ".venv", "venv", "dist", "build"}

    for root, dirs, files in os.walk(target_dir):
        dirs[:] = [d for d in dirs if d not in skip_dirs]
        for f in files:
            file_path = Path(root) / f
            # Skip binary, documentation, and CBOM files
            if file_path.suffix in [".pyc", ".png", ".jpg", ".ico", ".bin", ".md"] or "cbom.json" in f:
                continue

            try:
                with open(file_path, "r", encoding="utf-8", errors="ignore") as file_handle:
                    lines = file_handle.readlines()
            except Exception as e:
                print(f"[Warning] Could not read file {file_path}: {e}", file=sys.stderr)
                continue

            rel_file_str = str(file_path.relative_to(target_dir)).replace("\\", "/")

            for line_idx, line_str in enumerate(lines):
                stripped = line_str.strip()

                # Skip comment lines and import statements to focus on active cryptographic calls
                if (stripped.startswith("#") or stripped.startswith("//") or
                    stripped.startswith("/*") or stripped.startswith("*")):
                    continue

                if stripped.startswith("import ") or (stripped.startswith("from ") and "import " in stripped):
                    continue

                for compiled_item in compiled_rules:
                    rule = compiled_item["rule"]
                    if not is_file_matching_language(file_path, rule.get("language", "any")):
                        continue

                    match = compiled_item["regex"].search(line_str)
                    if match:
                        matched_text = match.group(0)
                        enclosing_func = extract_current_function(lines, line_idx)
                        lifetime, impact = get_context_metadata(rel_file_str)
                        risk = rule.get("quantumRisk", "medium")
                        primitive = rule.get("primitive", "symmetric")

                        # Elevate risk to critical if digital signature used in firmware signing
                        if primitive.lower() == "signature" and "firmware" in rel_file_str.lower():
                            risk = "critical"

                        priority = calculate_priority_score(risk, lifetime, impact, primitive, rel_file_str)
                        usage_guess = f"{Path(rel_file_str).name} -> {enclosing_func}"

                        raw_findings.append({
                            "rule_id": rule.get("id"),
                            "file": rel_file_str,
                            "line": line_idx + 1,
                            "matched_text": matched_text,
                            "snippet": stripped,
                            "algorithm": rule.get("algorithm"),
                            "parameter": rule.get("parameter"),
                            "primitive": primitive,
                            "quantumRisk": risk,
                            "reason": rule.get("reason"),
                            "replacement": rule.get("replacement"),
                            "usage": usage_guess,
                            "dataLifetimeYears": lifetime,
                            "businessImpact": impact,
                            "priorityScore": priority
                        })

    # Deduplicate findings on the same line (keep highest priorityScore)
    deduped_dict = {}
    for finding in raw_findings:
        key = (finding["file"], finding["line"])
        if key not in deduped_dict or finding["priorityScore"] > deduped_dict[key]["priorityScore"]:
            deduped_dict[key] = finding

    deduped_findings = list(deduped_dict.values())
    # Sort findings by priority score descending
    deduped_findings.sort(key=lambda x: x["priorityScore"], reverse=True)
    return deduped_findings


def write_cbom_json(findings: list, output_path: Path, target_dir_name: str):
    """Write findings as a CycloneDX 1.6-compliant Cryptography Bill of Materials (CBOM)."""
    now_utc = datetime.datetime.now(datetime.timezone.utc).isoformat()
    cbom = {
        "bomFormat": "CycloneDX",
        "specVersion": "1.6",
        "serialNumber": f"urn:uuid:{uuid.uuid4()}",
        "version": 1,
        "metadata": {
            "timestamp": now_utc,
            "tools": {
                "components": [
                    {
                        "type": "application",
                        "author": "Quantum Safe Readiness Lab",
                        "name": "Quantum-Safe CBOM Scanner",
                        "version": "1.0.0"
                    }
                ]
            },
            "component": {
                "type": "application",
                "name": target_dir_name,
                "version": "1.0.0"
            }
        },
        "components": []
    }

    for idx, item in enumerate(findings, start=1):
        component = {
            "type": "cryptographic-asset",
            "name": item["algorithm"],
            "bom-ref": f"crypto-asset-{idx}",
            "cryptoProperties": {
                "assetType": item["primitive"],
                "algorithmProperties": {
                    "name": item["algorithm"],
                    "parameter": item["parameter"],
                    "primitive": item["primitive"]
                },
                "detectionContext": {
                    "filePath": item["file"],
                    "lineNumber": item["line"],
                    "snippet": item["snippet"],
                    "usage": item["usage"]
                }
            },
            "properties": [
                {"name": "findingId", "value": f"FINDING-{idx:03d}"},
                {"name": "ruleId", "value": item["rule_id"]},
                {"name": "quantumRisk", "value": item["quantumRisk"]},
                {"name": "reason", "value": item["reason"]},
                {"name": "replacement", "value": item["replacement"]},
                {"name": "dataLifetimeYears", "value": str(item["dataLifetimeYears"])},
                {"name": "businessImpact", "value": item["businessImpact"]},
                {"name": "priorityScore", "value": str(item["priorityScore"])}
            ]
        }
        cbom["components"].append(component)

    output_path.parent.mkdir(parents=True, exist_ok=True)
    with open(output_path, "w", encoding="utf-8") as f:
        json.dump(cbom, f, indent=2)


def write_findings_csv(findings: list, output_path: Path):
    """Write prioritized findings to a CSV file."""
    output_path.parent.mkdir(parents=True, exist_ok=True)
    fieldnames = [
        "id", "file", "line", "algorithm", "parameter", "primitive",
        "quantumRisk", "priorityScore", "dataLifetimeYears", "businessImpact",
        "usage", "reason", "replacement", "snippet"
    ]
    with open(output_path, "w", newline="", encoding="utf-8") as f:
        writer = csv.DictWriter(f, fieldnames=fieldnames)
        writer.writeheader()
        for idx, item in enumerate(findings, start=1):
            row = {
                "id": f"FINDING-{idx:03d}",
                "file": item["file"],
                "line": item["line"],
                "algorithm": item["algorithm"],
                "parameter": item["parameter"],
                "primitive": item["primitive"],
                "quantumRisk": item["quantumRisk"],
                "priorityScore": item["priorityScore"],
                "dataLifetimeYears": item["dataLifetimeYears"],
                "businessImpact": item["businessImpact"],
                "usage": item["usage"],
                "reason": item["reason"],
                "replacement": item["replacement"],
                "snippet": item["snippet"]
            }
            writer.writerow(row)


def print_summary_table(findings: list):
    """Print an executive summary and top 5 prioritized findings table to stdout."""
    risk_counts = {"critical": 0, "high": 0, "medium": 0, "low": 0}
    for item in findings:
        r = item["quantumRisk"].lower()
        if r in risk_counts:
            risk_counts[r] += 1

    print("\n" + "=" * 78)
    print("           QUANTUM-SAFE CBOM SCANNER - EXECUTIVE SUMMARY")
    print("=" * 78)
    print(f"Total Cryptographic Assets Discovered: {len(findings)}")
    print(f"  - Critical Risk : {risk_counts['critical']:>3}  (Immediate migration required, high blast radius)")
    print(f"  - High Risk     : {risk_counts['high']:>3}  (Broken by Shor's algorithm / broken classical)")
    print(f"  - Medium Risk   : {risk_counts['medium']:>3}  (Weakened under Grover's algorithm)")
    print(f"  - Low Risk      : {risk_counts['low']:>3}  (Quantum-safe symmetric/hash primitives)")
    print("-" * 78)

    print("TOP 5 PRIORITIZED CRYPTO FINDINGS:")
    print("-" * 78)
    print(f"{'#':<3} {'Score':<7} {'Risk':<9} {'Algorithm':<14} {'Primitive':<14} {'File & Line'}")
    print("-" * 78)

    for i, item in enumerate(findings[:5], start=1):
        loc = f"{item['file']}:{item['line']}"
        print(f"{i:<3} {item['priorityScore']:<7.1f} {item['quantumRisk'].upper():<9} {item['algorithm']:<14} {item['primitive']:<14} {loc}")
    print("=" * 78 + "\n")


def main():
    script_dir = Path(__file__).resolve().parent
    default_target = script_dir.parent / "sample-repo" / "acme-payments"
    target_path = Path(sys.argv[1]) if len(sys.argv) > 1 else default_target
    target_path = target_path.resolve()

    rules_path = script_dir / "rules.yaml"
    output_dir = script_dir / "output"
    cbom_out = output_dir / "cbom.json"
    csv_out = output_dir / "findings.csv"

    print(f"[*] Loading detection rules from: {rules_path}")
    rules = load_yaml_rules(rules_path)
    print(f"[*] Loaded {len(rules)} detection rules.")

    print(f"[*] Scanning target directory: {target_path}")
    findings = scan_repository(target_path, rules)

    print(f"[*] Writing CycloneDX 1.6 CBOM to: {cbom_out}")
    write_cbom_json(findings, cbom_out, target_path.name)

    print(f"[*] Writing prioritized findings to: {csv_out}")
    write_findings_csv(findings, csv_out)

    print_summary_table(findings)


if __name__ == "__main__":
    main()
