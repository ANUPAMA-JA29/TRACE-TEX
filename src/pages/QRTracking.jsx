import React, { useEffect, useMemo, useState } from 'react';
import MetricItem from '../components/dashboard/MetricItem';
import QRCodePreview, { downloadBatchQrPng } from '../components/qr/QRCodePreview';
import {
  fetchQrTrackingBatches,
  getBatchTrackingPath,
  isQrBackendConnected,
} from '../services/qrService';
import '../styles/modules-qr-recovery.css';

function getTrackingStatusClass(status) {
  switch (status) {
    case 'Recovery Completed':
      return 'ttx-status-badge ttx-status-verified';
    case 'Processing':
    case 'Received by Recycler':
      return 'ttx-status-badge ttx-status-active';
    case 'Dispatched':
      return 'ttx-status-badge ttx-status-provisional';
    case 'Awaiting Dispatch':
      return 'ttx-status-badge ttx-status-pending';
    case 'QR Generated':
    default:
      return 'ttx-status-badge ttx-status-neutral';
  }
}

function QRTracking({ onNavigate }) {
  const [state, setState] = useState({
    loading: true,
    error: '',
    mode: 'demo',
    batches: [],
    summary: {
      totalBatches: 0,
      qrCodesGenerated: 0,
      awaitingDispatch: 0,
      successfullyDelivered: 0,
    },
    statuses: [],
  });

  const [searchQuery, setSearchQuery] = useState('');
  const [materialFilter, setMaterialFilter] = useState('All');
  const [statusFilter, setStatusFilter] = useState('All');
  const [sortBy, setSortBy] = useState('date-desc');
  const [previewBatch, setPreviewBatch] = useState(null);

  useEffect(() => {
    let active = true;

    async function load() {
      try {
        const data = await fetchQrTrackingBatches();
        if (!active) return;
        setState({
          loading: false,
          error: '',
          mode: data.mode || 'demo',
          batches: data.batches || [],
          summary: data.summary,
          statuses: data.statuses || [],
        });
      } catch (err) {
        if (!active) return;
        setState((prev) => ({
          ...prev,
          loading: false,
          error: err.message || 'Unable to load QR tracking batches.',
        }));
      }
    }

    load();
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    if (!previewBatch) return undefined;
    const handleKeyDown = (event) => {
      if (event.key === 'Escape') setPreviewBatch(null);
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [previewBatch]);

  const materialOptions = useMemo(() => {
    const unique = Array.from(
      new Set(state.batches.map((b) => b.material).filter(Boolean))
    );
    return ['All', ...unique];
  }, [state.batches]);

  const statusOptions = useMemo(() => ['All', ...state.statuses], [state.statuses]);

  const filteredBatches = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();

    const list = state.batches.filter((batch) => {
      const matchesMaterial =
        materialFilter === 'All' || batch.material === materialFilter;
      const matchesStatus = statusFilter === 'All' || batch.status === statusFilter;
      if (!matchesMaterial || !matchesStatus) return false;
      if (!query) return true;

      return (
        (batch.batchId || '').toLowerCase().includes(query) ||
        (batch.material || '').toLowerCase().includes(query) ||
        (batch.batchName || '').toLowerCase().includes(query)
      );
    });

    const sorted = [...list];
    sorted.sort((a, b) => {
      switch (sortBy) {
        case 'date-asc':
          return String(a.dateCreated || '').localeCompare(String(b.dateCreated || ''));
        case 'id-asc':
          return String(a.batchId || '').localeCompare(String(b.batchId || ''));
        case 'id-desc':
          return String(b.batchId || '').localeCompare(String(a.batchId || ''));
        case 'date-desc':
        default:
          return String(b.dateCreated || '').localeCompare(String(a.dateCreated || ''));
      }
    });

    return sorted;
  }, [state.batches, searchQuery, materialFilter, statusFilter, sortBy]);

  const resetFilters = () => {
    setSearchQuery('');
    setMaterialFilter('All');
    setStatusFilter('All');
    setSortBy('date-desc');
  };

  const openBatchDetails = (batchId) => {
    const path = getBatchTrackingPath(batchId);
    if (onNavigate) {
      onNavigate(path);
    }
  };

  const backendLive = isQrBackendConnected();

  return (
    <div className="ttx-page">
      <div className="container">
        <header className="ttx-page-header">
          <div className="ttx-header-copy">
            <p className="eyebrow">05 / DIGITAL TRACEABILITY</p>
            <h1 className="ttx-h1">
              QR <em>Tracking</em>
            </h1>
            <p className="ttx-intro">
              Monitor registered textile batches, preview and download scannable batch QR
              codes, and inspect chain-of-custody progress from intake to recovery.
            </p>
            <div className="ttx-header-actions">
              <a
                href="/recovery-recommendation"
                className="ttx-btn-forest"
                onClick={(e) => {
                  e.preventDefault();
                  onNavigate('/recovery-recommendation');
                }}
              >
                Recovery Recommendation <span>↗</span>
              </a>
              <a
                href="/dashboard"
                className="ttx-link-editorial"
                onClick={(e) => {
                  e.preventDefault();
                  onNavigate('/dashboard');
                }}
              >
                Overview Dashboard <span>↗</span>
              </a>
            </div>
          </div>

          <div className="ttx-header-aside">
            <div className="ttx-aside-card">
              <span className="eyebrow">QR ROUTE FORMAT</span>
              <p className="ttx-aside-code">/track/TTX-2026-001</p>
              <p className="ttx-aside-text">
                Each QR code encodes only the batch tracking route so full material and
                custody details are retrieved securely from the tracking record.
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
              ? 'Connected to the TRACE-TEX QR tracking API.'
              : 'Showing illustrative demonstration batches and tracking history until the FastAPI backend is connected.'}
          </p>
        </div>

        {state.error && (
          <div className="ttx-error-banner" role="alert">
            {state.error}
          </div>
        )}

        <section className="ttx-metrics-section" aria-label="QR Tracking summary metrics">
          <div className="ttx-metrics-grid">
            <MetricItem
              index="01"
              label="Total Batches"
              value={String(state.summary.totalBatches).padStart(2, '0')}
              description="Registered textile batches in the tracking ledger."
            />
            <MetricItem
              index="02"
              label="QR Codes Generated"
              value={String(state.summary.qrCodesGenerated).padStart(2, '0')}
              description="Batches assigned a unique scannable tracking route."
            />
            <MetricItem
              index="03"
              label="Awaiting Dispatch"
              value={String(state.summary.awaitingDispatch).padStart(2, '0')}
              description="Staged batches ready for carrier handoff."
            />
            <MetricItem
              index="04"
              label="Successfully Delivered"
              value={String(state.summary.successfullyDelivered).padStart(2, '0')}
              description="Batches received, processing, or recovered by facilities."
            />
          </div>
        </section>

        <section className="ttx-section" aria-label="Batch QR tracking records">
          <div className="ttx-section-header">
            <div>
              <p className="eyebrow">BATCH TRACKING LEDGER</p>
              <h2 className="ttx-h2">
                Traceable <em>textile batches.</em>
              </h2>
            </div>

            <div className="ttx-controls-bar">
              <div className="ttx-control-group">
                <label htmlFor="qr-batch-search" className="sr-only-label">
                  Search by Batch ID
                </label>
                <input
                  id="qr-batch-search"
                  type="search"
                  className="ttx-input"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search by Batch ID (e.g. TTX-2026-001)..."
                />
              </div>

              <div className="ttx-control-group">
                <label htmlFor="qr-material-filter" className="sr-only-label">
                  Filter by textile material
                </label>
                <select
                  id="qr-material-filter"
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
                <label htmlFor="qr-sort-select" className="sr-only-label">
                  Sort batches
                </label>
                <select
                  id="qr-sort-select"
                  className="ttx-select"
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value)}
                >
                  <option value="date-desc">Date (Newest first)</option>
                  <option value="date-asc">Date (Oldest first)</option>
                  <option value="id-asc">Batch ID (A–Z)</option>
                  <option value="id-desc">Batch ID (Z–A)</option>
                </select>
              </div>
            </div>
          </div>

          <div className="ttx-filter-tabs" role="tablist" aria-label="Filter by tracking status">
            {statusOptions.map((status) => (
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
              Showing {filteredBatches.length} of {state.batches.length} batches
            </span>
            {(searchQuery || materialFilter !== 'All' || statusFilter !== 'All') && (
              <button type="button" className="ttx-reset-link" onClick={resetFilters}>
                Reset filters
              </button>
            )}
          </div>

          {state.loading ? (
            <div className="ttx-loading">Loading QR tracking batches...</div>
          ) : (
            <div className="ttx-table-wrapper">
              <table className="ttx-table">
                <thead>
                  <tr>
                    <th scope="col">Batch ID</th>
                    <th scope="col">Material</th>
                    <th scope="col">Weight</th>
                    <th scope="col">QR Code</th>
                    <th scope="col">Date Created</th>
                    <th scope="col">Status</th>
                    <th scope="col" className="col-action">
                      Action
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {filteredBatches.length === 0 ? (
                    <tr className="ttx-empty-row">
                      <td colSpan={7}>
                        <p>No textile batches match your current search or filter criteria.</p>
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
                    filteredBatches.map((batch) => (
                      <tr key={batch.batchId}>
                        <td data-label="Batch ID" className="ttx-cell-id">
                          <a
                            href={getBatchTrackingPath(batch.batchId)}
                            className="ttx-id-link"
                            onClick={(e) => {
                              e.preventDefault();
                              openBatchDetails(batch.batchId);
                            }}
                          >
                            {batch.batchId}
                          </a>
                        </td>
                        <td data-label="Material" className="ttx-cell-material">
                          <span className="ttx-material-title">{batch.material}</span>
                          {batch.batchName && (
                            <span className="ttx-material-sub">{batch.batchName}</span>
                          )}
                        </td>
                        <td data-label="Weight" className="ttx-nowrap">
                          {Number(batch.weight).toFixed(1)} kg
                        </td>
                        <td data-label="QR Code">
                          <QRCodePreview
                            batchId={batch.batchId}
                            size={52}
                            compact
                            onClick={() => setPreviewBatch(batch)}
                          />
                        </td>
                        <td data-label="Date Created" className="ttx-nowrap">
                          {batch.dateCreated}
                        </td>
                        <td data-label="Status">
                          <span className={getTrackingStatusClass(batch.status)}>
                            {batch.status}
                          </span>
                        </td>
                        <td data-label="Action" className="col-action">
                          <div className="ttx-row-actions">
                            <button
                              type="button"
                              className="ttx-table-action-btn"
                              onClick={() => openBatchDetails(batch.batchId)}
                            >
                              View Details <span>↗</span>
                            </button>
                            <button
                              type="button"
                              className="ttx-btn-outline-sm"
                              onClick={() => downloadBatchQrPng(batch.batchId)}
                            >
                              Download QR
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          )}

          <p className="ttx-footnote">
            Click any QR preview thumbnail to enlarge and scan, or download a labelled PNG
            file for physical batch tagging.
          </p>
        </section>
      </div>

      {previewBatch && (
        <div
          className="ttx-modal-backdrop"
          role="presentation"
          onClick={() => setPreviewBatch(null)}
        >
          <div
            className="ttx-modal"
            role="dialog"
            aria-modal="true"
            aria-labelledby="qr-modal-title"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="ttx-modal-header">
              <div>
                <p className="eyebrow">QR CODE PREVIEW / {previewBatch.batchId}</p>
                <h2 id="qr-modal-title" className="ttx-modal-title">
                  {previewBatch.material} — {Number(previewBatch.weight).toFixed(1)} kg
                </h2>
              </div>
              <button
                type="button"
                className="ttx-modal-close"
                onClick={() => setPreviewBatch(null)}
                aria-label="Close QR code preview"
              >
                Close ×
              </button>
            </div>

            <div className="ttx-modal-qr-body">
              <QRCodePreview
                batchId={previewBatch.batchId}
                size={210}
                showBatchId
                showLink
                showDownload
                onNavigate={(path) => {
                  setPreviewBatch(null);
                  onNavigate(path);
                }}
              />

              <div className="ttx-modal-qr-meta">
                <p>
                  Scanning this QR code opens the dedicated batch tracking page at{' '}
                  <code>{getBatchTrackingPath(previewBatch.batchId)}</code>.
                </p>
                <button
                  type="button"
                  className="ttx-btn-outline"
                  onClick={() => {
                    const id = previewBatch.batchId;
                    setPreviewBatch(null);
                    openBatchDetails(id);
                  }}
                >
                  Open Batch Tracking Details <span>↗</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default QRTracking;
