import React, { useMemo, useState } from 'react';
import {
  ProgressBar,
  RadioButtonGroup,
  RadioButton,
  TextArea,
  Button,
  Tag
} from '@carbon/react';
import { RadarChart } from '@carbon/charts-react';
import {
  CheckmarkOutline,
  WarningAlt,
  Renew,
  Rocket,
  Edit,
  ArrowLeft,
  ArrowRight
} from '@carbon/icons-react';
import NavigationControls from '../components/NavigationControls';
import { useLab } from '../context/LabContext';
import { getQuestions, getIndustries } from '../data';
import {
  calculateFullAssessmentResult,
  getScoreFromAnswer
} from '../lib/scoring';

// Radar Chart Configuration for @carbon/charts (constant, so the chart is not re-initialised on every render)
const radarOptions = {
  title: 'Post-Quantum Maturity by Dimension (0–100)',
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
  height: '340px'
};

export default function ReadinessPage() {
  const questions = getQuestions();
  const industries = getIndustries();
  const {
    selectedIndustry,
    assessmentAnswers,
    setAssessmentAnswer,
    whereToStartSmall,
    setWhereToStartSmall
  } = useLab();

  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [showResults, setShowResults] = useState(false);

  // Get active industry object
  const currentIndustryObj =
    industries.find((ind) => ind.id === selectedIndustry) || industries[0];

  const currentQuestion = questions[currentQuestionIndex] || questions[0];
  const isLastQuestion = currentQuestionIndex === questions.length - 1;
  const isFirstQuestion = currentQuestionIndex === 0;

  // Selected answer for current question
  const currentAnswerId = assessmentAnswers[currentQuestion.id] || '';

  // Calculate assessment result
  const assessmentResult = useMemo(
    () => calculateFullAssessmentResult(assessmentAnswers, currentIndustryObj.startingUrgency),
    [assessmentAnswers, currentIndustryObj.startingUrgency]
  );

  const answeredCount = Object.keys(assessmentAnswers).length;
  const progressPercent = Math.round(((currentQuestionIndex + 1) / questions.length) * 100);

  const handleSelectOption = (optionId) => {
    setAssessmentAnswer(currentQuestion.id, optionId);
  };

  const handleNextQuestion = () => {
    if (isLastQuestion) {
      setShowResults(true);
    } else {
      setCurrentQuestionIndex((prev) => prev + 1);
    }
  };

  const handlePrevQuestion = () => {
    if (!isFirstQuestion) {
      setCurrentQuestionIndex((prev) => prev - 1);
    }
  };

  const getDimensionTagColor = (dim) => {
    switch (dim) {
      case 'visibility':
        return 'blue';
      case 'ownership':
        return 'teal';
      case 'agility':
        return 'purple';
      case 'roadmap':
        return 'magenta';
      default:
        return 'cool-gray';
    }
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

  return (
    <div className="lab-page-container">
      {/* Page Header */}
      <div style={{ marginBottom: '1.75rem' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.5rem' }}>
          <Tag type="teal" size="md">Stop 3 of 5</Tag>
          <Tag type="cool-gray" size="md">Interactive Diagnostic</Tag>
          <Tag type="purple" size="md">
            Industry Context: {currentIndustryObj.name}
          </Tag>
        </div>

        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: '1rem' }}>
          <div>
            <h1 style={{ fontSize: '2.25rem', fontWeight: 600, color: '#161616', letterSpacing: '-0.02em', margin: '0 0 0.5rem 0' }}>
              Readiness Check: 11-Question Cryptographic Diagnostic
            </h1>
            <p style={{ color: '#525252', fontSize: '1.05rem', margin: 0, maxWidth: '900px' }}>
              Evaluate your enterprise post-quantum cryptographic posture across four essential dimensions: Visibility, Ownership, Agility, and Roadmap.
            </p>
          </div>

          <Button
            kind={showResults ? 'secondary' : 'ghost'}
            size="md"
            renderIcon={showResults ? Edit : Rocket}
            onClick={() => setShowResults(!showResults)}
          >
            {showResults ? 'Edit Answers' : `View Results (${answeredCount}/${questions.length} answered)`}
          </Button>
        </div>
      </div>

      {!showResults ? (
        /* ================= QUESTIONNAIRE VIEW ================= */
        <div className="readiness-questionnaire-layout">
          {/* Progress Tracker */}
          <div className="readiness-progress-card">
            <div className="readiness-progress-meta">
              <span>
                <strong>Question {currentQuestion.number}</strong> of {questions.length}
              </span>
              <span>{progressPercent}% Complete ({answeredCount} answered)</span>
            </div>
            <ProgressBar
              value={progressPercent}
              max={100}
              size="big"
              label="Readiness check progress"
              hideLabel
            />

            {/* Quick jump pills */}
            <div className="question-jump-bar">
              {questions.map((q, idx) => {
                const isAnswered = !!assessmentAnswers[q.id];
                const isCurrent = idx === currentQuestionIndex;
                return (
                  <button
                    key={q.id}
                    type="button"
                    className={`q-jump-pill ${isCurrent ? 'current' : ''} ${isAnswered ? 'answered' : ''}`}
                    onClick={() => setCurrentQuestionIndex(idx)}
                    title={`Q${q.number}: ${q.text}`}
                  >
                    Q{q.number}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="readiness-question-row">
          {/* Active Question Box */}
          <div className="lab-card question-card">
            {/* Question Header & Meta */}
            <div className="question-header">
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', flexWrap: 'wrap' }}>
                <Tag type={getDimensionTagColor(currentQuestion.dimension)} size="md">
                  Dimension: {currentQuestion.dimension.toUpperCase()}
                </Tag>
                {currentQuestion.relevantRoles.map((role, idx) => (
                  <Tag key={idx} type="cool-gray" size="sm">
                    {role}
                  </Tag>
                ))}
              </div>

              <h2 className="question-title-text">
                {currentQuestion.number}. {currentQuestion.text}
              </h2>
            </div>

            {/* Radio Button Options */}
            <div className="question-options-list">
              <RadioButtonGroup
                name={`question-options-${currentQuestion.id}`}
                valueSelected={currentAnswerId}
                onChange={handleSelectOption}
                orientation="vertical"
              >
                {currentQuestion.options.map((opt) => (
                  <RadioButton
                    key={opt.id}
                    id={opt.id}
                    labelText={opt.text}
                    value={opt.id}
                    className="question-radio-item"
                  />
                ))}
              </RadioButtonGroup>
            </div>

            {/* Q10 Free Text Field */}
            {currentQuestion.captureFreeText && (
              <div className="q10-freetext-box" style={{ marginTop: '1.5rem' }}>
                <TextArea
                  id="where-to-start-small-input"
                  labelText="Where could your team start small? (Free-text candidate pilot scope)"
                  placeholder="e.g. Acme API Gateway proxy, customer login JWT service, or internal POS update firmware..."
                  rows={3}
                  value={whereToStartSmall}
                  onChange={(e) => setWhereToStartSmall(e.target.value)}
                />
              </div>
            )}

            {/* Question Step Controls */}
            <div className="question-actions-bar">
              <Button
                kind="secondary"
                size="md"
                renderIcon={ArrowLeft}
                onClick={handlePrevQuestion}
                disabled={isFirstQuestion}
              >
                Previous
              </Button>

              <div style={{ display: 'flex', gap: '1rem' }}>
                {isLastQuestion ? (
                  <Button
                    kind="primary"
                    size="md"
                    renderIcon={CheckmarkOutline}
                    onClick={() => setShowResults(true)}
                  >
                    View Assessment Scorecard
                  </Button>
                ) : (
                  <Button
                    kind="primary"
                    size="md"
                    renderIcon={ArrowRight}
                    onClick={handleNextQuestion}
                  >
                    Next Question
                  </Button>
                )}
              </div>
            </div>
          </div>

          </div>
        </div>
      ) : (
        /* ================= RESULTS / SCORECARD VIEW ================= */
        <div className="readiness-results-layout">
          {/* Top Scorecard Row */}
          <div className="results-scorecards-grid">
            {/* Card 1: Maturity & Readiness */}
            <div className="lab-card result-metric-card">
              <span className="result-metric-label">Overall Readiness Score</span>
              <div className="result-metric-number">
                {assessmentResult.readinessScore}
                <span className="result-metric-denom">/100</span>
              </div>
              <div style={{ marginTop: '0.75rem' }}>
                <Tag
                  type={getMaturityBadgeColor(assessmentResult.maturityLevel)}
                  size="md"
                >
                  Maturity: {assessmentResult.maturityLevel}
                </Tag>
              </div>
            </div>

            {/* Card 2: Urgency Level */}
            <div className="lab-card result-metric-card">
              <span className="result-metric-label">Calculated Urgency</span>
              <div className="result-metric-urgency">
                {assessmentResult.urgencyLevel.toUpperCase()}
              </div>
              <p style={{ fontSize: '0.825rem', color: '#525252', marginTop: '0.5rem', lineHeight: 1.4 }}>
                Derived from Q3 data retention lifespan + {currentIndustryObj.name} urgency baseline.
              </p>
            </div>

            {/* Card 3: Strategic Recommendation */}
            <div className="lab-card result-metric-card recommendation-card">
              <span className="result-metric-label">Recommended Strategy</span>
              <div className="result-metric-headline">
                {assessmentResult.recommendation.headline}
              </div>
              <p className="result-rec-desc">
                {assessmentResult.recommendation.description}
              </p>
            </div>
          </div>

          {/* Radar Chart & Dimension Scores */}
          <div className="results-radar-row">
            {/* Radar Chart Visual */}
            <div className="lab-card results-chart-card">
              <h3 style={{ fontSize: '1.2rem', fontWeight: 600, marginBottom: '0.5rem' }}>
                Cryptographic Posture Across 4 Dimensions
              </h3>
              <p style={{ color: '#525252', fontSize: '0.875rem', marginBottom: '1rem' }}>
                Benchmark score from 0 (unaware / ad-hoc) to 100 (fully automated & agile).
              </p>
              <div className="radar-chart-container">
                <RadarChart
                  data={assessmentResult.radarData}
                  options={radarOptions}
                />
              </div>
            </div>

            {/* Dimension Breakdown Cards */}
            <div className="results-dimension-grid">
              {/* Visibility */}
              <div className="dimension-score-box">
                <div className="dimension-score-header">
                  <Tag type="blue" size="sm">Q1, Q5, Q6</Tag>
                  <span className="dimension-score-val">{assessmentResult.dimensionScores.visibility}/100</span>
                </div>
                <h4>1. Cryptographic Visibility</h4>
                <p>Knowledge of algorithms, libraries, keys, and CBOM dependencies.</p>
              </div>

              {/* Ownership */}
              <div className="dimension-score-box">
                <div className="dimension-score-header">
                  <Tag type="teal" size="sm">Q2, Q9</Tag>
                  <span className="dimension-score-val">{assessmentResult.dimensionScores.ownership}/100</span>
                </div>
                <h4>2. Governance & Ownership</h4>
                <p>CISO/CIO accountability and remediation governance workflows.</p>
              </div>

              {/* Agility */}
              <div className="dimension-score-box">
                <div className="dimension-score-header">
                  <Tag type="purple" size="sm">Q4, Q7, Q11</Tag>
                  <span className="dimension-score-val">{assessmentResult.dimensionScores.agility}/100</span>
                </div>
                <h4>3. Technical Agility</h4>
                <p>Ability to swap algorithms rapidly and secure agentic AI pipelines.</p>
              </div>

              {/* Roadmap */}
              <div className="dimension-score-box">
                <div className="dimension-score-header">
                  <Tag type="magenta" size="sm">Q8, Q10</Tag>
                  <span className="dimension-score-val">{assessmentResult.dimensionScores.roadmap}/100</span>
                </div>
                <h4>4. Transition Roadmap</h4>
                <p>Funded PQC modernization initiatives and candidate pilot scope.</p>
              </div>
            </div>
          </div>

          {/* Candidate Pilot Scope Box */}
          {whereToStartSmall && (
            <div className="lab-card start-small-summary-card">
              <h4 style={{ fontSize: '1.1rem', fontWeight: 600, color: '#002d9c', marginBottom: '0.4rem' }}>
                Designated Candidate Discovery Scope (Q10):
              </h4>
              <p style={{ fontStyle: 'italic', color: '#161616', fontSize: '0.95rem', margin: 0 }}>
                "{whereToStartSmall}"
              </p>
            </div>
          )}

          {/* Action to Retake */}
          <div style={{ display: 'flex', justifyContent: 'center', marginTop: '1.5rem' }}>
            <Button
              kind="tertiary"
              renderIcon={Renew}
              onClick={() => {
                setShowResults(false);
                setCurrentQuestionIndex(0);
              }}
            >
              Review or Modify Assessment Answers
            </Button>
          </div>
        </div>
      )}

      {/* Bottom Page Navigation */}
      <NavigationControls
        backLabel="Back to Industries"
        nextLabel="Explore Sample CBOM Inventory"
      />
    </div>
  );
}
