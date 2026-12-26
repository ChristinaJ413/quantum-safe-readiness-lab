# Quantum Safe Readiness Lab
Purpose: An interactive lab that explains post-quantum cryptography (PQC), checks how ready a team is, and shows what a crypto inventory looks like, ending with a plan for where to start.
Audience: Security leaders, architects, app dev leads, and data, privacy and risk teams. Mix of technical and non-technical.
Deliverables:
1. sample-repo/acme-payments: a small fake app with planted cryptography (safe and quantum-vulnerable).
2. scanner/: a Python script that scans the sample repo and writes a CycloneDX-style CBOM (cbom.json) plus findings.csv.
3. app/: a React + Vite web app using the open-source Carbon Design System (@carbon/react) with five pages: Learn, Industries, Readiness Check, Crypto Inventory, Report.
4. lab-guide/LAB_GUIDE.md: hands-on lab steps.
Rules:
- No backend, no login, no real client data. All content lives in JSON files under app/src/data/.
- Python code: clear, simple, intermediate level, with short comments.
- Plain-language first, technical detail behind a toggle.
- Facts come from public sources only: the NSA advisory "Immediate Actions to Push Toward Post-Quantum" (Dec 2, 2026); the NIST statement of Dec 3, 2026; NIST IR 8547 (quantum-vulnerable public-key crypto is deprecated after 2030 and disallowed after 2035); Executive Order 14412; and NIST standards FIPS 203 ML-KEM, FIPS 204 ML-DSA and FIPS 205 SLH-DSA.
- Label all industry stories as hypothetical examples.
