import React from 'react';
import { ClickableTile, Tag, Button } from '@carbon/react';
import {
  Finance,
  Hospital,
  Enterprise,
  Network_3,
  Plane,
  Flash,
  Industry,
  ShoppingCart,
  CheckmarkFilled,
  Idea,
  Time,
  Security,
  Rule,
  WarningAlt
} from '@carbon/icons-react';
import NavigationControls from '../components/NavigationControls';
import { useLab } from '../context/LabContext';
import { getIndustries } from '../data';

const ICON_MAP = {
  Finance: Finance,
  Hospital: Hospital,
  Government: Enterprise,
  Network_3: Network_3,
  Plane: Plane,
  Flash: Flash,
  Industry: Industry,
  ShoppingCart: ShoppingCart
};

function getUrgencyTagColor(urgency) {
  switch (urgency) {
    case 'highest':
      return 'red';
    case 'high':
      return 'magenta';
    case 'medium-high':
      return 'purple';
    case 'medium':
      return 'teal';
    default:
      return 'blue';
  }
}

export default function IndustriesPage() {
  const industries = getIndustries();
  const { selectedIndustry, setSelectedIndustry } = useLab();

  // Find active industry object or default to first
  const currentIndustry =
    industries.find((ind) => ind.id === selectedIndustry) || industries[0];

  const handleSelectIndustry = (industryId) => {
    setSelectedIndustry(industryId);
  };

  return (
    <div className="lab-page-container">
      {/* Page Header */}
      <div style={{ marginBottom: '1.75rem' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.5rem' }}>
          <Tag type="cyan" size="md">Stop 2 of 5</Tag>
          <Tag type="cool-gray" size="md">Real-World Context</Tag>
        </div>

        <h1 style={{ fontSize: '2.25rem', fontWeight: 600, color: '#161616', letterSpacing: '-0.02em', margin: '0 0 0.5rem 0' }}>
          Industry Explorer: Where Quantum Risk Meets Business Reality
        </h1>
        <p style={{ color: '#525252', fontSize: '1.05rem', lineHeight: 1.6, margin: 0, maxWidth: '1000px' }}>
          Quantum risk is not uniform. Industries with long-retention data, embedded hardware roots of trust, or regulated compliance frameworks face the highest immediate urgency. Select an industry below to examine its specific cryptographic exposure.
        </p>
      </div>

      {/* 8 Industries Clickable Tiles Grid */}
      <div className="industry-tiles-grid">
        {industries.map((ind) => {
          const isSelected = currentIndustry.id === ind.id;
          const IconComponent = ICON_MAP[ind.icon] || Industry;
          const urgencyColor = getUrgencyTagColor(ind.startingUrgency);

          return (
            <ClickableTile
              key={ind.id}
              onClick={() => handleSelectIndustry(ind.id)}
              className={`industry-tile ${isSelected ? 'industry-tile-selected' : ''}`}
            >
              <div className="industry-tile-header">
                <div className={`industry-tile-icon ${isSelected ? 'active' : ''}`}>
                  <IconComponent size={24} />
                </div>
                {isSelected && (
                  <CheckmarkFilled size={20} className="industry-selected-check" />
                )}
              </div>

              <h2 className="industry-tile-title">{ind.name}</h2>

              <div className="industry-tile-footer">
                <Tag type={urgencyColor} size="sm">
                  {ind.startingUrgency.toUpperCase()} URGENCY
                </Tag>
              </div>
            </ClickableTile>
          );
        })}
      </div>

      {/* Selected Industry Detail Panel */}
      <div className="lab-card industry-detail-panel">
        <div className="industry-detail-header">
          <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', flexWrap: 'wrap' }}>
            <h2 style={{ fontSize: '1.6rem', fontWeight: 600, margin: 0 }}>
              {currentIndustry.name}
            </h2>
            <Tag type={getUrgencyTagColor(currentIndustry.startingUrgency)} size="md">
              Starting Urgency: {currentIndustry.startingUrgency.toUpperCase()}
            </Tag>
          </div>
          <p style={{ color: '#525252', marginTop: '0.4rem', fontSize: '0.95rem' }}>
            Detailed cryptographic profile and hypothetical risk scenario for {currentIndustry.name}.
          </p>
        </div>

        {/* 4 Core Detail Sections */}
        <div className="industry-four-sections-grid">
          {/* Section 1: What data lives a long time */}
          <div className="industry-section-card">
            <div className="industry-section-title">
              <Time size={20} className="section-icon blue" />
              <h3>1. What Data Lives a Long Time</h3>
            </div>
            <ul className="industry-detail-list">
              {currentIndustry.longLivedData.map((item, idx) => (
                <li key={idx}>{item}</li>
              ))}
            </ul>
          </div>

          {/* Section 2: Where the crypto hides */}
          <div className="industry-section-card">
            <div className="industry-section-title">
              <Security size={20} className="section-icon purple" />
              <h3>2. Where the Crypto Hides</h3>
            </div>
            <ul className="industry-detail-list">
              {currentIndustry.cryptoHotspots.map((item, idx) => (
                <li key={idx}>{item}</li>
              ))}
            </ul>
          </div>

          {/* Section 3: Who's watching */}
          <div className="industry-section-card">
            <div className="industry-section-title">
              <Rule size={20} className="section-icon teal" />
              <h3>3. Who's Watching (Regulations)</h3>
            </div>
            <ul className="industry-detail-list">
              {currentIndustry.regulators.map((item, idx) => (
                <li key={idx}>
                  <strong>{item}</strong>
                </li>
              ))}
            </ul>
          </div>

          {/* Section 4: What could go wrong (Hypothetical Story) */}
          <div className="industry-section-card risk-story-card">
            <div className="industry-section-title">
              <WarningAlt size={20} className="section-icon red" />
              <h3>4. What Could Go Wrong</h3>
            </div>
            <div className="risk-story-box">
              <p className="risk-story-text">{currentIndustry.riskStory}</p>
            </div>
          </div>
        </div>

        {/* Question Callout Box */}
        <div className="industry-question-callout">
          <div style={{ display: 'flex', gap: '0.85rem', alignItems: 'flex-start' }}>
            <Idea size={24} className="question-icon" />
            <div>
              <strong style={{ fontSize: '0.95rem', color: '#002d9c' }}>
                Question to Ask Your Team:
              </strong>
              <p style={{ margin: '0.35rem 0 0 0', fontSize: '1rem', color: '#161616', fontWeight: 500 }}>
                "{currentIndustry.exampleQuestion}"
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Bottom Navigation */}
      <NavigationControls
        backLabel="Back to Learn"
        nextLabel="Proceed to Readiness Check"
      />
    </div>
  );
}
