/**
 * Readiness Assessment Scoring Engine
 * Pure functions for calculating cryptographic dimensions, readiness scores,
 * maturity levels, industry-adjusted urgency, and recommendations.
 */

export const DIMENSIONS = {
  visibility: ['q1', 'q5', 'q6'],
  ownership: ['q2', 'q9'],
  agility: ['q4', 'q7', 'q11'],
  roadmap: ['q8', 'q10']
};

export const URGENCY_LEVELS = ['low', 'medium', 'high', 'critical'];

/**
 * Extracts numeric score (0, 1, 3, 4) from a question answer value.
 * Handles number, option object, or answer ID format (e.g. "q1_3" -> 3).
 */
export function getScoreFromAnswer(answer) {
  if (answer === null || answer === undefined) return 0;
  if (typeof answer === 'number') return answer;
  if (typeof answer === 'object' && typeof answer.score === 'number') {
    return answer.score;
  }
  if (typeof answer === 'string') {
    if (answer.endsWith('_ns')) return 0;
    const match = answer.match(/_(\d+)$/);
    if (match) return parseInt(match[1], 10);
    const parsed = parseInt(answer, 10);
    if (!isNaN(parsed)) return parsed;
  }
  return 0;
}

/**
 * Calculates scores (0-100) for each of the 4 dimensions:
 * visibility, ownership, agility, roadmap.
 * Dimension score = average question score (0-4) * 25.
 */
export function calculateDimensionScores(answers = {}) {
  const result = {};

  for (const [dimension, questionIds] of Object.entries(DIMENSIONS)) {
    const scores = questionIds.map((qId) => getScoreFromAnswer(answers[qId]));
    const sum = scores.reduce((acc, val) => acc + val, 0);
    const avg = questionIds.length > 0 ? sum / questionIds.length : 0;
    result[dimension] = Math.round(avg * 25);
  }

  return result;
}

/**
 * Calculates overall readiness score (0-100) as the average of the 4 dimensions.
 */
export function calculateReadinessScore(dimensionScores = {}) {
  const keys = ['visibility', 'ownership', 'agility', 'roadmap'];
  const values = keys.map((k) => (typeof dimensionScores[k] === 'number' ? dimensionScores[k] : 0));
  const sum = values.reduce((acc, val) => acc + val, 0);
  return Math.round(sum / keys.length);
}

/**
 * Maps readiness score (0-100) to maturity level:
 * 0-24: Unaware
 * 25-49: Aware
 * 50-74: Preparing
 * 75-100: Agile
 */
export function getMaturityLevel(readinessScore) {
  if (readinessScore >= 75) return 'Agile';
  if (readinessScore >= 50) return 'Preparing';
  if (readinessScore >= 25) return 'Aware';
  return 'Unaware';
}

/**
 * Determines urgency level from Q3 data lifetime, raised one level
 * if the selected industry's startingUrgency is "high" or "highest" (capped at critical).
 */
export function calculateUrgency(q3Answer, industryStartingUrgency = 'medium') {
  // Base urgency from q3 answer
  let baseUrgency = 'medium';

  if (q3Answer !== undefined && q3Answer !== null) {
    if (typeof q3Answer === 'object' && q3Answer.urgencyLevel) {
      baseUrgency = q3Answer.urgencyLevel.toLowerCase();
    } else {
      const score = getScoreFromAnswer(q3Answer);
      if (typeof q3Answer === 'string' && q3Answer.includes('q3_0')) {
        baseUrgency = 'low';
      } else if (score >= 4) {
        baseUrgency = 'critical';
      } else if (score === 3) {
        baseUrgency = 'high';
      } else if (score === 1) {
        baseUrgency = 'medium';
      } else if (score === 0 && typeof q3Answer === 'string' && q3Answer.endsWith('_ns')) {
        baseUrgency = 'medium';
      } else {
        baseUrgency = 'low';
      }
    }
  }

  const indUrgency = (industryStartingUrgency || '').toLowerCase();
  const shouldEscalate = indUrgency === 'high' || indUrgency === 'highest';

  let currentIdx = URGENCY_LEVELS.indexOf(baseUrgency);
  if (currentIdx === -1) currentIdx = 1; // default to medium

  if (shouldEscalate && currentIdx < URGENCY_LEVELS.length - 1) {
    currentIdx += 1;
  }

  return URGENCY_LEVELS[currentIdx];
}

/**
 * Determines strategic recommendation based on readiness score and urgency:
 * - low readiness (<50) + high/critical urgency = "Act now"
 * - low readiness (<50) + low/medium urgency = "Get visibility"
 * - high readiness (>=50) + high/critical urgency = "Accelerate"
 * - high readiness (>=50) + low/medium urgency = "Stay agile"
 */
export function getRecommendation(readinessScore, urgencyLevel) {
  const isHighReadiness = readinessScore >= 50;
  const isHighUrgency = urgencyLevel === 'high' || urgencyLevel === 'critical';

  if (!isHighReadiness && isHighUrgency) {
    return {
      headline: 'Act now',
      description: 'Your organization has critical cryptographic exposure with high-retention data at risk, but low visibility and agility. Immediate executive sponsorship and discovery are essential.',
      badgeType: 'red'
    };
  }

  if (!isHighReadiness && !isHighUrgency) {
    return {
      headline: 'Get visibility',
      description: 'While immediate data lifespans are moderate, lack of cryptographic visibility creates unquantified blind spots. Establish an automated CBOM inventory as your foundational first step.',
      badgeType: 'magenta'
    };
  }

  if (isHighReadiness && isHighUrgency) {
    return {
      headline: 'Accelerate',
      description: 'You have strong governance foundations and high urgency. Move directly into priority environment pilot testing with hybrid TLS 1.3 and ML-DSA digital signatures.',
      badgeType: 'blue'
    };
  }

  return {
    headline: 'Stay agile',
    description: 'Your architecture has strong cryptographic agility and lower current data exposure. Maintain continuous CBOM monitoring and track emerging NIST/NSA guidance.',
    badgeType: 'green'
  };
}

/**
 * Generates radar chart formatted dataset for @carbon/charts
 */
export function formatRadarChartData(dimensionScores = {}) {
  return [
    { group: 'Readiness', dimension: 'Visibility', score: dimensionScores.visibility || 0 },
    { group: 'Readiness', dimension: 'Ownership', score: dimensionScores.ownership || 0 },
    { group: 'Readiness', dimension: 'Agility', score: dimensionScores.agility || 0 },
    { group: 'Readiness', dimension: 'Roadmap', score: dimensionScores.roadmap || 0 }
  ];
}

/**
 * Runs complete assessment scoring calculation
 */
export function calculateFullAssessmentResult(answers = {}, industryStartingUrgency = 'medium') {
  const dimensionScores = calculateDimensionScores(answers);
  const readinessScore = calculateReadinessScore(dimensionScores);
  const maturityLevel = getMaturityLevel(readinessScore);
  const urgencyLevel = calculateUrgency(answers.q3, industryStartingUrgency);
  const recommendation = getRecommendation(readinessScore, urgencyLevel);
  const radarData = formatRadarChartData(dimensionScores);

  return {
    dimensionScores,
    readinessScore,
    maturityLevel,
    urgencyLevel,
    recommendation,
    radarData,
    answeredCount: Object.keys(answers).filter((k) => answers[k] !== undefined && answers[k] !== null).length,
    totalQuestions: 11
  };
}
