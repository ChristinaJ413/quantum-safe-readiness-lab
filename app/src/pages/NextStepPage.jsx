import React, { useMemo } from 'react';
import { Tag, Button } from '@carbon/react';
import { RadarChart } from '@carbon/charts-react';
import {
  Printer,
  Launch,
  CheckmarkOutline,
  Calendar,
  Building,
  UserFollow,
  Catalog,
  Rotate
} from '@carbon/icons-react';
import NavigationControls from '../components/NavigationControls';
import { useLab } from '../context/LabContext';
import { getIndustries, getActions } from '../data';
import { calculateFullAssessmentResult } from '../lib/scoring';

// Radar Chart Configuration for @carbon/charts (constant, so the chart is not re-initialised on every render)
const radarOptions = {
  title: '4-Dimension Post-Quantum Maturity',
  radar: {
    axes: {
      angle: 'dimension',
      value: 'score'
    }
  },
  data: {
    groupMapsTo: 'group'
  },
  color: {
    scale: {
      Readiness: '#0f62fe'
    }
  },
  legend: {
    enabled: false
  },
  toolbar: {
    enabled: false
  },
  height: '320px'
};

export default function NextStepPage() {
  const industries = getIndustries();
  const allActions = getActions();

  const {
    selectedIndustry,
    assessmentAnswers,
    whereToStartSmall,
    resetSession
  } = useLab();

  // Find active industry object
  const currentIndustryObj =
    industries.find((ind) => ind.id === selectedIndustry) || industries[0];

  // Calculate scores
  const assessmentResult = useMemo(
    () => calculateFullAssessmentResult(assessmentAnswers, currentIndustryObj.startingUrgency),
    [assessmentAnswers, currentIndustryObj.startingUrgency]
  );

  const formattedDate = new Date().toLocaleDateString('en-US', {
    month: 'long',
    day: 'numeric',
    year: 'numeric'
  });

  // Determine top 3 actions personalized from lowest-scoring dimensions
  const topActions = useMemo(() => {
    const dimScores = assessmentResult.dimensionScores;
    // Sort dimensions by score ascending (lowest score = highest priority for action)
    const sortedDims = Object.entries(dimScores).sort((a, b) => a[1] - b[1]);
    const lowestThreeDims = sortedDims.slice(0, 3).map((item) => item[0]);

    // Pick top action per lowest dimension
    const selected = [];
    lowestThreeDims.forEach((dimKey) => {
      const action = allActions.find((a) => a.dimension === dimKey);
      if (action) {
        selected.push({
          ...action,
          dimScore: dimScores[dimKey]
        });
      }
    });

    return selected;
  }, [assessmentResult, allActions]);

  const handlePrint = () => {
    window.print();
  };

  const getMaturityBadgeColor = (level) => {
    switch (level) {
      case 'Agile':
        return 'green';
      case 'Preparing':
        return 'blue';
      case 'Aware':
        return 'purple';
      default:
        return 'red';
    }
  };

  const getUrgencyBadgeColor = (level) => {
    switch ((level || '').toLowerCase()) {
      case 'critical':
        return 'red';
      case 'high':
        return 'magenta';
      case 'medium':
        return 'purple';
      default:
        return 'teal';
    }
  };

  return (
    <div className="lab-page-container printable-report-container">
      {/* Print / Action Top Bar */}
      <div className="report-action-header no-print">
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
          <Tag type="magenta" size="md">Stop 5 of 5</Tag>
          <Tag type="cool-gray" size="md">Executive Readiness Report</Tag>
        </div>

        <div style={{ display: 'flex', gap: '0.75rem', alignItems: 'center', flexWrap: 'wrap' }}>
          <Button
            kind="secondary"
            size="md"
            renderIcon={Printer}
            onClick={handlePrint}
          >
            Download as PDF / Print
          </Button>

          <Button
            kind="ghost"
            size="md"
            renderIcon={Rotate}
            onClick={() => {
              if (window.confirm('Reset all lab answers and start fresh?')) {
                resetSession();
                window.location.href = '/learn';
              }
            }}
          >
            Restart Lab
          </Button>
        </div>
      </div>

      {/* ================= SECTION 1: REPORT HEADER ================= */}
      <div className="lab-card report-header-card">
        <div className="report-header-flex">
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.4rem' }}>
              <span className="report-subtitle-label">Self-Assessment Report</span>
            </div>
            <h1 className="report-main-title">Quantum Safe Readiness Snapshot</h1>
            <p className="report-header-sub">
              Strategic cryptographic readiness evaluation, risk prioritization, and initial migration recommendations.
            </p>
          </div>

          <div className="report-meta-box">
            <div className="report-meta-item">
              <Building size={16} />
              <span><strong>Industry: </strong>{currentIndustryObj.name}</span>
            </div>
            <div className="report-meta-item">
              <Calendar size={16} />
              <span><strong>Generated: </strong>{formattedDate}</span>
            </div>
            <div className="report-meta-item">
              <Catalog size={16} />
              <span><strong>Evaluation Framework: </strong>NIST IR 8547 & NSA PQC</span>
            </div>
          </div>
        </div>
      </div>

      {/* ================= SECTION 2: EXECUTIVE SUMMARY & RADAR ================= */}
      <div className="report-summary-radar-grid">
        {/* Metric Overview Card */}
        <div className="lab-card report-metrics-card">
          <h2 style={{ fontSize: '1.25rem', fontWeight: 600, marginBottom: '1rem' }}>
            Executive Assessment Overview
          </h2>

          <div className="snapshot-metrics-row">
            <div className="snapshot-metric-item">
              <span className="snapshot-metric-label">Readiness Score</span>
              <div className="snapshot-metric-score">
                {assessmentResult.readinessScore}
                <span className="snapshot-metric-denom">/100</span>
              </div>
              <Tag type={getMaturityBadgeColor(assessmentResult.maturityLevel)} size="sm">
                Maturity: {assessmentResult.maturityLevel}
              </Tag>
            </div>

            <div className="snapshot-metric-item">
              <span className="snapshot-metric-label">Calculated Urgency</span>
              <div className="snapshot-metric-urgency">
                {assessmentResult.urgencyLevel.toUpperCase()}
              </div>
              <Tag type={getUrgencyBadgeColor(assessmentResult.urgencyLevel)} size="sm">
                {currentIndustryObj.startingUrgency.toUpperCase()} BASELINE
              </Tag>
            </div>
          </div>

          {/* Strategic Recommendation Callout */}
          <div className="snapshot-rec-box">
            <span className="snapshot-rec-label">Recommended Strategy:</span>
            <div className="snapshot-rec-title">
              {assessmentResult.recommendation.headline}
            </div>
            <p className="snapshot-rec-desc">
              {assessmentResult.recommendation.description}
            </p>
          </div>

          {/* Dimension Scores Pills */}
          <div className="snapshot-dims-row">
            <div className="dim-pill">
              <span className="dim-pill-name">Visibility:</span>
              <span className="dim-pill-val">{assessmentResult.dimensionScores.visibility}/100</span>
            </div>
            <div className="dim-pill">
              <span className="dim-pill-name">Ownership:</span>
              <span className="dim-pill-val">{assessmentResult.dimensionScores.ownership}/100</span>
            </div>
            <div className="dim-pill">
              <span className="dim-pill-name">Agility:</span>
              <span className="dim-pill-val">{assessmentResult.dimensionScores.agility}/100</span>
            </div>
            <div className="dim-pill">
              <span className="dim-pill-name">Roadmap:</span>
              <span className="dim-pill-val">{assessmentResult.dimensionScores.roadmap}/100</span>
            </div>
          </div>
        </div>

        {/* Radar Chart Card */}
        <div className="lab-card report-radar-card">
          <h3 style={{ fontSize: '1.15rem', fontWeight: 600, marginBottom: '0.25rem' }}>
            Cryptographic Maturity Profile
          </h3>
          <p style={{ color: '#525252', fontSize: '0.85rem', marginBottom: '0.5rem' }}>
            Benchmark posture across the 4 operational pillars.
          </p>
          <div className="snapshot-radar-wrapper">
            <RadarChart data={assessmentResult.radarData} options={radarOptions} />
          </div>
        </div>
      </div>

      {/* ================= SECTION 3: TOP 3 PERSONALIZED ACTIONS ================= */}
      <div className="lab-card report-actions-card">
        <div style={{ marginBottom: '1.25rem' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.35rem' }}>
            <Tag type="blue">Personalized Guidance</Tag>
            <Tag type="cool-gray">Prioritized by Readiness Gaps</Tag>
          </div>
          <h2 style={{ fontSize: '1.4rem', fontWeight: 600, margin: 0 }}>
            Top 3 Recommended Actions for Your Team
          </h2>
          <p style={{ color: '#525252', fontSize: '0.925rem', marginTop: '0.25rem' }}>
            Tailored specifically from your lowest-scoring readiness dimensions to provide maximum immediate risk reduction.
          </p>
        </div>

        <div className="top-actions-grid">
          {topActions.map((action, idx) => (
            <div key={action.id} className="top-action-card">
              <div className="top-action-header">
                <span className="action-rank-badge">Action {idx + 1}</span>
                <Tag type="purple" size="sm">
                  {action.dimension.toUpperCase()} ({action.dimScore}/100)
                </Tag>
              </div>

              <h3 className="top-action-title">{action.title}</h3>
              <p className="top-action-desc">{action.description}</p>

              <div className="top-action-meta">
                <div>
                  <strong>Target Timeframe: </strong>
                  <span>{action.timeframe}</span>
                </div>
                <div>
                  <strong>Accountable Owner: </strong>
                  <span>{action.owner}</span>
                </div>
              </div>

              <div className="top-action-impact">
                <strong>Expected Impact: </strong>
                <span>{action.impact}</span>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* ================= SECTION 4: PLAN YOUR FIRST STEP ================= */}
      <div className="lab-card first-step-card">
        <div className="first-step-header">
          <Tag type="blue" size="md">Where to Begin</Tag>
          <h2 style={{ fontSize: '1.6rem', fontWeight: 700, margin: '0.4rem 0 0.5rem 0', color: '#002d9c' }}>
            Plan Your First Step
          </h2>
          <p className="first-step-sub">
            Start small. Pick one environment, find the cryptography in it, and use what you learn to plan the rest.
          </p>
        </div>

        <div className="first-step-columns-grid">
          <div className="first-step-col">
            <h3 className="first-step-col-title">
              <UserFollow size={18} className="first-step-icon blue" />
              What to line up:
            </h3>
            <ul className="first-step-checklist">
              <li><strong>Someone who owns the decision, such as a CISO or CIO</strong></li>
              <li>
                <strong>One place to start:</strong>
                <div className="candidate-scope-pill">
                  {whereToStartSmall ? (
                    <span><strong>Your scope: </strong>"{whereToStartSmall}"</span>
                  ) : (
                    <span><strong>Example scope: </strong>One important app or API gateway (e.g. {currentIndustryObj.cryptoHotspots[0]})</span>
                  )}
                </div>
              </li>
              <li><strong>A list of the systems and data that matter most</strong></li>
            </ul>
          </div>

          <div className="first-step-col">
            <h3 className="first-step-col-title">
              <CheckmarkOutline size={18} className="first-step-icon green" />
              What to aim for:
            </h3>
            <ul className="first-step-checklist">
              <li><strong>An inventory of where cryptography is used</strong></li>
              <li><strong>A ranked list of what to fix first</strong></li>
              <li><strong>A phased migration plan</strong></li>
            </ul>
          </div>
        </div>

        <div className="first-step-footer">
          <span>Read more about the standards:</span>
          <a
            href="https://csrc.nist.gov/projects/post-quantum-cryptography"
            target="_blank"
            rel="noopener noreferrer"
            className="resource-link"
          >
            NIST Post-Quantum Cryptography project
            <Launch size={16} />
          </a>
        </div>
      </div>

      {/* Report Disclaimer Line */}
      <div className="report-disclaimer-box">
        <p className="disclaimer-text">
          * Disclaimer: Portfolio project, not an official IBM product. Self-assessment for discussion only. Not a formal security audit, compliance certification, or legal opinion.
        </p>
      </div>

      {/* Navigation Controls (Hidden in Print) */}
      <div className="no-print">
        <NavigationControls
          backLabel="Back to Crypto Inventory"
          nextLabel="Restart Lab Experience"
        />
      </div>
    </div>
  );
}
