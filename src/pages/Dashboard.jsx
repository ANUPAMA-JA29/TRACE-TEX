import React, { useEffect, useState } from 'react';
import MetricItem from '../components/dashboard/MetricItem';
import BatchTable from '../components/dashboard/BatchTable';
import MaterialDistribution from '../components/dashboard/MaterialDistribution';
import {
  BASE_OVERVIEW_STATS,
  SAMPLE_MATERIAL_DISTRIBUTION,
  SAMPLE_RECOVERY_ACTIVITY,
  STAGE_VISUAL_GALLERY,
  fetchDashboardData,
} from '../services/textileApi';
import './Dashboard.css';

function formatNumber(value) {
  return new Intl.NumberFormat('en-US').format(value);
}

function Dashboard({ onNavigate }) {
  const [dashboardState, setDashboardState] = useState({
    loading: true,
    error: '',
    mode: 'demo',
    metrics: BASE_OVERVIEW_STATS,
    batches: [],
    distribution: SAMPLE_MATERIAL_DISTRIBUTION,
    recoveryActivity: SAMPLE_RECOVERY_ACTIVITY,
  });

  const [selectedBatch, setSelectedBatch] = useState(null);

  useEffect(() => {
    let active = true;

    async function load() {
      try {
        const data = await fetchDashboardData();
        if (!active) return;
        setDashboardState({
          loading: false,
          error: '',
          mode: data.mode || 'demo',
          metrics: data.metrics || BASE_OVERVIEW_STATS,
          batches: data.batches || [],
          distribution: data.distribution || SAMPLE_MATERIAL_DISTRIBUTION,
          recoveryActivity: data.recoveryActivity || SAMPLE_RECOVERY_ACTIVITY,
        });
      } catch (err) {
        if (!active) return;
        setDashboardState((prev) => ({
          ...prev,
          loading: false,
          error: err.message || 'Unable to load dashboard records.',
        }));
      }
    }

    load();
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    if (!selectedBatch) return undefined;
    const handleKeyDown = (event) => {
      if (event.key === 'Escape') {
        setSelectedBatch(null);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [selectedBatch]);

  const { metrics, batches, distribution, recoveryActivity, mode, loading, error } =
    dashboardState;

  const formattedAwaiting = String(metrics.awaitingVerification).padStart(2, '0');

  return (
    <div className="dashboard-page">
      <div className="container">
        <header className="dashboard-header">
          <div className="dashboard-title-block">
            <p className="eyebrow">01 / TEXTILE INTELLIGENCE</p>
            <h1 className="dashboard-h1">
              Your textile waste, brought into <em>focus.</em>
            </h1>
            <p className="dashboard-intro">
              Monitor identified materials, track textile waste batches and discover
              pathways towards responsible recovery.
            </p>
            <div className="dashboard-actions">
              <a
                href="/upload-textile"
                className="btn-forest"
                onClick={(e) => {
                  e.preventDefault();
                  onNavigate('/upload-textile');
                }}
              >
                Register new textile batch <span>↗</span>
              </a>
              <a href="#recent-records" className="link-editorial">
                View all batches <span>↗</span>
              </a>
            </div>
          </div>

          <div className="dashboard-hero-visual" aria-hidden="true">
            <figure className="dash-float-card dash-float-card-main">
              <img
                src="/images/journey/identification.jpg"
                alt="Textile material identification"
                className="dash-float-img"
              />
              <figcaption>VISUAL INTELLIGENCE / INTAKE</figcaption>
            </figure>
            <figure className="dash-float-card dash-float-card-accent">
              <img
                src="/images/journey/reborn.jpg"
                alt="Recovered circular textile fibres"
                className="dash-float-img"
              />
              <figcaption>CIRCULAR RECOVERY</figcaption>
            </figure>
          </div>
        </header>

        <div className="demo-banner" role="note">
          <span className="demo-banner-tag">
            {mode === 'api' ? 'LIVE DATA' : 'DEMONSTRATION DATA'}
          </span>
          <p>
            {mode === 'api'
              ? 'Connected to the TRACE-TEX material intelligence API.'
              : 'Displaying sample demonstration figures until a backend data source is connected. Newly registered local batches are reflected below.'}
          </p>
        </div>

        {error && (
          <div className="dashboard-error" role="alert">
            {error}
          </div>
        )}

        <section className="metrics-section" aria-label="Overview metrics">
          <div className="metrics-grid">
            <MetricItem
              index="01"
              label="Total textile waste"
              value={formatNumber(metrics.totalWeightKg)}
              unit="kg"
              description="Total registered textile weight."
            />
            <MetricItem
              index="02"
              label="Registered batches"
              value={formatNumber(metrics.registeredBatches)}
              description="Total waste batches recorded."
            />
            <MetricItem
              index="03"
              label="Awaiting verification"
              value={formattedAwaiting}
              description="Materials requiring further verification."
            />
            <MetricItem
              index="04"
              label="Recovery matched"
              value={formatNumber(metrics.recoveryMatched)}
              unit="batches"
              description="Batches matched with compatible recovery facilities."
            />
          </div>
        </section>

        {loading ? (
          <div className="dashboard-loading">Loading textile records...</div>
        ) : (
          <BatchTable batches={batches} onSelectBatch={setSelectedBatch} />
        )}

        <section className="intelligence-band">
          <div className="intelligence-grid">
            <MaterialDistribution items={distribution} />

            <div className="activity-panel">
              <p className="eyebrow">04 / RECOVERY PROGRESS</p>
              <h2 className="dashboard-h2">
                Pathways from intake to <em>recovery.</em>
              </h2>
              <p className="panel-lead">
                Operational movement of recorded textile streams across verification and
                recovery stages.
              </p>

              <ol className="activity-timeline">
                {recoveryActivity.map((item) => (
                  <li key={item.step} className="activity-item">
                    <div className="activity-step">{item.step}</div>
                    <div className="activity-body">
                      <div className="activity-top">
                        <h3>{item.stage}</h3>
                        <span className="activity-count">{item.count}</span>
                      </div>
                      <p>{item.detail}</p>
                    </div>
                  </li>
                ))}
              </ol>

              <p className="panel-footnote">
                Stage counts represent illustrative demonstration activity.
              </p>
            </div>
          </div>
        </section>

        <section className="stage-gallery-section" aria-labelledby="stage-gallery-heading">
          <div className="stage-gallery-header">
            <div>
              <p className="eyebrow">05 / MATERIAL STREAM VISUALS</p>
              <h2 id="stage-gallery-heading" className="dashboard-h2">
                Inside the circular <em>recovery stream.</em>
              </h2>
            </div>
            <a
              href="/upload-textile"
              className="link-editorial"
              onClick={(e) => {
                e.preventDefault();
                onNavigate('/upload-textile');
              }}
            >
              Capture or upload new batch <span>↗</span>
            </a>
          </div>

          <div className="stage-gallery-grid">
            {STAGE_VISUAL_GALLERY.map((stage, idx) => (
              <figure
                key={stage.step}
                className={`stage-gallery-card ${
                  idx % 2 === 0 ? 'stage-float-even' : 'stage-float-odd'
                }`}
              >
                <div className="stage-gallery-media">
                  <img
                    src={stage.image}
                    alt={`${stage.title} — ${stage.caption}`}
                    className="stage-gallery-img"
                  />
                  <span className="stage-gallery-step">{stage.step}</span>
                </div>
                <figcaption className="stage-gallery-caption">
                  <span className="stage-gallery-title">{stage.title}</span>
                  <span className="stage-gallery-tag">{stage.caption}</span>
                </figcaption>
              </figure>
            ))}
          </div>
        </section>
      </div>

      {selectedBatch && (
        <div
          className="record-modal-backdrop"
          role="presentation"
          onClick={() => setSelectedBatch(null)}
        >
          <div
            className="record-modal"
            role="dialog"
            aria-modal="true"
            aria-labelledby="record-modal-title"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="record-modal-header">
              <div>
                <p className="eyebrow">MATERIAL RECORD / {selectedBatch.id}</p>
                <h2 id="record-modal-title" className="record-modal-title">
                  {selectedBatch.batchName || selectedBatch.material}
                </h2>
              </div>
              <button
                type="button"
                className="record-modal-close"
                onClick={() => setSelectedBatch(null)}
                aria-label="Close material record"
              >
                Close ×
              </button>
            </div>

            {selectedBatch.previewImage && (
              <div className="record-modal-visual">
                <img
                  src={selectedBatch.previewImage}
                  alt={selectedBatch.batchName || selectedBatch.material}
                  className="record-modal-img"
                />
                <span className="record-modal-visual-tag">
                  {selectedBatch.isIllustrativeVisual
                    ? 'ILLUSTRATIVE STAGE VISUAL'
                    : 'CAPTURED BATCH IMAGE'}
                </span>
              </div>
            )}

            <dl className="record-detail-grid">
              <div>
                <dt>Provisional classification</dt>
                <dd>{selectedBatch.material}</dd>
              </div>
              <div>
                <dt>Identification status</dt>
                <dd>{selectedBatch.status}</dd>
              </div>
              <div>
                <dt>Estimated weight</dt>
                <dd>{Number(selectedBatch.weightKg).toFixed(1)} kg</dd>
              </div>
              <div>
                <dt>Textile source</dt>
                <dd>{selectedBatch.source}</dd>
              </div>
              <div>
                <dt>User-provided fibre type</dt>
                <dd>{selectedBatch.userFibreType || 'Unknown / Not identified'}</dd>
              </div>
              <div>
                <dt>Material condition</dt>
                <dd>{selectedBatch.condition || 'Not specified'}</dd>
              </div>
              <div>
                <dt>Date registered</dt>
                <dd>{selectedBatch.dateRegistered}</dd>
              </div>
              <div>
                <dt>Record origin</dt>
                <dd>{selectedBatch.isDemo ? 'Demonstration record' : 'Server record'}</dd>
              </div>
              {selectedBatch.imageName && (
                <div>
                  <dt>Uploaded image</dt>
                  <dd>{selectedBatch.imageName}</dd>
                </div>
              )}
            </dl>

            {selectedBatch.notes && (
              <div className="record-notes">
                <span className="eyebrow">OBSERVATION NOTES</span>
                <p>{selectedBatch.notes}</p>
              </div>
            )}

            <div className="record-verification-note">
              Visual identification is an initial assessment. Uncertain materials require
              additional verification before being marked as verified.
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default Dashboard;
