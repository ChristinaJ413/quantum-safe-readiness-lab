import cbomData from './cbom.json';
import migrationPlanData from './migration-plan.json';
import glossaryData from './glossary.json';
import timelineData from './timeline.json';
import industriesData from './industries.json';
import questionsData from './questions.json';
import actionsData from './actions.json';

/**
 * Centralized data loader module for Quantum Safe Readiness Lab
 */
export function getCBOM() {
  return cbomData;
}

export function getMigrationPlan() {
  return migrationPlanData;
}

export function getGlossary() {
  return glossaryData;
}

export function getTimeline() {
  return timelineData;
}

export function getIndustries() {
  return industriesData;
}

export function getQuestions() {
  return questionsData;
}

export function getActions() {
  return actionsData;
}

export function getCBOMFindings() {
  if (!cbomData || !cbomData.components) return [];

  return cbomData.components.map((comp) => {
    const cryptoProps = comp.cryptoProperties || {};
    const detCtx = cryptoProps.detectionContext || {};
    const props = {};
    (comp.properties || []).forEach((p) => {
      props[p.name] = p.value;
    });

    return {
      id: props.findingId || comp['bom-ref'],
      algorithm: comp.name,
      primitive: cryptoProps.assetType,
      parameter: (cryptoProps.algorithmProperties && cryptoProps.algorithmProperties.parameter) || '',
      filePath: detCtx.filePath || '',
      lineNumber: detCtx.lineNumber || 0,
      snippet: detCtx.snippet || '',
      usage: detCtx.usage || '',
      ruleId: props.ruleId || '',
      quantumRisk: props.quantumRisk || 'medium',
      priorityScore: parseFloat(props.priorityScore || '0'),
      reason: props.reason || '',
      replacement: props.replacement || '',
      dataLifetimeYears: parseInt(props.dataLifetimeYears || '3', 10),
      businessImpact: props.businessImpact || 'moderate'
    };
  });
}

export default {
  getCBOM,
  getMigrationPlan,
  getGlossary,
  getTimeline,
  getIndustries,
  getQuestions,
  getActions,
  getCBOMFindings
};
