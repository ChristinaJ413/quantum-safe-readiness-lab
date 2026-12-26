import React from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { Button } from '@carbon/react';
import { ArrowLeft, ArrowRight, Rotate } from '@carbon/icons-react';

const STOPS = [
  '/learn',
  '/industries',
  '/readiness',
  '/inventory',
  '/next-step'
];

export default function NavigationControls({
  onNext,
  onBack,
  nextLabel,
  backLabel,
  disableNext = false,
  disableBack = false,
  customActions
}) {
  const navigate = useNavigate();
  const location = useLocation();

  const currentIndex = STOPS.indexOf(location.pathname);
  const isFirstStep = currentIndex <= 0;
  const isLastStep = currentIndex === STOPS.length - 1;

  const handleBack = () => {
    if (onBack) {
      onBack();
      return;
    }
    if (currentIndex > 0) {
      navigate(STOPS[currentIndex - 1]);
    }
  };

  const handleNext = () => {
    if (onNext) {
      onNext();
      return;
    }
    if (currentIndex >= 0 && currentIndex < STOPS.length - 1) {
      navigate(STOPS[currentIndex + 1]);
    } else if (isLastStep) {
      navigate(STOPS[0]);
    }
  };

  return (
    <div className="lab-nav-bottom-bar">
      <div>
        {!isFirstStep && (
          <Button
            kind="secondary"
            renderIcon={ArrowLeft}
            onClick={handleBack}
            disabled={disableBack}
          >
            {backLabel || 'Back'}
          </Button>
        )}
      </div>

      <div style={{ display: 'flex', gap: '1rem', alignItems: 'center' }}>
        {customActions}
        <Button
          kind="primary"
          renderIcon={isLastStep ? Rotate : ArrowRight}
          onClick={handleNext}
          disabled={disableNext}
        >
          {nextLabel || (isLastStep ? 'Restart Lab' : 'Next Stop')}
        </Button>
      </div>
    </div>
  );
}
