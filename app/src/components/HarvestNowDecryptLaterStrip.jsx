import React from 'react';
import { Tag } from '@carbon/react';
import { Locked, Unlocked, DataBackup, Security, Time } from '@carbon/icons-react';

export default function HarvestNowDecryptLaterStrip() {
  return (
    <div className="lab-card hndl-container">
      <div className="hndl-header">
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.5rem' }}>
          <Tag type="red" size="md">Threat Vector</Tag>
          <Tag type="cool-gray" size="md">Active Adversary Playbook</Tag>
        </div>
        <h3 style={{ fontSize: '1.25rem', fontWeight: 600 }}>
          Harvest Now, Decrypt Later (HNDL)
        </h3>
        <p style={{ color: '#525252', marginTop: '0.25rem', fontSize: '0.925rem' }}>
          Why long-lifespan data encrypted today is already at risk from future quantum systems.
        </p>
      </div>

      {/* Interactive / Animated Visual Strip */}
      <div className="hndl-visual-strip">
        <svg
          viewBox="0 0 960 220"
          className="hndl-svg"
          aria-label="Harvest Now Decrypt Later Attack Lifecycle"
          role="img"
        >
          <defs>
            <linearGradient id="streamGrad" x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="#0f62fe" stopOpacity="0.8" />
              <stop offset="50%" stopColor="#fa4d56" stopOpacity="0.8" />
              <stop offset="100%" stopColor="#8a3ffc" stopOpacity="0.8" />
            </linearGradient>

            <pattern id="gridPattern" width="20" height="20" patternUnits="userSpaceOnUse">
              <path d="M 20 0 L 0 0 0 20" fill="none" stroke="#e0e0e0" strokeWidth="0.8" />
            </pattern>
          </defs>

          {/* Background grid */}
          <rect x="0" y="0" width="960" height="220" fill="#fcfcfc" rx="6" />
          <rect x="0" y="0" width="960" height="220" fill="url(#gridPattern)" rx="6" />

          {/* Stage Connecting Paths */}
          <path
            d="M 180 110 L 400 110"
            fill="none"
            stroke="#0f62fe"
            strokeWidth="3"
            strokeDasharray="6,6"
            className="hndl-flow-line"
          />
          <path
            d="M 560 110 L 780 110"
            fill="none"
            stroke="#8a3ffc"
            strokeWidth="3"
            strokeDasharray="6,6"
            className="hndl-flow-line-future"
          />

          {/* Moving Data Packets */}
          <circle cx="280" cy="110" r="5" fill="#0f62fe" className="hndl-moving-packet hndl-packet-1" />
          <circle cx="340" cy="110" r="5" fill="#fa4d56" className="hndl-moving-packet hndl-packet-2" />
          <circle cx="670" cy="110" r="5" fill="#8a3ffc" className="hndl-moving-packet hndl-packet-3" />

          {/* STAGE 1: 2026 Intercept */}
          <g transform="translate(40, 45)">
            <rect width="180" height="130" rx="4" fill="#ffffff" stroke="#0f62fe" strokeWidth="2" />
            <rect width="180" height="32" rx="4" fill="#edf5ff" />
            <text x="12" y="21" fill="#0043ce" fontWeight="600" fontSize="13">1. Present Day (2026)</text>
            <text x="12" y="58" fill="#161616" fontWeight="600" fontSize="13">Transmit & Intercept</text>
            <text x="12" y="78" fill="#525252" fontSize="11">Data protected by classical</text>
            <text x="12" y="93" fill="#525252" fontSize="11">RSA / ECDHE key exchange.</text>
            <rect x="12" y="105" width="156" height="18" fill="#e0e0e0" rx="2" />
            <text x="20" y="118" fill="#161616" fontSize="10" fontWeight="500">Adversaries copy raw traffic</text>
          </g>

          {/* STAGE 2: Data Vault Storage */}
          <g transform="translate(390, 45)">
            <rect width="180" height="130" rx="4" fill="#ffffff" stroke="#fa4d56" strokeWidth="2" />
            <rect width="180" height="32" rx="4" fill="#fff1f1" />
            <text x="12" y="21" fill="#da1e28" fontWeight="600" fontSize="13">2. Cold Storage Vault</text>
            <text x="12" y="58" fill="#161616" fontWeight="600" fontSize="13">Harvest & Warehousing</text>
            <text x="12" y="78" fill="#525252" fontSize="11">Ciphertext archived indefinitely</text>
            <text x="12" y="93" fill="#525252" fontSize="11">in high-density data lakes.</text>
            <rect x="12" y="105" width="156" height="18" fill="#ffd7d9" rx="2" />
            <text x="20" y="118" fill="#750e13" fontSize="10" fontWeight="600">Zero active alerts triggered</text>
          </g>

          {/* STAGE 3: Future Quantum Decryption */}
          <g transform="translate(740, 45)">
            <rect width="180" height="130" rx="4" fill="#ffffff" stroke="#8a3ffc" strokeWidth="2" />
            <rect width="180" height="32" rx="4" fill="#f6f2ff" />
            <text x="12" y="21" fill="#6929c4" fontWeight="600" fontSize="13">3. Future Quantum Era</text>
            <text x="12" y="58" fill="#161616" fontWeight="600" fontSize="13">Retroactive Decryption</text>
            <text x="12" y="78" fill="#525252" fontSize="11">CRQC runs Shor's algorithm</text>
            <text x="12" y="93" fill="#525252" fontSize="11">to break stored RSA/ECC keys.</text>
            <rect x="12" y="105" width="156" height="18" fill="#e8daff" rx="2" />
            <text x="20" y="118" fill="#491d8b" fontSize="10" fontWeight="600">100% Plaintext Exposed</text>
          </g>
        </svg>
      </div>

      {/* Explanatory Callout Grid */}
      <div className="hndl-cards-grid">
        <div className="hndl-mini-card">
          <div className="hndl-mini-icon blue">
            <Security size={20} />
          </div>
          <div>
            <strong>1. Intercept Today</strong>
            <p>Adversaries copy encrypted enterprise traffic (TLS, VPN, API calls) without needing to break it immediately.</p>
          </div>
        </div>

        <div className="hndl-mini-card">
          <div className="hndl-mini-icon red">
            <DataBackup size={20} />
          </div>
          <div>
            <strong>2. Store In Bulk</strong>
            <p>Data storage costs are cheap. Encrypted archives are retained for 5, 10, or 20+ years waiting for computing breakthroughs.</p>
          </div>
        </div>

        <div className="hndl-mini-card">
          <div className="hndl-mini-icon purple">
            <Unlocked size={20} />
          </div>
          <div>
            <strong>3. Decrypt Tomorrow</strong>
            <p>Once a quantum computer factors the recorded public keys, historical data is exposed retroactively with zero recourse.</p>
          </div>
        </div>
      </div>
    </div>
  );
}
