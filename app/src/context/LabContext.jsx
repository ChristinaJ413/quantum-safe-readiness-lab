import React, { createContext, useContext, useState, useEffect } from 'react';

const STORAGE_KEY = 'quantum_safe_lab_state';

const initialLabState = {
  selectedIndustry: 'financial-services',
  assessmentAnswers: {},
  whereToStartSmall: ''
};

const LabContext = createContext({
  ...initialLabState,
  setSelectedIndustry: () => {},
  setAssessmentAnswers: () => {},
  setAssessmentAnswer: () => {},
  setWhereToStartSmall: () => {},
  resetSession: () => {}
});

function loadStateFromStorage() {
  try {
    const raw = sessionStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      return {
        ...initialLabState,
        ...parsed
      };
    }
  } catch (err) {
    console.warn('[LabContext] Could not read from sessionStorage:', err);
  }
  return initialLabState;
}

function saveStateToStorage(state) {
  try {
    sessionStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch (err) {
    console.warn('[LabContext] Could not write to sessionStorage:', err);
  }
}

export function LabProvider({ children }) {
  const [state, setState] = useState(() => loadStateFromStorage());

  useEffect(() => {
    saveStateToStorage(state);
  }, [state]);

  const setSelectedIndustry = (industry) => {
    setState((prev) => ({ ...prev, selectedIndustry: industry }));
  };

  const setAssessmentAnswers = (answers) => {
    setState((prev) => ({ ...prev, assessmentAnswers: answers }));
  };

  const setAssessmentAnswer = (questionId, answer) => {
    setState((prev) => ({
      ...prev,
      assessmentAnswers: {
        ...prev.assessmentAnswers,
        [questionId]: answer
      }
    }));
  };

  const setWhereToStartSmall = (text) => {
    setState((prev) => ({ ...prev, whereToStartSmall: text }));
  };

  const resetSession = () => {
    setState(initialLabState);
    try {
      sessionStorage.removeItem(STORAGE_KEY);
    } catch (err) {
      console.warn('[LabContext] Could not clear sessionStorage:', err);
    }
  };

  const value = {
    selectedIndustry: state.selectedIndustry,
    assessmentAnswers: state.assessmentAnswers,
    whereToStartSmall: state.whereToStartSmall,
    setSelectedIndustry,
    setAssessmentAnswers,
    setAssessmentAnswer,
    setWhereToStartSmall,
    resetSession
  };

  return <LabContext.Provider value={value}>{children}</LabContext.Provider>;
}

export function useLab() {
  const context = useContext(LabContext);
  if (!context) {
    throw new Error('useLab must be used within a LabProvider');
  }
  return context;
}
