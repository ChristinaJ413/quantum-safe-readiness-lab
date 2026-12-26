import React, { useState } from 'react';
import { Tag, Toggle } from '@carbon/react';
import {
  WarningFilled,
  CheckmarkFilled,
  Time,
  Education,
  Code
} from '@carbon/icons-react';
import NavigationControls from '../components/NavigationControls';
import HarvestNowDecryptLaterStrip from '../components/HarvestNowDecryptLaterStrip';
import TechnicalDeepDive from '../components/TechnicalDeepDive';
import VerticalTimeline from '../components/VerticalTimeline';
import GlossaryAccordion from '../components/GlossaryAccordion';

export default function LearnPage() {
  const [showTechnical, setShowTechnical] = useState(false);

  return (
    <div className="lab-page-container">
      {/* Page Badge & Header */}
      <div style={{ marginBottom: '1.75rem' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.5rem' }}>
          <Tag type="blue" size="md">Stop 1 of 5</Tag>
          <Tag type="cool-gray" size="md">Executive & Technical Briefing</Tag>
        </div>

        {/* Hero Section */}
        <div className="learn-hero-box">
          <h1 className="learn-hero-title">
            Today's encryption has an expiration date.
          </h1>
          <p className="learn-hero-subtitle">
            For years, post-quantum cryptography was treated as a distant 2035 milestone. Today, rapid advances in quantum computing hardware combined with AI-accelerated mathematical discoveries have compressed the migration timeline significantly. The cryptographic algorithms that protect nearly all modern digital transactions, identities, and secrets must now transition to standardized post-quantum algorithms.
          </p>
        </div>
      </div>

      {/* Three Pillars Summary Cards */}
      <div className="learn-three-cards-grid">
        {/* Card 1: What Breaks */}
        <div className="learn-pillar-card breaks-card">
          <div className="pillar-header">
            <div className="pillar-icon-box red">
              <WarningFilled size={22} />
            </div>
            <div>
              <Tag type="red" size="sm">Vulnerable</Tag>
              <h2 className="pillar-title">What Breaks</h2>
            </div>
          </div>
          <p className="pillar-text">
            <strong>RSA, ECC, Diffie-Hellman, DSA</strong>
          </p>
          <p className="pillar-desc">
            All public-key asymmetric algorithms relying on prime factorization or discrete logarithms can be solved by Shor's algorithm on a large quantum computer.
          </p>
          <div className="pillar-footer-tag red-bg">
            Breakable by a large quantum computer
          </div>
        </div>

        {/* Card 2: What's Still Fine */}
        <div className="learn-pillar-card fine-card">
          <div className="pillar-header">
            <div className="pillar-icon-box green">
              <CheckmarkFilled size={22} />
            </div>
            <div>
              <Tag type="green" size="sm">Quantum Safe</Tag>
              <h2 className="pillar-title">What's Still Fine</h2>
            </div>
          </div>
          <p className="pillar-text">
            <strong>AES-256, SHA-256 / SHA-384, SHA-3</strong>
          </p>
          <p className="pillar-desc">
            Symmetric ciphers and cryptographic hash functions are only affected by Grover's algorithm (quadratic search speedup). With larger key lengths and hash digests, they remain resilient against quantum attacks.
          </p>
          <div className="pillar-footer-tag green-bg">
            Still considered safe with larger key or hash sizes
          </div>
        </div>

        {/* Card 3: Why Now */}
        <div className="learn-pillar-card why-card">
          <div className="pillar-header">
            <div className="pillar-icon-box blue">
              <Time size={22} />
            </div>
            <div>
              <Tag type="blue" size="sm">Urgent Action</Tag>
              <h2 className="pillar-title">Why Now</h2>
            </div>
          </div>
          <p className="pillar-text">
            <strong>Harvest Now Decrypt Later + Dec 2026 Guidance</strong>
          </p>
          <p className="pillar-desc">
            Adversaries are actively archiving encrypted enterprise traffic today to retroactively decrypt it. In December 2026, an NSA advisory and an NY DFS industry letter both pointed to a cryptography inventory as an early step.
          </p>
          <div className="pillar-footer-tag blue-bg">
            Data with 5+ year lifespans is already at risk
          </div>
        </div>
      </div>

      {/* Animated Harvest Now, Decrypt Later Strip */}
      <div style={{ marginTop: '2rem' }}>
        <HarvestNowDecryptLaterStrip />
      </div>

      {/* Technical Version Toggle Section */}
      <div className="tech-toggle-bar">
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
          <Code size={20} className="tech-toggle-icon" />
          <div>
            <strong>Show me the technical version</strong>
            <p style={{ color: '#525252', fontSize: '0.875rem', margin: 0 }}>
              Deep dive into Shor's vs. Grover's mathematics, NIST FIPS 203/204/205 specs, and hybrid TLS 1.3 key exchange.
            </p>
          </div>
        </div>

        <Toggle
          id="technical-deep-dive-toggle"
          labelText="Show me the technical version"
          hideLabel={true}
          toggled={showTechnical}
          onToggle={(checked) => setShowTechnical(checked)}
          size="md"
        />
      </div>

      {/* Deep Dive (Collapsible with smooth reveal) */}
      {showTechnical && (
        <div style={{ marginTop: '1.5rem' }}>
          <TechnicalDeepDive />
        </div>
      )}

      {/* Vertical Transition Timeline */}
      <div style={{ marginTop: '2.5rem' }}>
        <VerticalTimeline />
      </div>

      {/* Interactive Glossary Accordion */}
      <div style={{ marginTop: '2.5rem' }}>
        <GlossaryAccordion />
      </div>

      {/* Bottom Navigation */}
      <NavigationControls
        nextLabel="Explore Industry Impact"
      />
    </div>
  );
}
