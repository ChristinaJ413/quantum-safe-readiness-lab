#!/usr/bin/env python3
"""
Quantum-Safe Migration Plan Generator
Reads CycloneDX CBOM JSON (output/cbom.json) and generates a structured,
prioritized 4-phase migration plan mapped directly to the NSA's 6 Immediate
Actions for Post-Quantum Cryptography transition.
"""

import sys
import json
import shutil
import datetime
from pathlib import Path


def load_cbom_findings(cbom_path: Path) -> list:
    """Load components and properties from CycloneDX CBOM JSON."""
    if not cbom_path.is_file():
        raise FileNotFoundError(f"CBOM JSON not found at: {cbom_path}")

    with open(cbom_path, "r", encoding="utf-8") as f:
        cbom = json.load(f)

    findings = []
    for comp in cbom.get("components", []):
        crypto_props = comp.get("cryptoProperties", {})
        det_ctx = crypto_props.get("detectionContext", {})
        props = {p.get("name"): p.get("value") for p in comp.get("properties", [])}

        findings.append({
            "findingId": props.get("findingId", comp.get("bom-ref", "")),
            "algorithm": comp.get("name", ""),
            "primitive": crypto_props.get("assetType", ""),
            "parameter": crypto_props.get("algorithmProperties", {}).get("parameter", ""),
            "filePath": det_ctx.get("filePath", ""),
            "lineNumber": det_ctx.get("lineNumber", 0),
            "snippet": det_ctx.get("snippet", ""),
            "usage": det_ctx.get("usage", ""),
            "ruleId": props.get("ruleId", ""),
            "quantumRisk": props.get("quantumRisk", "medium"),
            "priorityScore": float(props.get("priorityScore", 0.0)),
            "reason": props.get("reason", ""),
            "replacement": props.get("replacement", ""),
            "dataLifetimeYears": int(props.get("dataLifetimeYears", 3)),
            "businessImpact": props.get("businessImpact", "moderate")
        })

    return findings


def map_finding_to_phase(finding: dict) -> int:
    """
    Map a finding to one of the 4 migration phases based on rule ID and primitive:
    - Phase 0: Classical breaks (MD5, SHA-1, hardcoded secrets)
    - Phase 1: Quick wins (TLS 1.2/ciphers to TLS 1.3 + ML-KEM, AES-128 to AES-256)
    - Phase 2: Trust layer (RSA keygen, JWT RS256, ECDSA payment signatures to ML-DSA)
    - Phase 3: Hard-to-change systems (Firmware signing, embedded LMS/XMSS/ML-DSA-87)
    - None (-1): Quantum-safe baseline (AES-256, SHA-256)
    """
    rule_id = finding.get("ruleId", "")

    # Phase 0: Classical breaks and credential hygiene
    if rule_id in ["RULE-MD5", "RULE-SHA-1", "RULE-HARDCODED-SECRET"]:
        return 0

    # Phase 1: Data in transit and weak symmetric ciphers
    if rule_id in ["RULE-TLS-12", "RULE-RSA-STATIC-CIPHERS", "RULE-ECDHE-NODE", "RULE-AES-128-CBC"]:
        return 1

    # Phase 2: Application identity, tokens, and digital signatures
    if rule_id in ["RULE-RSA-KEYGEN", "RULE-JWT-RS256", "RULE-ECDSA-P256"]:
        return 2

    # Phase 3: Firmware signing and hard-to-change embedded/vendor systems
    if rule_id in ["RULE-FIRMWARE-SIGNER"]:
        return 3

    # Baseline quantum-safe (AES-256-GCM, SHA-256)
    return -1


