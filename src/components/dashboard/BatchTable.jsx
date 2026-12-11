import React, { useMemo, useState } from 'react';

const STATUS_FILTERS = [
  'All',
  'Provisional',
  'Needs verification',
  'Review required',
  'Verified',
];

function getStatusClassName(status) {
  switch (status) {
    case 'Verified':
      return 'status-badge status-verified';
    case 'Needs verification':
      return 'status-badge status-needs-verification';
    case 'Review required':
      return 'status-badge status-review-required';
    case 'Provisional':
    default:
      return 'status-badge status-provisional';
  }
}

function BatchTable({ batches, onSelectBatch }) {
  const [activeFilter, setActiveFilter] = useState('All');
  const [searchQuery, setSearchQuery] = useState('');

  const filteredBatches = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    return batches.filter((batch) => {
      const matchesStatus =
        activeFilter === 'All' || batch.status === activeFilter;
      if (!matchesStatus) return false;
      if (!query) return true;
      return (
        (batch.id || '').toLowerCase().includes(query) ||
        (batch.material || '').toLowerCase().includes(query) ||
        (batch.batchName || '').toLowerCase().includes(query) ||
        (batch.source || '').toLowerCase().includes(query)
      );
    });
  }, [batches, activeFilter, searchQuery]);

  return (
    <section className="dashboard-section" id="recent-records">
      <div className="section-header-row">
        <div>
          <p className="eyebrow">02 / RECENT MATERIAL RECORDS</p>
          <h2 className="dashboard-h2">
            Recent <em>material records.</em>
          </h2>
        </div>

        <div className="table-controls">
          <div className="search-field">
            <label htmlFor="batch-search-input" className="sr-only-label">
              Search material records
            </label>
            <input
              id="batch-search-input"
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search batch ID, material or source..."
              className="batch-search-input"
            />
          </div>

          <div className="filter-group" role="tablist" aria-label="Filter batches by status">
            {STATUS_FILTERS.map((status) => (
              <button
                key={status}
                type="button"
                role="tab"
                aria-selected={activeFilter === status}
                className={`filter-tab ${activeFilter === status ? 'filter-tab-active' : ''}`}
                onClick={() => setActiveFilter(status)}
              >
                {status}
              </button>
            ))}
          </div>
        </div>
      </div>

      <div className="records-count-bar">
        <span>
          Showing {filteredBatches.length} of {batches.length} records
        </span>
      </div>

      <div className="batch-table-wrapper">
        <table className="batch-table">
          <thead>
            <tr>
              <th scope="col">Batch ID</th>
              <th scope="col">Textile material</th>
              <th scope="col">Weight</th>
              <th scope="col">Source</th>
              <th scope="col">Date registered</th>
              <th scope="col">Identification status</th>
              <th scope="col" className="col-action">Action</th>
            </tr>
          </thead>
          <tbody>
            {filteredBatches.length === 0 ? (
              <tr className="empty-row">
                <td colSpan={7}>
                  No records match the current filter or search query.
                </td>
              </tr>
            ) : (
              filteredBatches.map((batch) => (
                <tr key={batch.id}>
                  <td data-label="Batch ID" className="cell-id">
                    {batch.id}
                  </td>
                  <td data-label="Textile material" className="cell-material">
                    <span className="material-title">{batch.material}</span>
                    {batch.batchName && (
                      <span className="material-subtitle">{batch.batchName}</span>
                    )}
                  </td>
                  <td data-label="Weight" className="cell-weight">
                    {Number(batch.weightKg).toFixed(1)} kg
                  </td>
                  <td data-label="Source">{batch.source}</td>
                  <td data-label="Date registered" className="cell-date">
                    {batch.dateRegistered}
                  </td>
                  <td data-label="Identification status">
                    <span className={getStatusClassName(batch.status)}>
                      {batch.status}
                    </span>
                  </td>
                  <td data-label="Action" className="col-action">
                    <button
                      type="button"
                      className="table-action-btn"
                      onClick={() => onSelectBatch(batch)}
                    >
                      View record <span>↗</span>
                    </button>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      <p className="table-footnote">
        Sample records shown for demonstration purposes — not actual laboratory or chemical test results.
      </p>
    </section>
  );
}

export default BatchTable;
