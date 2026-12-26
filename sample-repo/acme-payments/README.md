# Acme Payments (Demo Application)

> **WARNING / DISCLAIMER:**
> This repository is a **deliberately vulnerable demo application** created exclusively for the **Quantum Safe Readiness Lab**. It is **NOT** meant to run in production, process real transactions, or handle live payment credentials. It exists solely to be analyzed by cryptography inventory scanners and Quantum-Safe CBOM tooling.

---

## Overview

Acme Payments represents a synthetic payment processing gateway and settlement service. It contains a representative mix of:
- **Quantum-Vulnerable Cryptography** (e.g. RSA key generation, RS256 JWT signatures, ECDSA P-256 transaction signing, TLS 1.2 RSA/ECDHE cipher suites)
- **Quantum-Resistant / Symmetric Cryptography** (e.g. AES-256-GCM, SHA-256 hashing)
- **Deprecated / Broken Classical Cryptography** (e.g. MD5 checksums, SHA-1 hashing, AES-128-CBC)

---

## Planted Cryptography Map

The repository contains exactly 12 planted cryptographic implementations tagged with `# PLANTED-n` (or `// PLANTED-n`) comments for validation:

| Plant ID | File | Cryptographic Operation | Classification |
|---|---|---|---|
| **PLANTED-1** | [`api/auth.py`](api/auth.py:11) | RSA-2048 key generation (`cryptography` library) | Quantum-Vulnerable (Asymmetric KeyGen) |
| **PLANTED-2** | [`api/auth.py`](api/auth.py:27) | JWT token signing with RS256 (`PyJWT`) | Quantum-Vulnerable (Asymmetric Signature) |
| **PLANTED-3** | [`api/payments.py`](api/payments.py:9) | ECDSA P-256 signing of payment instructions | Quantum-Vulnerable (Asymmetric Signature) |
| **PLANTED-4** | [`api/payments.py`](api/payments.py:18) | AES-256-GCM authenticated encryption for card tokens | Quantum-Safe (Symmetric 256-bit) |
| **PLANTED-5** | [`api/payments.py`](api/payments.py:26) | SHA-256 hashing for transaction integrity checksums | Quantum-Safe (Collision-Resistant Hash) |
| **PLANTED-6** | [`api/legacy_reports.py`](api/legacy_reports.py:9) | SHA-1 hashing for legacy record deduplication | Deprecated Classical (Collision-Vulnerable) |
| **PLANTED-7** | [`api/legacy_reports.py`](api/legacy_reports.py:16) | MD5 checksum for legacy export verification | Broken Classical |
| **PLANTED-8** | [`api/legacy_reports.py`](api/legacy_reports.py:23) | AES-128-CBC encryption for legacy export batches | Legacy Symmetric (Short key / CBC mode) |
| **PLANTED-9** | [`gateway/server.js`](gateway/server.js:10) | Node.js HTTPS server TLS 1.2 with ECDHE P-256 | Quantum-Vulnerable Key Exchange (HNDL risk) |
| **PLANTED-10** | [`infra/nginx.conf`](infra/nginx.conf:14) | Nginx TLS 1.2 configuration with RSA key exchange suites | Quantum-Vulnerable Key Exchange & Ciphers |
| **PLANTED-11** | [`firmware/update_signer.py`](firmware/update_signer.py:7) | RSA-2048 PSS signing of POS terminal firmware update | Quantum-Vulnerable (Long-lived signature) |
| **PLANTED-12** | [`api/auth.py`](api/auth.py:8) | Hardcoded secret key fallback string | Insecure Credential Management |

---

## Directory Structure

```text
acme-payments/
├── README.md
├── api/
│   ├── auth.py              # Auth & session token issuance (RSA, JWT RS256, Secret key)
│   ├── payments.py          # Payment processing & token vault (ECDSA P-256, AES-256-GCM, SHA-256)
│   └── legacy_reports.py    # Legacy batch reporting (SHA-1, MD5, AES-128-CBC)
├── gateway/
│   └── server.js            # API gateway TLS 1.2 endpoint (ECDHE-P256)
├── firmware/
│   └── update_signer.py     # POS terminal firmware package signer (RSA-2048 PSS)
└── infra/
    ├── nginx.conf           # Reverse proxy TLS configuration (RSA key exchange suites)
    └── certs/
        └── README.md        # Simulated RSA-2048 certificate hierarchy documentation
```
