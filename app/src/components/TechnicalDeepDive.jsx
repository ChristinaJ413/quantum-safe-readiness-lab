import React from 'react';
import {
  DataTable,
  Table,
  TableHead,
  TableRow,
  TableHeader,
  TableBody,
  TableCell,
  Tag
} from '@carbon/react';
import { Chip, Network_4, WatsonHealthAiStatus } from '@carbon/icons-react';

const NIST_STANDARDS_HEADERS = [
  { key: 'standard', header: 'NIST Standard' },
  { key: 'algorithm', header: 'Algorithm & Type' },
  { key: 'parameterSets', header: 'Standardized Parameter Sets' },
  { key: 'replaces', header: 'What It Replaces' }
];

const NIST_STANDARDS_ROWS = [
  {
    id: 'fips-203',
    standard: 'FIPS 203',
    algorithm: 'ML-KEM (Module-Lattice Key Encapsulation Mechanism)',
    parameterSets: 'ML-KEM-512 (L1), ML-KEM-768 (L3 standard), ML-KEM-1024 (L5)',
    replaces: 'RSA key transport, ECDH (P-256, X25519) key exchange'
  },
  {
    id: 'fips-204',
    standard: 'FIPS 204',
    algorithm: 'ML-DSA (Module-Lattice Digital Signature Algorithm)',
    parameterSets: 'ML-DSA-44 (L2), ML-DSA-65 (L3 standard), ML-DSA-87 (L5)',
    replaces: 'RSA-PSS / PKCS#1 v1.5, ECDSA (P-256, P-384), Ed25519'
  },
  {
    id: 'fips-205',
    standard: 'FIPS 205',
    algorithm: 'SLH-DSA (Stateless Hash-Based Digital Signature Algorithm)',
    parameterSets: 'SLH-DSA-SHA2-128s/f, SLH-DSA-SHAKE-256s/f',
    replaces: 'RSA / ECDSA signatures (Zero-lattice fallback standard)'
  },
  {
    id: 'rfc-8554',
    standard: 'RFC 8554 / 8391',
    algorithm: 'LMS / HSS & XMSS (Stateful Hash-Based Signatures)',
    parameterSets: 'LMS_SHA256_M32_H10, XMSS-SHA2_10_256',
    replaces: 'Firmware update signing, embedded bootloaders, secure ROM'
  }
];

