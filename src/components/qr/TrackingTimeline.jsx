import React from 'react';

function TrackingTimeline({ events = [] }) {
  if (!events || events.length === 0) {
    return (
      <div className="ttx-empty-box">
        <p>No tracking events have been recorded for this batch yet.</p>
      </div>
    );
  }

  return (
    <ol className="ttx-timeline" aria-label="Batch tracking history">
      {events.map((item, idx) => {
        const isCurrent = item.status === 'Current';
        const stepNumber = String(idx + 1).padStart(2, '0');

        return (
          <li
            key={item.id || `${item.event}-${idx}`}
            className={`ttx-timeline-item ${isCurrent ? 'ttx-timeline-current' : 'ttx-timeline-completed'}`}
          >
            <div className="ttx-timeline-rail" aria-hidden="true">
              <span className="ttx-timeline-node">{stepNumber}</span>
              {idx < events.length - 1 && <span className="ttx-timeline-line" />}
            </div>

            <div className="ttx-timeline-card">
              <div className="ttx-timeline-top">
                <h3 className="ttx-timeline-event">{item.event}</h3>
                <div className="ttx-timeline-meta">
                  <time className="ttx-timeline-time">{item.timestamp}</time>
                  <span
                    className={`ttx-status-badge ${
                      isCurrent ? 'ttx-status-current' : 'ttx-status-verified'
                    }`}
                  >
                    {item.status || 'Completed'}
                  </span>
                </div>
              </div>
              <p className="ttx-timeline-desc">{item.description}</p>
            </div>
          </li>
        );
      })}
    </ol>
  );
}

export default TrackingTimeline;
