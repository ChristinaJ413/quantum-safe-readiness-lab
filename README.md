# Quantum Safe Readiness Lab

An interactive lab that explains post-quantum cryptography (PQC), checks how ready a team is, and shows what a cryptography inventory looks like. It ends with a printable readiness report and a simple plan for where to start.

> **About this repo.** I built this lab during my Customer Success Engineering co-op at IBM (Fall 2026). This is my portfolio version. It is not an official IBM product, and it contains no client data.

It's written for both technical and non-technical readers: security leaders, architects, developers, and data and risk teams.

There is no backend and no login. All app content lives in JSON files under [`app/src/data/`](app/src/data). Industry stories are hypothetical examples.

## What is in the lab

- **Sample app:** a small fake payments app with planted cryptography, some safe and some quantum-vulnerable.
- **Scanner:** a Python script that scans the sample app and writes a CycloneDX-style Cryptography Bill of Materials (CBOM) and a findings CSV.
- **Web app:** React + Vite + IBM Carbon Design System (`@carbon/react`) with five pages: Learn, Industries, Readiness Check, Crypto Inventory and Report.
- **Lab guide:** a 30 to 45 minute hands-on guide.

## Run the scanner

Requires Python 3. The scanner uses only the standard library (PyYAML is optional). Run from the repo root:

```bash
python3 scanner/crypto_scan.py     # scan sample-repo/acme-payments, write cbom.json and findings.csv
python3 scanner/verify_scan.py     # check every planted finding was detected
python3 scanner/make_plan.py       # build the 4-phase migration plan and copy CBOM and plan into app/src/data/
```

Output goes to [`scanner/output/`](scanner/output). To scan another folder, pass it as an argument to `crypto_scan.py`.

## Run the app

Requires Node.js and npm.

```bash
cd app
npm install
npm run dev      # http://127.0.0.1:3000
npm test         # optional: unit tests
npm run build    # optional: production build
```

## Folder structure

```
.
├── PROJECT_BRIEF.md          Project purpose, audience and rules
├── app/                      React + Vite + Carbon web app
│   └── src/
│       ├── pages/            Learn, Industries, Readiness, Inventory, Report
│       ├── components/       Shared UI components
│       ├── context/          Lab state
│       ├── lib/              Scoring logic (with tests)
│       └── data/             JSON content (timeline, industries, questions, CBOM, plan)
├── sample-repo/
│   └── acme-payments/        Deliberately vulnerable demo app (not for production)
├── scanner/
│   ├── crypto_scan.py        Scans code and writes the CBOM and findings
│   ├── rules.yaml            Detection rules
│   ├── verify_scan.py        Checks scan results against planted findings
│   ├── make_plan.py          Builds the migration plan from the CBOM
│   └── output/               cbom.json, findings.csv, migration-plan.json
└── lab-guide/
    └── LAB_GUIDE.md          Hands-on lab steps (30 to 45 minutes)
```

## Built with IBM Bob

This lab was built with IBM Bob, an AI software engineering assistant. Bob helped to:

- Plan the lab and write the scanner, detection rules and verification script.
- Build the Carbon-based web app, its pages and the JSON content.
- Write the lab guide.
- Fact check the app content against the project brief.

In the lab itself, participants use an AI coding assistant (the guide uses Bob) to scan the sample app, explain findings, apply a fix and prove it with a re-scan. See [`lab-guide/LAB_GUIDE.md`](lab-guide/LAB_GUIDE.md).

## Reference facts

- Executive Order 14412: PQC deadlines for high-value federal systems (key establishment by Dec 31, 2030, signatures by Dec 31, 2031).
- NSA advisory "Immediate Actions to Push Toward Post-Quantum" (Dec 2, 2026) and NIST statement (Dec 3, 2026).
- NIST IR 8547: deprecate quantum-vulnerable public-key cryptography after 2030, disallow by 2035.
- NIST standards FIPS 203 (ML-KEM), FIPS 204 (ML-DSA) and FIPS 205 (SLH-DSA). IBM co-developed ML-KEM and ML-DSA.
