# Acme Payments Certificate Authority & Public Key Infrastructure (Mock)

This directory documents the simulated Public Key Infrastructure (PKI) hierarchy used for TLS and mTLS across Acme Payments environments.

> **Security Note:** This repository contains no real private keys or active certificates. The metadata below illustrates a standard legacy enterprise PKI architecture for crypto-inventory scanning.

## Certificate Hierarchy

1. **Root CA (Simulated)**
   - Subject: `CN=Acme Enterprise Root CA 2018, O=Acme Payments Inc., C=US`
   - Algorithm: `RSA-2048`
   - Signature: `SHA256withRSA`
   - Validity: `2018 - 2038`
   - Status: Quantum-vulnerable (Requires migration to ML-DSA / stateful hash-based signatures)

2. **Issuing Intermediate CA (Simulated)**
   - Subject: `CN=Acme Payments Services Issuing CA G2, O=Acme Payments Inc., C=US`
   - Algorithm: `RSA-2048`
   - Signature: `SHA256withRSA`
   - Validity: `2020 - 2030`
   - Status: Quantum-vulnerable

3. **Leaf Server Certificate (`mock-server.crt`)**
   - Subject: `CN=payments.acme-internal.local, O=Acme Payments Inc., C=US`
   - Algorithm: `RSA-2048`
   - Signature: `SHA256withRSA`
   - Key Usage: `Digital Signature, Key Encipherment`
   - Extended Key Usage: `Server Authentication, Client Authentication`
   - Status: Quantum-vulnerable