export default function TechnicalDeepDive() {
  return (
    <div className="lab-card technical-deep-dive-card">
      <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.75rem' }}>
        <Tag type="purple">Technical Deep Dive</Tag>
        <Tag type="blue">Cryptographic Theory & Standards</Tag>
      </div>

      <h3 style={{ fontSize: '1.35rem', fontWeight: 600, marginBottom: '0.5rem' }}>
        Mathematical Impact: Shor's vs. Grover's Algorithm
      </h3>
      <p style={{ color: '#525252', marginBottom: '1.5rem', lineHeight: 1.6 }}>
        Quantum computers threaten cryptography through two distinct mathematical mechanisms with fundamentally different blast radiuses.
      </p>

      {/* Comparison Grid */}
      <div className="tech-algo-grid">
        <div className="tech-algo-box algo-shor">
          <div className="tech-algo-title">
            <WatsonHealthAiStatus size={20} />
            <h4>Shor's Algorithm (1994)</h4>
          </div>
          <div className="tech-algo-stat critical">
            <strong>Impact: Catastrophic Breakdown (Polynomial Time)</strong>
          </div>
          <ul className="tech-algo-list">
            <li>
              <strong>Target Math:</strong> Solves integer factorization and discrete logarithms (polynomial time on a large fault-tolerant quantum computer).
            </li>
            <li>
              <strong>Affected Cryptosystems:</strong> RSA, ECC (Elliptic Curves), Diffie-Hellman, DSA, ECDSA.
            </li>
            <li>
              <strong>Outcome:</strong> Classical asymmetric key sizes (e.g. RSA-2048, P-256) provide <em>zero bits</em> of post-quantum security.
            </li>
            <li>
              <strong>Required Action:</strong> Full architectural replacement with NIST PQC standards (FIPS 203 / 204).
            </li>
          </ul>
        </div>

        <div className="tech-algo-box algo-grover">
          <div className="tech-algo-title">
            <Chip size={20} />
            <h4>Grover's Algorithm (1996)</h4>
          </div>
          <div className="tech-algo-stat moderate">
            <strong>Impact: Quadratic Speedup (Key Space Halved)</strong>
          </div>
          <ul className="tech-algo-list">
            <li>
              <strong>Target Math:</strong> Accelerates unstructured search problems from N steps down to roughly the square root of N steps.
            </li>
            <li>
              <strong>Affected Cryptosystems:</strong> Symmetric block ciphers (AES) and cryptographic hash functions (SHA-2, SHA-3).
            </li>
            <li>
              <strong>Outcome:</strong> AES-128 effective security drops to 64 bits (vulnerable). AES-256 retains 128 bits of security (fully quantum-safe).
            </li>
            <li>
              <strong>Required Action:</strong> Simple parameter upgrade to AES-256 and SHA-256/384; no protocol redesign needed.
            </li>
          </ul>
        </div>
      </div>

      {/* NIST Standards Table */}
      <div style={{ marginTop: '2.5rem' }}>
        <h3 style={{ fontSize: '1.25rem', fontWeight: 600, marginBottom: '0.5rem' }}>
          Official NIST Post-Quantum Standards (FIPS 203, 204, 205)
        </h3>
        <p style={{ color: '#525252', marginBottom: '1rem', fontSize: '0.925rem' }}>
          Published in August 2024 following an 8-year global standardization competition. IBM researchers co-developed ML-KEM and ML-DSA, two of the three NIST PQC standards.
        </p>

        <DataTable rows={NIST_STANDARDS_ROWS} headers={NIST_STANDARDS_HEADERS}>
          {({ rows, headers, getTableProps, getHeaderProps, getRowProps }) => (
            <Table {...getTableProps()} size="md">
              <TableHead>
                <TableRow>
                  {headers.map((header) => {
                    const { key: headerKey, ...headerProps } = getHeaderProps({ header });
                    return (
                      <TableHeader key={headerKey} {...headerProps}>
                        {header.header}
                      </TableHeader>
                    );
                  })}
                </TableRow>
              </TableHead>
              <TableBody>
                {rows.map((row) => {
                  const { key: rowKey, ...rowProps } = getRowProps({ row });
                  return (
                    <TableRow key={rowKey} {...rowProps}>
                      {row.cells.map((cell) => {
                        if (cell.info.header === 'standard') {
                          return (
                            <TableCell key={cell.id}>
                              <strong>{cell.value}</strong>
                            </TableCell>
                          );
                        }
                        return <TableCell key={cell.id}>{cell.value}</TableCell>;
                      })}
                    </TableRow>
                  );
                })}
              </TableBody>
            </Table>
          )}
        </DataTable>
      </div>

      {/* Hybrid Key Exchange Deep Dive */}
      <div className="hybrid-exchange-box" style={{ marginTop: '2.5rem' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.5rem' }}>
          <Network_4 size={20} />
          <h4 style={{ fontSize: '1.15rem', fontWeight: 600 }}>
            Hybrid Key Exchange Architecture in TLS 1.3
          </h4>
        </div>
        <p style={{ color: '#525252', lineHeight: 1.6, marginBottom: '1rem' }}>
          Because post-quantum algorithms are relatively new compared to 40-year-old RSA, industry standards (IETF, NIST, NSA) mandate
          <strong> Hybrid Key Encapsulation</strong> for TLS 1.3 data in transit during the multi-year transition period.
        </p>

        <div className="hybrid-steps-diagram">
          <div className="hybrid-step">
            <span className="hybrid-step-num">1</span>
            <div>
              <strong>Dual Public Key Client Hello</strong>
              <p>Client sends both classical (X25519) and post-quantum (ML-KEM-768) public key shares in the TLS ClientHello.</p>
            </div>
          </div>
          <div className="hybrid-step">
            <span className="hybrid-step-num">2</span>
            <div>
              <strong>Dual Key Encapsulation</strong>
              <p>Server encapsulates both secrets independently: SS(classical) and SS(PQC).</p>
            </div>
          </div>
          <div className="hybrid-step">
            <span className="hybrid-step-num">3</span>
            <div>
              <strong>Combined Key Derivation</strong>
              <p>K(session) = HKDF-Extract(salt, SS_classical || SS_PQC). Data remains secure unless <em>both</em> algorithms are broken.</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