def build_migration_plan(findings: list, target_name: str) -> dict:
    """Construct four-phase migration plan structure mapped to NSA Actions."""
    now_utc = datetime.datetime.now(datetime.timezone.utc).isoformat()

    phase_definitions = [
        {
            "phase": 0,
            "id": "phase-0-visibility",
            "name": "Phase 0: Visibility (Weeks 0-4)",
            "timeframe": "Weeks 0-4",
            "nsaActions": [
                "1) Inventory where cryptography is currently used",
                "Classical hygiene (not an NSA action)"
            ],
            "ownerRole": "Application Security Lead / DevSecOps Engineer",
            "businessReason": "Publish baseline inventory, assign asset owners, and fix classical breaks (MD5, SHA-1, hardcoded secrets) before beginning quantum migration.",
            "milestones": [
                "Publish and maintain automated Cryptography Bill of Materials (CBOM) in CI/CD pipeline.",
                "Externalize hardcoded JWT signing secrets into secure Key Management Service (such as HashiCorp Vault).",
                "Replace deprecated MD5 checksums and SHA-1 hashes with SHA-256 across all services.",
                "Assign cryptographic component owners across engineering and infrastructure squads."
            ]
        },
        {
            "phase": 1,
            "id": "phase-1-quick-wins",
            "name": "Phase 1: Quick wins (Months 1-3)",
            "timeframe": "Months 1-3",
            "nsaActions": [
                "2) Move TLS services to TLS 1.3 with approved crypto profiles"
            ],
            "ownerRole": "Platform Infrastructure & Cloud Engineering Lead",
            "businessReason": "Deploy TLS 1.3 with hybrid ML-KEM key exchange and upgrade AES-128 to AES-256 to protect data in transit against Harvest Now, Decrypt Later (HNDL).",
            "milestones": [
                "Upgrade Edge Nginx and API Gateway proxies to TLS 1.3 exclusively.",
                "Enable hybrid quantum-safe key exchange groups (X25519 + ML-KEM-768) on TLS endpoints.",
                "Disable legacy static RSA key transport and non-PFS cipher suites.",
                "Upgrade legacy batch archive encryption from AES-128-CBC to authenticated AES-256-GCM."
            ]
        },
        {
            "phase": 2,
            "id": "phase-2-trust-layer",
            "name": "Phase 2: Trust layer (Months 3-9)",
            "timeframe": "Months 3-9",
            "nsaActions": [
                "3) Stand up PQC Certificate Authorities and roots of trust",
                "4) Replace or reconfigure certificates, PKI, and code signing"
            ],
            "ownerRole": "Enterprise Security Architect & Core Payments Lead",
            "businessReason": "Stand up PQC-ready Certificate Authorities, reissue certificates, and move JWT and payment transaction signing to hybrid ML-DSA.",
            "milestones": [
                "Deploy PQC-ready Certificate Authority issuing ML-DSA certificates.",
                "Migrate JWT session token signing from RSA-2048 (RS256) to ML-DSA-65 (FIPS 204).",
                "Transition payment transaction authorization signatures from ECDSA P-256 to ML-DSA.",
                "Implement crypto-agility abstraction layer in authentication and payment microservices."
            ]
        },
        {
            "phase": 3,
            "id": "phase-3-hard-to-change",
            "name": "Phase 3: Hard-to-change systems (Months 9-18)",
            "timeframe": "Months 9-18",
            "nsaActions": [
                "5) Update and upgrade software and firmware to enable PQC",
                "6) Triage non-upgradable systems and add live detection for residual weak cryptography"
            ],
            "ownerRole": "Embedded Systems Lead & Vendor Risk Officer",
            "businessReason": "Migrate firmware signing to LMS/XMSS or ML-DSA-87, manage vendor upgrades, and isolate and monitor anything that cannot change.",
            "milestones": [
                "Transition firmware signing pipelines from RSA-2048 PSS to stateful hash-based LMS/XMSS (RFC 8554/8391) or ML-DSA-87.",
                "Deploy secure hardware root-of-trust verification for POS terminal bootloaders.",
                "Audit vendor software dependencies for PQC compliance milestones.",
                "Isolate and add live detection monitoring for non-upgradable legacy subsystems."
            ]
        }
    ]

    # Map findings into phases
    phase_findings_map = {0: [], 1: [], 2: [], 3: [], -1: []}
    for f in findings:
        phase_idx = map_finding_to_phase(f)
        phase_findings_map[phase_idx].append(f)

    phases = []
    total_findings_in_plan = 0

    for p_def in phase_definitions:
        p_idx = p_def["phase"]
        p_findings = phase_findings_map[p_idx]
        total_findings_in_plan += len(p_findings)

        phase_obj = {
            "phaseNumber": p_idx,
            "phaseId": p_def["id"],
            "name": p_def["name"],
            "timeframe": p_def["timeframe"],
            "nsaActions": p_def["nsaActions"],
            "ownerRole": p_def["ownerRole"],
            "businessReason": p_def["businessReason"],
            "milestones": p_def["milestones"],
            "findingIds": [f["findingId"] for f in p_findings],
            "findingsCount": len(p_findings),
            "findings": p_findings
        }
        phases.append(phase_obj)

    quantum_safe_baseline = phase_findings_map[-1]

    plan = {
        "title": "Quantum-Safe Cryptographic Migration Plan",
        "generatedAt": now_utc,
        "targetApplication": target_name,
        "frameworkAlignment": {
            "standards": [
                "NSA Advisory: Immediate Actions to Push Toward Post-Quantum (Dec 2, 2026)",
                "NIST Statement (Dec 3, 2026)",
                "NIST IR 8547: Transition Timelines (Deprecate quantum-vulnerable public key by 2030, disallow by 2035)",
                "FIPS 203 (ML-KEM), FIPS 204 (ML-DSA), FIPS 205 (SLH-DSA)"
            ]
        },
        "summary": {
            "totalFindingsAnalyzed": len(findings),
            "actionableMigrationFindings": total_findings_in_plan,
            "quantumSafeBaselineFindings": len(quantum_safe_baseline),
            "phase0FindingsCount": len(phase_findings_map[0]),
            "phase1FindingsCount": len(phase_findings_map[1]),
            "phase2FindingsCount": len(phase_findings_map[2]),
            "phase3FindingsCount": len(phase_findings_map[3])
        },
        "phases": phases,
        "quantumSafeBaseline": {
            "description": "Cryptographic assets currently meeting NIST post-quantum security requirements (AES-256, SHA-256).",
            "findingIds": [f["findingId"] for f in quantum_safe_baseline],
            "findings": quantum_safe_baseline
        }
    }

    return plan


