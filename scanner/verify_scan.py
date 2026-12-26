#!/usr/bin/env python3
"""
Scan Verification Tool
Checks that every PLANTED-n comment in sample-repo/acme-payments is matched
by at least one finding in the scanner output, and reports any missed items
or false positives (findings not near a PLANTED comment).
"""

import os
import sys
import re
import json
from pathlib import Path

# Line tolerance window for associating a finding with a PLANTED comment
LINE_TOLERANCE_BEFORE = 1
LINE_TOLERANCE_AFTER = 6


def find_planted_comments(repo_dir: Path) -> list:
    """Find all PLANTED-n comments across source files in the sample repo."""
    planted_items = []
    skip_dirs = {".git", "node_modules", "__pycache__", ".venv", "venv", "dist", "build"}
    planted_pattern = re.compile(r"(?:#|//|\*)\s*(PLANTED-(\d+)):\s*(.*)$")

    for root, dirs, files in os.walk(repo_dir):
        dirs[:] = [d for d in dirs if d not in skip_dirs]
        for f in files:
            file_path = Path(root) / f
            # Skip documentation, binaries, and CBOM files
            if file_path.suffix in [".md", ".json", ".csv", ".pyc", ".png", ".jpg", ".bin"]:
                continue

            rel_path = str(file_path.relative_to(repo_dir)).replace("\\", "/")

            try:
                with open(file_path, "r", encoding="utf-8", errors="ignore") as fh:
                    for line_idx, line in enumerate(fh, start=1):
                        match = planted_pattern.search(line)
                        if match:
                            tag, num_str, desc = match.groups()
                            planted_items.append({
                                "id": tag,
                                "number": int(num_str),
                                "file": rel_path,
                                "line": line_idx,
                                "description": desc.strip()
                            })
            except Exception as e:
                print(f"[Error] Reading {file_path}: {e}", file=sys.stderr)

    planted_items.sort(key=lambda x: x["number"])
    return planted_items


def load_findings_from_cbom(cbom_path: Path) -> list:
    """Extract findings list from CycloneDX CBOM JSON."""
    if not cbom_path.is_file():
        raise FileNotFoundError(f"CBOM JSON not found at: {cbom_path}")

    with open(cbom_path, "r", encoding="utf-8") as f:
        cbom = json.load(f)

    findings = []
    for comp in cbom.get("components", []):
        crypto_props = comp.get("cryptoProperties", {})
        det_ctx = crypto_props.get("detectionContext", {})
        props = {p.get("name"): p.get("value") for p in comp.get("properties", [])}

        finding_id = props.get("findingId") or comp.get("bom-ref", "")
        file_path = det_ctx.get("filePath", "")
        line_num = int(det_ctx.get("lineNumber", 0))

        findings.append({
            "id": finding_id,
            "file": file_path,
            "line": line_num,
            "algorithm": comp.get("name"),
            "primitive": crypto_props.get("assetType"),
            "risk": props.get("quantumRisk"),
            "ruleId": props.get("ruleId"),
            "priorityScore": float(props.get("priorityScore", 0.0)),
            "snippet": det_ctx.get("snippet")
        })

    return findings


def verify_scan(repo_dir: Path, cbom_path: Path) -> dict:
    """
    Verify coverage:
    1. Each planted item matched by at least 1 finding within line window.
    2. Each finding is near a planted item (no false positives).
    """
    planted_items = find_planted_comments(repo_dir)
    findings = load_findings_from_cbom(cbom_path)

    # Track matches
    planted_matches = {item["id"]: [] for item in planted_items}
    finding_to_plant = {f["id"]: None for f in findings}

    for finding in findings:
        f_file = finding["file"]
        f_line = finding["line"]

        best_match = None
        min_distance = 9999

        for item in planted_items:
            if item["file"] == f_file:
                # Check if finding is within window [item_line - tolerance_before, item_line + tolerance_after]
                if (item["line"] - LINE_TOLERANCE_BEFORE) <= f_line <= (item["line"] + LINE_TOLERANCE_AFTER):
                    distance = abs(f_line - item["line"])
                    if distance < min_distance:
                        min_distance = distance
                        best_match = item

        if best_match:
            planted_matches[best_match["id"]].append(finding)
            finding_to_plant[finding["id"]] = best_match["id"]

    # Identify misses and false positives
    missed_planted = [item for item in planted_items if len(planted_matches[item["id"]]) == 0]
    false_positives = [f for f in findings if finding_to_plant[f["id"]] is None]

    return {
        "planted_items": planted_items,
        "findings": findings,
        "planted_matches": planted_matches,
        "missed_planted": missed_planted,
        "false_positives": false_positives,
        "total_planted": len(planted_items),
        "total_findings": len(findings),
        "matched_planted_count": len(planted_items) - len(missed_planted),
        "is_perfect": len(missed_planted) == 0 and len(false_positives) == 0
    }


def print_verification_report(result: dict):
    """Format and print verification results to stdout."""
    print("\n" + "=" * 80)
    print("           QUANTUM-SAFE CBOM SCAN VERIFICATION REPORT")
    print("=" * 80)
    print(f"Target Repository Planted Items : {result['total_planted']}")
    print(f"Discovered CBOM Findings        : {result['total_findings']}")
    print(f"Planted Items Matched           : {result['matched_planted_count']} / {result['total_planted']}")
    print(f"Missed Planted Items            : {len(result['missed_planted'])}")
    print(f"False Positives (Unmatched)     : {len(result['false_positives'])}")
    print("-" * 80)

    print("\nPLANTED ITEMS COVERAGE DETAILS:")
    print("-" * 80)
    print(f"{'Plant ID':<12} {'Location':<30} {'Status':<10} {'Matched Findings'}")
    print("-" * 80)

    for item in result["planted_items"]:
        matches = result["planted_matches"][item["id"]]
        loc = f"{item['file']}:{item['line']}"
        if matches:
            f_ids = ", ".join([f"{m['id']} ({m['algorithm']} @ L{m['line']})" for m in matches])
            print(f"{item['id']:<12} {loc:<30} {'[MATCH]':<10} {f_ids}")
        else:
            print(f"{item['id']:<12} {loc:<30} {'[MISSED]':<10} None - {item['description']}")

    if result["false_positives"]:
        print("\n" + "-" * 80)
        print("FALSE POSITIVES (Findings not near any PLANTED comment):")
        print("-" * 80)
        for fp in result["false_positives"]:
            print(f"- {fp['id']}: {fp['file']}:{fp['line']} | {fp['algorithm']} ({fp['ruleId']})")
            print(f"  Snippet: {fp['snippet']}")

    print("\n" + "=" * 80)
    if result["is_perfect"]:
        print("  VERIFICATION SUCCESS: All 12 planted items found with 0 false positives! ")
    else:
        print("  VERIFICATION FAILED: Please adjust scanner/rules.yaml to fix discrepancies.")
    print("=" * 80 + "\n")


def main():
    script_dir = Path(__file__).resolve().parent
    repo_dir = (script_dir.parent / "sample-repo" / "acme-payments").resolve()
    cbom_path = (script_dir / "output" / "cbom.json").resolve()

    if not cbom_path.is_file():
        print(f"[*] CBOM not found at {cbom_path}. Running crypto_scan.py first...")
        import subprocess
        subprocess.run([sys.executable, str(script_dir / "crypto_scan.py")], check=True)

    result = verify_scan(repo_dir, cbom_path)
    print_verification_report(result)

    if not result["is_perfect"]:
        sys.exit(1)


if __name__ == "__main__":
    main()
