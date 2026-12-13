import React, { useEffect, useState } from 'react';
import QRCodePreview from '../components/qr/QRCodePreview';
import TrackingTimeline from '../components/qr/TrackingTimeline';
import {
  fetchBatchTrackingDetails,
  getBatchTrackingPath,
  isQrBackendConnected,
} from '../services/qrService';
import '../styles/modules-qr-recovery.css';

function BatchDetails({ batchId, onNavigate }) {
  const [state, setState] = useState({
    loading: true,
    error: '',
    mode: 'demo',
    batch: null,
  });

  useEffect(() => {
    let active = true;

    async function load() {
      setState((prev) => ({ ...prev, loading: true, error: '' }));
      try {
        const data = await fetchBatchTrackingDetails(batchId);
        if (!active) return;
        setState({
          loading: false,
          error: '',
          mode: data.mode || 'demo',
          batch: data.batch || null,
        });
      } catch (err) {
        if (!active) return;
        setState({
          loading: false,
          error: err.message || 'Unable to load batch tracking details.',
          mode: 'demo',
          batch: null,
        });
      }
    }

    load();
    return () => {
      active = false;
    };
  }, [batchId]);

  const backendLive = isQrBackendConnected();
  const { batch, loading, error } = state;

  return (
    <div className="ttx-page">
      <div className="container">
        <div className="ttx-breadcrumb-row">
          <button
            type="button"
            className="ttx-btn-outline-sm"
            onClick={() => onNavigate('/qr-tracking')}
          >
            ← Back to QR Tracking
          </button>
          <span className="eyebrow">
            TRACKING ROUTE / {getBatchTrackingPath(batchId)}
          </span>
        </div>

        <header className="ttx-detail-header">
          <div>
            <p className="eyebrow">05 / BATCH TRACEABILITY RECORD</p>
            <h1 className="ttx-h1">
              Batch Tracking <em>Details</em>
            </h1>
            <p className="ttx-intro">
              Digital chain-of-custody overview, scannable QR identifier, and recorded
              processing milestones for batch <strong>{batchId}</strong>.
            </p>
          </div>

          {batch && (
            <div className="ttx-header-actions">
              <button
                type="button"
                className="ttx-btn-forest"
                onClick={() =>
                  onNavigate(`/recovery-recommendation/${encodeURIComponent(batch.batchId)}`)
                }
              >
                View Recovery Recommendation <span>↗</span>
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
              ? 'Connected to the TRACE-TEX batch tracking API.'
              : 'Displaying illustrative demonstration tracking data. AI classification results remain provisional until composition is marked verified.'}
          </p>
        </div>

        {loading && (
          <div className="ttx-loading">Loading batch tracking record...</div>
        )}

        {!loading && error && (
          <div className="ttx-error-banner" role="alert">
            {error}
          </div>
        )}

        {!loading && !error && !batch && (
          <section className="ttx-empty-box">
            <p className="eyebrow">RECORD NOT FOUND</p>
            <h2 className="ttx-h2">
              Batch <em>{batchId}</em> was not found.
            </h2>
            <p>
              The scanned QR route does not match any active demonstration batch record.
            </p>
            <button
              type="button"
              className="ttx-btn-forest"
              onClick={() => onNavigate('/qr-tracking')}
            >
              Return to QR Tracking <span>↗</span>
            </button>
          </section>
        )}

        {!loading && batch && (
          <>
            <div className="ttx-detail-grid">
              <section className="ttx-panel-card" aria-labelledby="batch-info-heading">
                <div className="ttx-panel-card-top">
                  <div>
                    <p className="eyebrow">A / BATCH INFORMATION</p>
                    <h2 id="batch-info-heading" className="ttx-section-title">
                      {batch.batchName || batch.material}
                    </h2>
                  </div>
                  <span className="ttx-status-badge ttx-status-active">
                    {batch.status}
                  </span>
                </div>

                <dl className="ttx-detail-dl">
                  <div>
                    <dt>Batch ID</dt>
                    <dd className="ttx-mono-strong">{batch.batchId}</dd>
                  </div>
                  <div>
                    <dt>Textile Material</dt>
                    <dd>{batch.material}</dd>
                  </div>
                  <div>
                    <dt>Weight</dt>
                    <dd>{Number(batch.weight).toFixed(1)} kg</dd>
                  </div>
                  <div>
                    <dt>Collection Date</dt>
                    <dd>{batch.collectionDate}</dd>
                  </div>
                  <div>
                    <dt>Source / Collection Centre</dt>
                    <dd>{batch.source}</dd>
                  </div>
                  <div>
                    <dt>Current Processing Status</dt>
                    <dd>{batch.status}</dd>
                  </div>
                  <div>
                    <dt>Verification Status</dt>
                    <dd>
                      <span
                        className={`ttx-status-badge ${
                          batch.compositionVerified
                            ? 'ttx-status-verified'
                            : 'ttx-status-pending'
                        }`}
                      >
                        {batch.verificationStatus ||
                          (batch.compositionVerified
                            ? 'Verified'
                            : 'Pending Verification')}
                      </span>
                    </dd>
                  </div>
                  <div>
                    <dt>AI Classification Result</dt>
                    <dd>{batch.aiClassification}</dd>
                  </div>
                </dl>

                {!batch.compositionVerified && (
                  <div className="ttx-notice-box" role="note">
                    <strong>Verification Required:</strong> Visual AI classification is
                    provisional only and is not treated as confirmed textile composition.
                  </div>
                )}
              </section>

              <aside className="ttx-panel-card ttx-qr-panel" aria-labelledby="qr-info-heading">
                <p className="eyebrow">B / QR INFORMATION</p>
                <h2 id="qr-info-heading" className="ttx-section-title">
                  Batch QR Identifier
                </h2>
                <p className="ttx-card-note">
                  Scan with any camera or QR reader to open this tracking route directly.
                </p>

                <QRCodePreview
                  batchId={batch.batchId}
                  size={208}
                  showBatchId
                  showLink
                  showDownload
                  onNavigate={onNavigate}
                />
              </aside>
            </div>

            <section className="ttx-section" aria-labelledby="timeline-heading">
              <div className="ttx-section-header">
                <div>
                  <p className="eyebrow">C / TRACKING HISTORY</p>
                  <h2 id="timeline-heading" className="ttx-h2">
                    Recorded processing <em>milestones.</em>
                  </h2>
                </div>
                <span className="ttx-count-pill">
                  {batch.trackingHistory?.length || 0} recorded events
                </span>
              </div>

              <TrackingTimeline events={batch.trackingHistory || []} />
            </section>
          </>
        )}
      </div>
    </div>
  );
}

export default BatchDetails;