def print_plan_summary(plan: dict):
    """Print an executive terminal view of the migration plan."""
    print("\n" + "=" * 80)
    print("           QUANTUM-SAFE MIGRATION PLAN - EXECUTIVE OVERVIEW")
    print("=" * 80)
    print(f"Target System            : {plan['targetApplication']}")
    print(f"Total Findings Categorized: {plan['summary']['totalFindingsAnalyzed']}")
    print(f"Requiring Migration      : {plan['summary']['actionableMigrationFindings']}")
    print(f"Baseline Quantum-Safe    : {plan['summary']['quantumSafeBaselineFindings']}")
    print("-" * 80)

    for phase in plan["phases"]:
        print(f"\n[{phase['name']}] ({phase['timeframe']})")
        print(f"  Owner Role     : {phase['ownerRole']}")
        print(f"  NSA Alignment  : {', '.join(phase['nsaActions'])}")
        print(f"  Business Reason: {phase['businessReason']}")
        print(f"  Findings ({phase['findingsCount']})  : {', '.join(phase['findingIds'])}")
        print("  Key Milestones :")
        for m in phase["milestones"][:2]:
            print(f"    * {m}")

    print("\n" + "=" * 80 + "\n")


def copy_to_app_data(cbom_path: Path, plan_path: Path, workspace_root: Path):
    """Copy generated cbom.json and migration-plan.json into app/src/data/ directory."""
    app_data_dir = workspace_root / "app" / "src" / "data"
    app_data_dir.mkdir(parents=True, exist_ok=True)

    dest_cbom = app_data_dir / "cbom.json"
    dest_plan = app_data_dir / "migration-plan.json"

    shutil.copy2(cbom_path, dest_cbom)
    shutil.copy2(plan_path, dest_plan)

    print(f"[+] Copied CBOM to: {dest_cbom}")
    print(f"[+] Copied Migration Plan to: {dest_plan}")


def main():
    script_dir = Path(__file__).resolve().parent
    workspace_root = script_dir.parent
    output_dir = script_dir / "output"
    cbom_path = output_dir / "cbom.json"
    plan_path = output_dir / "migration-plan.json"

    if not cbom_path.is_file():
        print(f"[*] CBOM not found at {cbom_path}. Running crypto_scan.py first...")
        import subprocess
        subprocess.run([sys.executable, str(script_dir / "crypto_scan.py")], check=True)

    print(f"[*] Reading CBOM from: {cbom_path}")
    findings = load_cbom_findings(cbom_path)

    print(f"[*] Building 4-phase Quantum-Safe Migration Plan mapped to NSA actions...")
    plan = build_migration_plan(findings, "acme-payments")

    output_dir.mkdir(parents=True, exist_ok=True)
    with open(plan_path, "w", encoding="utf-8") as f:
        json.dump(plan, f, indent=2)
    print(f"[+] Written Migration Plan to: {plan_path}")

    print_plan_summary(plan)

    # Copy files into app/src/data/
    copy_to_app_data(cbom_path, plan_path, workspace_root)


if __name__ == "__main__":
    main()
