import React from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { ProgressIndicator, ProgressStep } from '@carbon/react';

const STOPS = [
  { path: '/learn', label: '1 Learn', description: 'Core Concepts & Urgency' },
  { path: '/industries', label: '2 Industries', description: 'Real-world Context' },
  { path: '/readiness', label: '3 Readiness Check', description: 'Interactive Assessment' },
  { path: '/inventory', label: '4 Crypto Inventory', description: 'CBOM & Vulnerabilities' },
  { path: '/next-step', label: '5 Your Next Step', description: 'Actionable Migration Plan' }
];

export default function ProgressIndicatorBar() {
  const location = useLocation();
  const navigate = useNavigate();

  const currentIndex = Math.max(
    0,
    STOPS.findIndex((s) => s.path === location.pathname)
  );

  return (
    <div className="lab-progress-wrapper">
      <div className="lab-progress-container">
        <ProgressIndicator
          currentIndex={currentIndex}
          spaceEqually
          onChange={(newIndex) => {
            if (STOPS[newIndex]) {
              navigate(STOPS[newIndex].path);
            }
          }}
        >
          {STOPS.map((stop, idx) => (
            <ProgressStep
              key={stop.path}
              label={stop.label}
              secondaryLabel={stop.description}
              current={idx === currentIndex}
              complete={idx < currentIndex}
              style={{ cursor: 'pointer' }}
            />
          ))}
        </ProgressIndicator>
      </div>
    </div>
  );
}
