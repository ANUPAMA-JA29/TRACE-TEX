import React, { useEffect, useMemo, useState } from 'react';
import MetricItem from '../components/dashboard/MetricItem';
import { getRecommendationStatusClass } from '../components/recovery/RecommendationCard';
import {
  fetchRecoveryRecommendations,
  isRecoveryBackendConnected,
} from '../services/recoveryService';
import '../styles/modules-qr-recovery.css';

const MATCH_STATUS_OPTIONS = [
  'All',
  'Eligible Match',
  'Pending Verification',
  'No Eligible Recycler',
];

function RecoveryRecommendation({ onNavigate }) {
  const [state, setState] = useState({
    loading: true,
    error: '',
    mode: 'demo',
    evaluations: [],
    summary: {
      totalEvaluated: 0,
      eligibleMatches: 0,
      pendingVerification: 0,
      noEligibleRecycler: 0,
    },
    methods: [],
  });

  const [searchQuery, setSearchQuery] = useState('');
  const [materialFilter, setMaterialFilter] = useState('All');
  const [statusFilter, setStatusFilter] = useState('All');
  const [methodFilter, setMethodFilter] = useState('All');

  useEffect(() => {
    let active = true;

    async function load() {
      try {
        const data = await fetchRecoveryRecommendations();
        if (!active) return;
        setState({
          loading: false,
          error: '',
          mode: data.mode || 'demo',
          evaluations: data.evaluations || [],
          summary: data.summary,
          methods: data.methods || [],
        });
      } catch (err) {
        if (!active) return;
        setState((prev) => ({
          ...prev,
          loading: false,
          error: err.message || 'Unable to evaluate recovery recommendations.',
        }));
      }
    }

    load();
    return () => {
      active = false;
    };
  }, []);

  const materialOptions = useMemo(() => {
    const unique = Array.from(
      new Set(state.evaluations.map((item) => item.batch.material).filter(Boolean))
    );
    return ['All', ...unique];
  }, [state.evaluations]);

  const methodOptions = useMemo(() => ['All', ...state.methods], [state.methods]);

  const filteredEvaluations = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();

    return state.evaluations.filter((item) => {
      const matchesMaterial =
        materialFilter === 'All' || item.batch.material === materialFilter;
      const matchesStatus = statusFilter === 'All' || item.status === statusFilter;
      const matchesMethod =
        methodFilter === 'All' || item.suggestedMethod === methodFilter;

      if (!matchesMaterial || !matchesStatus || !matchesMethod) return false;
      if (!query) return true;

      return (
        (item.batch.batchId || '').toLowerCase().includes(query) ||
        (item.batch.material || '').toLowerCase().includes(query) ||
        (item.recommendedRecycler?.name || '').toLowerCase().includes(query)
      );
    });
  }, [state.evaluations, searchQuery, materialFilter, statusFilter, methodFilter]);

  const resetFilters = () => {
    setSearchQuery('');
    setMaterialFilter('All');
    setStatusFilter('All');
    setMethodFilter('All');
  };

  const backendLive = isRecoveryBackendConnected();

  return (
    <div className="ttx-page">
      <div className="container">
        <header className="ttx-page-header">
          <div className="ttx-header-copy">
            <p className="eyebrow">06 / RECOVERY INTELLIGENCE</p>
            <h1 className="ttx-h1">
              Recovery <em>Recommendation</em>
            </h1>
            <p className="ttx-intro">
              Evaluate textile batches against facility acceptance criteria to identify
              suitable recovery pathways, compatible demo recyclers, and pending
              verification holds.
            </p>
            <div className="ttx-header-actions">
              <a
                href="/recycler-directory"
                className="ttx-btn-forest"
                onClick={(e) => {
                  e.preventDefault();
                  onNavigate('/recycler-directory');
                }}
              >
                Open Recycler Directory <span>↗</span>
              </a>
              <a
                href="/qr-tracking"
                className="ttx-link-editorial"
                onClick={(e) => {
                  e.preventDefault();
                  onNavigate('/qr-tracking');
                }}
              >
                QR Tracking <span>↗</span>
              </a>
            </div>
          </div>

          <div className="ttx-header-aside">
            <div className="ttx-aside-card">
              <span className="eyebrow">ELIGIBILITY RULE ENGINE</span>
              <p className="ttx-aside-text">
                Recommendations require verified textile composition, accepted material
                compatibility, weight range compliance, condition/contamination checks,
                and available capacity when reported.
              </p>
            </div>
          </div>
        </header>

        <div className="ttx-demo-banner" role="note">
          <span className="ttx-demo-tag">
            {backendLive ? 'LIVE DATA' : 'DEMONSTRATION DATA'}
          </span>
          <p>
            {backendLive
              ? 'Connected to the TRACE-TEX recovery recommendation API.'
              : 'Rule-based frontend demonstration using illustrative batch and facility records. Demo facilities are not actual verified recycling businesses.'}
          </p>
        </div>

        {state.error && (
          <div className="ttx-error-banner" role="alert">
            {state.error}
          </div>
        )}

        <section
          className="ttx-metrics-section"
          aria-label="Recovery recommendation summary"
        >
          <div className="ttx-metrics-grid">
            <MetricItem
              index="01"
              label="Total Batches Evaluated"
              value={String(state.summary.totalEvaluated).padStart(2, '0')}
              description="Batches assessed against facility acceptance rules."
            />
            <MetricItem
              index="02"
              label="Eligible Matches"
              value={String(state.summary.eligibleMatches).padStart(2, '0')}
              description="Verified batches matched with a compatible facility."
            />
            <MetricItem
              index="03"
              label="Pending Verification"
              value={String(state.summary.pendingVerification).padStart(2, '0')}
              description="Unverified batches held before facility assignment."
            />
            <MetricItem
              index="04"
              label="No Eligible Recycler"
              value={String(state.summary.noEligibleRecycler).padStart(2, '0')}
              description="Verified batches without a matching active facility."
            />
          </div>
        </section>

        <section className="ttx-section" aria-label="Recommendation evaluation table">
          <div className="ttx-section-header">
            <div>
              <p className="eyebrow">FACILITY & PATHWAY MATCHING</p>
              <h2 className="ttx-h2">
                Batch recovery <em>evaluations.</em>
              </h2>
            </div>

            <div className="ttx-controls-bar">
              <div className="ttx-control-group">
                <label htmlFor="rec-batch-search" className="sr-only-label">
                  Search by Batch ID
                </label>
                <input
                  id="rec-batch-search"
                  type="search"
                  className="ttx-input"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search by Batch ID..."
                />
              </div>

              <div className="ttx-control-group">
                <label htmlFor="rec-material-filter" className="sr-only-label">
                  Filter by textile material
                </label>
                <select
                  id="rec-material-filter"
                  className="ttx-select"
                  value={materialFilter}
                  onChange={(e) => setMaterialFilter(e.target.value)}
                >
                  {materialOptions.map((mat) => (
                    <option key={mat} value={mat}>
                      {mat === 'All' ? 'All Materials' : mat}
                    </option>
                  ))}
                </select>
              </div>

              <div className="ttx-control-group">
                <label htmlFor="rec-method-filter" className="sr-only-label">
                  Filter by recovery method
                </label>
                <select
                  id="rec-method-filter"
                  className="ttx-select"
                  value={methodFilter}
                  onChange={(e) => setMethodFilter(e.target.value)}
                >
                  {methodOptions.map((method) => (
                    <option key={method} value={method}>
                      {method === 'All' ? 'All Recovery Methods' : method}
                    </option>
                  ))}
                </select>
              </div>
            </div>
          </div>

          <div
            className="ttx-filter-tabs"
            role="tablist"
            aria-label="Filter by recommendation status"
          >
            {MATCH_STATUS_OPTIONS.map((status) => (
              <button
                key={status}
                type="button"
                role="tab"
                aria-selected={statusFilter === status}
                className={`ttx-filter-tab ${
                  statusFilter === status ? 'ttx-filter-tab-active' : ''
                }`}
                onClick={() => setStatusFilter(status)}
              >
                {status}
              </button>
            ))}
          </div>

          <div className="ttx-count-bar">
            <span>
              Showing {filteredEvaluations.length} of {state.evaluations.length} batches
            </span>
            {(searchQuery ||
              materialFilter !== 'All' ||
              statusFilter !== 'All' ||
              methodFilter !== 'All') && (
              <button type="button" className="ttx-reset-link" onClick={resetFilters}>
                Reset filters
              </button>
            )}
          </div>

          {state.loading ? (
            <div className="ttx-loading">Evaluating batch eligibility...</div>
          ) : (
            <div className="ttx-table-wrapper">
              <table className="ttx-table">
                <thead>
                  <tr>
                    <th scope="col">Batch ID</th>
                    <th scope="col">Material</th>
                    <th scope="col">Weight</th>
                    <th scope="col">Suggested Method</th>
                    <th scope="col">Recommended Recycler</th>
                    <th scope="col">Match Status</th>
                    <th scope="col" className="col-action">
                      Action
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {filteredEvaluations.length === 0 ? (
                    <tr className="ttx-empty-row">
                      <td colSpan={7}>
                        <p>No recommendations match your active search or filters.</p>
                        <button
                          type="button"
                          className="ttx-btn-outline-sm"
                          onClick={resetFilters}
                        >
                          Clear all filters
                        </button>
                      </td>
                    </tr>
                  ) : (
                    filteredEvaluations.map((item) => (
                      <tr key={item.batch.batchId}>
                        <td data-label="Batch ID" className="ttx-cell-id">
                          {item.batch.batchId}
                        </td>
                        <td data-label="Material" className="ttx-cell-material">
                          <span className="ttx-material-title">
                            {item.batch.material}
                          </span>
                          <span className="ttx-material-sub">
                            {item.batch.compositionVerified
                              ? 'Composition verified'
                              : 'Unverified composition'}
                          </span>
                        </td>
                        <td data-label="Weight" className="ttx-nowrap">
                          {Number(item.batch.weight).toFixed(1)} kg
                        </td>
                        <td data-label="Suggested Method">
                          {item.suggestedMethod || (
                            <span className="ttx-muted-cell">
                              {item.status === 'Pending Verification'
                                ? 'Awaiting verification'
                                : 'No compatible method'}
                            </span>
                          )}
                        </td>
                        <td data-label="Recommended Recycler">
                          {item.recommendedRecycler ? (
                            item.recommendedRecycler.name
                          ) : (
                            <span className="ttx-muted-cell">
                              {item.status === 'Pending Verification'
                                ? 'Not recommended (unverified)'
                                : 'No Eligible Recycler'}
                            </span>
                          )}
                        </td>
                        <td data-label="Match Status">
                          <span className={getRecommendationStatusClass(item.status)}>
                            {item.status}
                          </span>
                        </td>
                        <td data-label="Action" className="col-action">
                          <button
                            type="button"
                            className="ttx-table-action-btn"
                            onClick={() =>
                              onNavigate(
                                `/recovery-recommendation/${encodeURIComponent(
                                  item.batch.batchId
                                )}`
                              )
                            }
                          >
                            View Recommendation <span>↗</span>
                          </button>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          )}

          <p className="ttx-footnote">
            Unverified batches are marked Pending Verification and are never assigned a
            confirmed recycler match.
          </p>
        </section>
      </div>
    </div>
  );
}

export default RecoveryRecommendation;
