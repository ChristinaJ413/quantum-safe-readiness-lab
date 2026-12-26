import React from 'react';
import { Tag } from '@carbon/react';
import { getTimeline } from '../data';
import { Calendar, Time, WarningAlt, Certificate, CheckmarkOutline } from '@carbon/icons-react';

export default function VerticalTimeline() {
  const events = getTimeline();

  const getEventIcon = (tagType) => {
    switch (tagType) {
      case 'red':
        return <WarningAlt size={16} />;
      case 'green':
        return <Certificate size={16} />;
      case 'purple':
      case 'magenta':
        return <Time size={16} />;
      default:
        return <Calendar size={16} />;
    }
  };

  return (
    <div className="lab-card timeline-card">
      <div style={{ marginBottom: '1.5rem' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.5rem' }}>
          <Tag type="blue">Regulatory & Standards Roadmap</Tag>
          <Tag type="cool-gray">2024 – 2035</Tag>
        </div>
        <h3 style={{ fontSize: '1.35rem', fontWeight: 600 }}>
          Global Transition Milestones & Mandates
        </h3>
        <p style={{ color: '#525252', marginTop: '0.25rem' }}>
          Key NIST standards, NSA directives, regulatory enforcement, and formal deprecation deadlines.
        </p>
      </div>

      <div className="vertical-timeline-container">
        {events.map((evt, idx) => (
          <div key={evt.id || idx} className="v-timeline-item">
            <div className="v-timeline-marker-col">
              <div className={`v-timeline-dot dot-${evt.tagType || 'blue'}`}>
                {getEventIcon(evt.tagType)}
              </div>
              {idx < events.length - 1 && <div className="v-timeline-connector" />}
            </div>

            <div className="v-timeline-content-col">
              <div className="v-timeline-meta">
                <span className="v-timeline-date">{evt.date}</span>
                <Tag type={evt.tagType || 'blue'} size="sm">
                  {evt.tag}
                </Tag>
                <span className="v-timeline-authority">{evt.authority}</span>
              </div>

              <h4 className="v-timeline-title">{evt.title}</h4>
              <p className="v-timeline-desc">{evt.description}</p>

              {evt.impact && (
                <div className="v-timeline-impact">
                  <strong>Strategic Impact: </strong>
                  <span>{evt.impact}</span>
                </div>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
