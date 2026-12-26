import { describe, it, expect } from 'vitest';
import {
  calculateDimensionScores,
  calculateReadinessScore,
  getMaturityLevel,
  calculateUrgency,
  getRecommendation,
  calculateFullAssessmentResult,
  getScoreFromAnswer
} from './scoring';

describe('Readiness Scoring Engine', () => {
  describe('getScoreFromAnswer', () => {
    it('correctly parses answer ID format', () => {
      expect(getScoreFromAnswer('q1_0')).toBe(0);
      expect(getScoreFromAnswer('q1_1')).toBe(1);
      expect(getScoreFromAnswer('q1_3')).toBe(3);
      expect(getScoreFromAnswer('q1_4')).toBe(4);
      expect(getScoreFromAnswer('q1_ns')).toBe(0);
    });

    it('correctly handles raw numbers and objects', () => {
      expect(getScoreFromAnswer(4)).toBe(4);
      expect(getScoreFromAnswer({ score: 3 })).toBe(3);
      expect(getScoreFromAnswer(null)).toBe(0);
      expect(getScoreFromAnswer(undefined)).toBe(0);
    });
  });

  describe('calculateDimensionScores', () => {
    it('computes 0 when all answers are 0 or unanswered', () => {
      const scores = calculateDimensionScores({});
      expect(scores.visibility).toBe(0);
      expect(scores.ownership).toBe(0);
      expect(scores.agility).toBe(0);
      expect(scores.roadmap).toBe(0);
    });

    it('computes 100 when all answers are max (4)', () => {
      const allMax = {
        q1: 4, q5: 4, q6: 4, // visibility
        q2: 4, q9: 4,       // ownership
        q4: 4, q7: 4, q11: 4, // agility
        q8: 4, q10: 4       // roadmap
      };
      const scores = calculateDimensionScores(allMax);
      expect(scores.visibility).toBe(100);
      expect(scores.ownership).toBe(100);
      expect(scores.agility).toBe(100);
      expect(scores.roadmap).toBe(100);
    });

    it('computes accurate average x 25 for mixed scores', () => {
      const mixed = {
        q1: 'q1_3', q5: 'q5_1', q6: 'q6_4', // avg = (3+1+4)/3 = 2.666 -> 67
        q2: 'q2_4', q9: 'q9_0',             // avg = (4+0)/2 = 2.0 -> 50
        q4: 'q4_1', q7: 'q7_3', q11: 'q11_1', // avg = (1+3+1)/3 = 1.666 -> 42
        q8: 'q8_3', q10: 'q10_3'            // avg = (3+3)/2 = 3.0 -> 75
      };
      const scores = calculateDimensionScores(mixed);
      expect(scores.visibility).toBe(67);
      expect(scores.ownership).toBe(50);
      expect(scores.agility).toBe(42);
      expect(scores.roadmap).toBe(75);
    });
  });

  describe('calculateReadinessScore and getMaturityLevel', () => {
    it('calculates readiness score as average of 4 dimensions', () => {
      const dimensions = { visibility: 60, ownership: 40, agility: 80, roadmap: 60 };
      expect(calculateReadinessScore(dimensions)).toBe(60);
    });

    it('maps readiness score to correct maturity levels', () => {
      expect(getMaturityLevel(15)).toBe('Unaware');
      expect(getMaturityLevel(24)).toBe('Unaware');
      expect(getMaturityLevel(25)).toBe('Aware');
      expect(getMaturityLevel(49)).toBe('Aware');
      expect(getMaturityLevel(50)).toBe('Preparing');
      expect(getMaturityLevel(74)).toBe('Preparing');
      expect(getMaturityLevel(75)).toBe('Agile');
      expect(getMaturityLevel(100)).toBe('Agile');
    });
  });

  describe('calculateUrgency', () => {
    it('computes base urgency from q3 data lifetime answer', () => {
      expect(calculateUrgency('q3_0', 'medium')).toBe('low');
      expect(calculateUrgency('q3_1', 'medium')).toBe('medium');
      expect(calculateUrgency('q3_3', 'medium')).toBe('high');
      expect(calculateUrgency('q3_4', 'medium')).toBe('critical');
    });

    it('raises urgency one level for high startingUrgency industry', () => {
      // low -> medium
      expect(calculateUrgency('q3_0', 'high')).toBe('medium');
      // medium -> high
      expect(calculateUrgency('q3_1', 'high')).toBe('high');
      // high -> critical
      expect(calculateUrgency('q3_3', 'high')).toBe('critical');
      // critical -> critical (capped)
      expect(calculateUrgency('q3_4', 'high')).toBe('critical');
    });

    it('raises urgency one level for highest startingUrgency industry', () => {
      expect(calculateUrgency('q3_1', 'highest')).toBe('high');
      expect(calculateUrgency('q3_3', 'highest')).toBe('critical');
    });
  });

  describe('getRecommendation', () => {
    it('returns "Act now" for low readiness (<50) and high/critical urgency', () => {
      const rec = getRecommendation(35, 'critical');
      expect(rec.headline).toBe('Act now');
      expect(rec.badgeType).toBe('red');

      const recHigh = getRecommendation(45, 'high');
      expect(recHigh.headline).toBe('Act now');
    });

    it('returns "Get visibility" for low readiness (<50) and low/medium urgency', () => {
      const recLow = getRecommendation(30, 'low');
      expect(recLow.headline).toBe('Get visibility');

      const recMed = getRecommendation(40, 'medium');
      expect(recMed.headline).toBe('Get visibility');
    });

    it('returns "Accelerate" for high readiness (>=50) and high/critical urgency', () => {
      const rec = getRecommendation(65, 'high');
      expect(rec.headline).toBe('Accelerate');
      expect(rec.badgeType).toBe('blue');

      const recCrit = getRecommendation(80, 'critical');
      expect(recCrit.headline).toBe('Accelerate');
    });

    it('returns "Stay agile" for high readiness (>=50) and low/medium urgency', () => {
      const rec = getRecommendation(75, 'medium');
      expect(rec.headline).toBe('Stay agile');
      expect(rec.badgeType).toBe('green');
    });
  });

  describe('calculateFullAssessmentResult', () => {
    it('returns full composite assessment state', () => {
      const answers = {
        q1: 'q1_1', q2: 'q2_1', q3: 'q3_4', q4: 'q4_0',
        q5: 'q5_1', q6: 'q6_1', q7: 'q7_0', q8: 'q8_0',
        q9: 'q9_1', q10: 'q10_1', q11: 'q11_0'
      };
      const result = calculateFullAssessmentResult(answers, 'financial-services');
      expect(result.readinessScore).toBeLessThan(50);
      expect(result.urgencyLevel).toBe('critical');
      expect(result.recommendation.headline).toBe('Act now');
      expect(result.radarData.length).toBe(4);
    });
  });
});
