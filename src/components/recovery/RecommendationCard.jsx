import React from 'react';

export function getRecommendationStatusClass(status) {
  switch (status) {
    case 'Eligible Match':
      return 'ttx-status-badge ttx-status-verified';
    case 'Pending Verification':
      return 'ttx-status-badge ttx-status-pending';
    case 'No Eligible Recycler':
    default:
      return 'ttx-status-badge ttx-status-none';
  }
}

function RecommendationCard({ evaluation, onViewDetails }) {
  if (!evaluation) return null;

  const { batch, status, suggestedMethod, recommendedRecycler, statusExplanation } =
    evaluation;

  return (
    <article className="ttx-panel-card">
      <div className="ttx-panel-card-top">
        <div>
          <span className="eyebrow">{batch.batchId}</span>
          <h3 className="ttx-card-title">{batch.material}</h3>
        </div>
        <span className={getRecommendationStatusClass(status)}>{status}</span>
      </div>

      <dl className="ttx-compact-dl">
        <div>
          <dt>Weight</dt>
          <dd>{Number(batch.weight).toFixed(1)} kg</dd>
        </div>
        <div>
          <dt>Suggested Method</dt>
          <dd>{suggestedMethod || 'Not assigned'}</dd>
        </div>
        <div>
          <dt>Recommended Recycler</dt>
          <dd>{recommendedRecycler ? recommendedRecycler.name : 'None confirmed'}</dd>
        </div>
      </dl>

      <p className="ttx-card-note">{statusExplanation}</p>

      {onViewDetails && (
        <div className="ttx-card-footer">
          <button
            type="button"
            className="ttx-table-action-btn"
            onClick={() => onViewDetails(batch.batchId)}
          >
            View Recommendation <span>↗</span>
          </button>
        </div>
      )}
    </article>
  );
}

export default RecommendationCard;
