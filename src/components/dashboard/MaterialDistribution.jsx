import React from 'react';

function MaterialDistribution({ items }) {
  return (
    <div className="distribution-panel">
      <p className="eyebrow">03 / MATERIAL COMPOSITION</p>
      <h2 className="dashboard-h2">
        Understanding what enters the <em>recovery stream.</em>
      </h2>
      <p className="panel-lead">
        Provisional material breakdown across recorded intake streams.
      </p>

      <div
        className="composition-strip"
        role="img"
        aria-label="Illustrative textile material distribution bar"
      >
        {items.map((item) => (
          <div
            key={item.label}
            className={`strip-segment tone-${item.tone}`}
            style={{ width: `${item.percentage}%` }}
            title={`${item.label}: ${item.percentage}%`}
          />
        ))}
      </div>

      <ul className="distribution-list">
        {items.map((item) => (
          <li key={item.label} className="distribution-row">
            <div className="distribution-row-header">
              <span className="distribution-label-wrap">
                <span className={`tone-swatch tone-${item.tone}`} aria-hidden="true" />
                <span className="distribution-label">{item.label}</span>
              </span>
              <span className="distribution-percent">{item.percentage}%</span>
            </div>
            <div className="distribution-track" aria-hidden="true">
              <div
                className={`distribution-fill tone-${item.tone}`}
                style={{ width: `${item.percentage}%` }}
              />
            </div>
          </li>
        ))}
      </ul>

      <p className="panel-footnote">
        Illustrative sample data — not verified fibre composition or laboratory blend analysis.
      </p>
    </div>
  );
}

export default MaterialDistribution;
