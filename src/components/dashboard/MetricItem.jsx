import React from 'react';

function MetricItem({ index, label, value, unit, description }) {
  return (
    <article className="metric-item">
      <div className="metric-meta">
        <span className="metric-index">{index}</span>
        <span className="metric-label">{label}</span>
      </div>
      <div className="metric-value-row">
        <span className="metric-value">{value}</span>
        {unit && <span className="metric-unit">{unit}</span>}
      </div>
      <p className="metric-description">{description}</p>
    </article>
  );
}

export default MetricItem;
