import React, { useEffect, useState } from 'react';
import { getRecommendationStatusClass } from '../components/recovery/RecommendationCard';
import {
  fetchRecommendationDetails,
  isRecoveryBackendConnected,
} from '../services/recoveryService';
import '../styles/modules-qr-recovery.css';

function RecommendationDetails({ batchId, onNavigate }) {
  const [state, setState] = useState({
    loading: true,
    error: '',
    mode: 'demo',
    evaluation: null,
  });

  useEffect(() => {
    let active = true;

    async function load() {
      setState((prev) => ({ ...prev, loading: true, error: '' }));
      try {
        const data = await fetchRecommendationDetails(batchId);
        if (!active) return;
        setState({
          loading: false,
          error: '',
          mode: data.mode || 'demo',
          evaluation: data.evaluation || null,
        });
      } catch (err) {
        if (!active) return;
        setState({
          loading: false,
          error: err.message || 'Unable to load recommendation details.',
          mode: 'demo',
          evaluation: null,
        });
      }
    }

    load();
    return () => {
      active = false;
    };
  }, [batchId]);

  const backendLive = isRecoveryBackendConnected();
  const { evaluation, loading, error } = state;

  return (
    <div className="ttx-page">
      <div className="container">
        <div className="ttx-breadcrumb-row">
          <button
            type="button"
            className="ttx-btn-outline-sm"
            onClick={() => onNavigate('/recovery-recommendation')}
          >
            ← Back to Recovery Recommendation
          </button>
          <span className="eyebrow">BATCH EVALUATION / {batchId}</span>
        </div>

        <header className="ttx-detail-header">
          <div>
            <p className="eyebrow">06 / RECOVERY DECISION REPORT</p>
            <h1 className="ttx-h1">
              Recommendation <em>Details</em>
            </h1>
            <p className="ttx-intro">
              Rule-based recovery evaluation, facility eligibility breakdown, and
              verification requirements for batch <strong>{batchId}</strong>.
            </p>
          </div>

          {evaluation && (
            <div className="ttx-header-actions">
              <button
                type="button"
                className="ttx-btn-outline"
                onClick={() =>
                  onNavigate(`/track/${encodeURIComponent(evaluation.batch.batchId)}`)
                }
              >
                View QR Tracking Details <span>↗</span>
              </button>
            </div>
          )}
        </header>

        <div className="ttx-demo-banner" role="note">
          <span className="ttx-demo-tag">
            {backendLive ? 'LIVE DATA' : 'DEMONSTRATION DATA'}
          </span>
          <p>
            {backendLive
              ? 'Connected to the TRACE-TEX recommendation API.'
              : 'Evaluated using frontend demonstration rules and mock facilities. Demo recyclers are illustrative examples only.'}
          </p>
        </div>

        {loading && <div className="ttx-loading">Evaluating batch recommendation...</div>}

        {!loading && error && (
          <div className="ttx-error-banner" role="alert">
            {error}
          </div>
        )}

        {!loading && !error && !evaluation && (
          <section className="ttx-empty-box">
            <p className="eyebrow">RECORD NOT FOUND</p>
            <h2 className="ttx-h2">
              Batch <em>{batchId}</em> was not found.
            </h2>
            <p>Unable to locate a batch matching this reference for recommendation.</p>
            <button
              type="button"
              className="ttx-btn-forest"
              onClick={() => onNavigate('/recovery-recommendation')}
            >
              Return to Recovery Recommendation <span>↗</span>
            </button>
          </section>
        )}

        {!loading && evaluation && (
          <>
            {/* E. Recommendation Status Banner */}
            <section
              className={`ttx-status-banner ${
                evaluation.status === 'Eligible Match'
                  ? 'ttx-status-banner-eligible'
                  : evaluation.status === 'Pending Verification'
                  ? 'ttx-status-banner-pending'
                  : 'ttx-status-banner-none'
              }`}
              aria-labelledby="rec-status-heading"
            >
              <div className="ttx-status-banner-top">
                <div>
                  <p className="eyebrow">E / RECOMMENDATION STATUS</p>
                  <h2 id="rec-status-heading" className="ttx-section-title">
                    {evaluation.status === 'No Eligible Recycler'
                      ? 'No Eligible Recycler Found'
                      : evaluation.status}
                  </h2>
                </div>
                <span className={getRecommendationStatusClass(evaluation.status)}>
                  {evaluation.status}
                </span>
              </div>
              <p className="ttx-card-note">{evaluation.statusExplanation}</p>
            </section>

            <div className="ttx-detail-grid">
              {/* A. Batch Information */}
              <section className="ttx-panel-card" aria-labelledby="rec-batch-heading">
                <p className="eyebrow">A / BATCH INFORMATION</p>
                <h2 id="rec-batch-heading" className="ttx-section-title">
                  {evaluation.batch.batchName || evaluation.batch.material}
                </h2>

                <dl className="ttx-detail-dl">
                  <div>
                    <dt>Batch ID</dt>
                    <dd className="ttx-mono-strong">{evaluation.batch.batchId}</dd>
                  </div>
                  <div>
                    <dt>Material Type</dt>
                    <dd>{evaluation.batch.material}</dd>
                  </div>
                  <div>
                    <dt>Weight</dt>
                    <dd>{Number(evaluation.batch.weight).toFixed(1)} kg</dd>
                  </div>
                  <div>
                    <dt>Condition</dt>
                    <dd>{evaluation.batch.condition || 'Not recorded'}</dd>
                  </div>
                  <div>
                    <dt>Contamination Information</dt>
                    <dd>{evaluation.batch.contamination || 'Unknown / Not recorded'}</dd>
                  </div>
                  <div>
                    <dt>Composition Verification Status</dt>
                    <dd>
                      <span
                        className={`ttx-status-badge ${
                          evaluation.batch.compositionVerified
                            ? 'ttx-status-verified'
                            : 'ttx-status-pending'
                        }`}
                      >
                        {evaluation.batch.compositionVerified
                          ? 'Verified'
                          : 'Unverified — Pending Verification'}
                      </span>
                    </dd>
                  </div>
                </dl>
              </section>

              {/* B. Suggested Recovery Method */}
              <section className="ttx-panel-card" aria-labelledby="rec-method-heading">
                <p className="eyebrow">B / SUGGESTED RECOVERY METHOD</p>
                {evaluation.status === 'Eligible Match' && evaluation.suggestedMethod ? (
                  <>
                    <h2 id="rec-method-heading" className="ttx-section-title">
                      {evaluation.suggestedMethod}
                    </h2>
                    <div className="ttx-method-block">
                      <h3>Method Overview</h3>
                      <p>{evaluation.methodInfo?.summary}</p>
                    </div>
                    <div className="ttx-method-block">
                      <h3>Suitability for This Batch</h3>
                      <p>
                        {evaluation.methodInfo?.suitabilityNote} Verified{' '}
                        <strong>{evaluation.batch.material}</strong> at{' '}
                        <strong>{Number(evaluation.batch.weight).toFixed(1)} kg</strong>{' '}
                        aligns with the facility&apos;s configured{' '}
                        {evaluation.suggestedMethod.toLowerCase()} intake profile.
                      </p>
                    </div>
                  </>
                ) : evaluation.status === 'Pending Verification' ? (
                  <>
                    <h2 id="rec-method-heading" className="ttx-section-title">
                      Pending Verification
                    </h2>
                    <p className="ttx-card-note">
                      No recovery method is confirmed while textile composition remains
                      unverified. AI classification ({evaluation.batch.aiClassification})
                      is provisional only and must be verified before selecting a pathway.
                    </p>
                  </>
                ) : (
                  <>
                    <h2 id="rec-method-heading" className="ttx-section-title">
                      No Compatible Pathway Assigned
                    </h2>
                    <p className="ttx-card-note">
                      None of the active demonstration facilities currently support the
                      combined material, weight, condition, and contamination profile of
                      this batch.
                    </p>
                  </>
                )}
              </section>
            </div>

            {/* C. Recommended Recycling Facility & D. Recommendation Reason */}
            {evaluation.status === 'Eligible Match' && evaluation.recommendedRecycler && (
              <div className="ttx-detail-grid ttx-section-gap">
                <section
                  className="ttx-panel-card"
                  aria-labelledby="rec-facility-heading"
                >
                  <div className="ttx-panel-card-top">
                    <div>
                      <p className="eyebrow">C / RECOMMENDED RECYCLING FACILITY (DEMO)</p>
                      <h2 id="rec-facility-heading" className="ttx-section-title">
                        {evaluation.recommendedRecycler.name}
                      </h2>
                    </div>
                    <span className="ttx-status-badge ttx-status-verified">
                      Active Demo Facility
                    </span>
                  </div>

                  <dl className="ttx-detail-dl">
                    <div>
                      <dt>Location</dt>
                      <dd>{evaluation.recommendedRecycler.location}</dd>
                    </div>
                    <div>
                      <dt>Recycling Process</dt>
                      <dd>{evaluation.recommendedRecycler.method}</dd>
                    </div>
                    <div>
                      <dt>Accepted Textile Materials</dt>
                      <dd>{(evaluation.recommendedRecycler.materials || []).join(', ')}</dd>
                    </div>
                    <div>
                      <dt>Accepted Batch Weight Range</dt>
                      <dd>
                        {evaluation.recommendedRecycler.minWeight} –{' '}
                        {evaluation.recommendedRecycler.maxWeight} kg
                      </dd>
                    </div>
                    <div>
                      <dt>Available Capacity</dt>
                      <dd>
                        {evaluation.recommendedRecycler.capacity !== null &&
                        evaluation.recommendedRecycler.capacity !== undefined
                          ? `${evaluation.recommendedRecycler.capacity} kg`
                          : 'Not specified'}
                      </dd>
                    </div>
                    <div>
                      <dt>Contact Information</dt>
                      <dd>{evaluation.recommendedRecycler.contact || 'Not provided'}</dd>
                    </div>
                  </dl>
                </section>

                <section
                  className="ttx-panel-card"
                  aria-labelledby="rec-reason-heading"
                >
                  <p className="eyebrow">D / RECOMMENDATION REASON</p>
                  <h2 id="rec-reason-heading" className="ttx-section-title">
                    Why is this recycler recommended?
                  </h2>

                  <ul className="ttx-reason-list">
                    {evaluation.reasons.map((reason, idx) => (
                      <li key={idx}>
                        <span className="ttx-reason-mark" aria-hidden="true">
                          ✓
                        </span>
                        <span>{reason}</span>
                      </li>
                    ))}
                  </ul>

                  {evaluation.eligibleRecyclers.length > 1 && (
                    <div className="ttx-alt-facilities">
                      <p className="eyebrow">OTHER ELIGIBLE DEMO FACILITIES</p>
                      <ul>
                        {evaluation.eligibleRecyclers.slice(1).map(({ recycler }) => (
                          <li key={recycler.id}>
                            <strong>{recycler.name}</strong> — {recycler.method} (
                            {recycler.minWeight}–{recycler.maxWeight} kg
                            {recycler.capacity != null
                              ? `, ${recycler.capacity} kg capacity`
                              : ''}
                            )
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}
                </section>
              </div>
            )}

            {evaluation.status === 'No Eligible Recycler' &&
              evaluation.diagnostics?.length > 0 && (
                <section
                  className="ttx-panel-card ttx-section-gap"
                  aria-labelledby="diag-heading"
                >
                  <p className="eyebrow">D / ELIGIBILITY DIAGNOSTICS</p>
                  <h2 id="diag-heading" className="ttx-section-title">
                    Why registered demo facilities were not matched
                  </h2>
                  <ul className="ttx-diag-list">
                    {evaluation.diagnostics.map((item) => (
                      <li key={item.recyclerName} className="ttx-diag-item">
                        <strong>{item.recyclerName}</strong>
                        <p>{item.failureReasons.join(' ')}</p>
                      </li>
                    ))}
                  </ul>
                </section>
              )}
          </>
        )}
      </div>
    </div>
  );
}

export default RecommendationDetails;
