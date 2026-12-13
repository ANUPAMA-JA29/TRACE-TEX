import React from 'react';

function RecyclerCard({ recycler, onViewDetails }) {
  const hasCapacity =
    recycler.capacity !== null &&
    recycler.capacity !== undefined &&
    recycler.capacity !== '';

  return (
    <article className="ttx-panel-card ttx-recycler-card">
      <div className="ttx-panel-card-top">
        <div>
          <span className="eyebrow">DEMO FACILITY #{String(recycler.id).padStart(2, '0')}</span>
          <h3 className="ttx-card-title">{recycler.name}</h3>
          <p className="ttx-card-subtitle">{recycler.location}</p>
        </div>
        <span
          className={`ttx-status-badge ${
            recycler.active ? 'ttx-status-verified' : 'ttx-status-none'
          }`}
        >
          {recycler.active ? 'Active' : 'Inactive'}
        </span>
      </div>

      <div className="ttx-material-tags" aria-label="Accepted materials">
        {(recycler.materials || []).map((mat) => (
          <span key={mat} className="ttx-tag">
            {mat}
          </span>
        ))}
      </div>

      <dl className="ttx-compact-dl">
        <div>
          <dt>Recycling Method</dt>
          <dd>{recycler.method}</dd>
        </div>
        <div>
          <dt>Batch Weight Range</dt>
          <dd>
            {recycler.minWeight} – {recycler.maxWeight} kg
          </dd>
        </div>
        <div>
          <dt>Available Capacity</dt>
          <dd>{hasCapacity ? `${recycler.capacity} kg` : 'Not specified'}</dd>
        </div>
        <div>
          <dt>Contact Details</dt>
          <dd className="ttx-contact-text">{recycler.contact || 'Not provided'}</dd>
        </div>
      </dl>

      <div className="ttx-card-footer">
        <button
          type="button"
          className="ttx-table-action-btn"
          onClick={() => onViewDetails(recycler)}
        >
          View Details <span>↗</span>
        </button>
      </div>
    </article>
  );
}

export default RecyclerCard;
