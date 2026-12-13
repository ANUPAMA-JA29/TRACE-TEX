import React, { useEffect, useMemo, useState } from 'react';
import MetricItem from '../components/dashboard/MetricItem';
import RecyclerCard from '../components/recovery/RecyclerCard';
import { RECOVERY_METHODS } from '../data/mockRecyclers';
import {
  addDemoRecycler,
  fetchRecyclers,
  isRecoveryBackendConnected,
} from '../services/recoveryService';
import '../styles/modules-qr-recovery.css';

const MATERIAL_PRESETS = [
  'Cotton',
  'Polyester',
  'Nylon',
  'Wool',
  'Cotton-Polyester Blend',
  'Silk-Elastane Blend',
];

function createEmptyRecyclerForm() {
  return {
    name: '',
    location: '',
    materials: ['Cotton'],
    method: RECOVERY_METHODS[0],
    minWeight: '10',
    maxWeight: '100',
    capacity: '',
    contact: '',
    active: true,
  };
}

function RecyclerDirectory({ onNavigate }) {
  const [state, setState] = useState({
    loading: true,
    error: '',
    recyclers: [],
    methods: RECOVERY_METHODS,
  });

  const [searchQuery, setSearchQuery] = useState('');
  const [materialFilter, setMaterialFilter] = useState('All');
  const [statusFilter, setStatusFilter] = useState('All');
  const [selectedRecycler, setSelectedRecycler] = useState(null);

  const [showAddForm, setShowAddForm] = useState(false);
  const [formValues, setFormValues] = useState(createEmptyRecyclerForm);
  const [formError, setFormError] = useState('');
  const [formSuccess, setFormSuccess] = useState('');

  useEffect(() => {
    let active = true;

    async function load() {
      try {
        const data = await fetchRecyclers();
        if (!active) return;
        setState({
          loading: false,
          error: '',
          recyclers: data.recyclers || [],
          methods: data.methods || RECOVERY_METHODS,
        });
      } catch (err) {
        if (!active) return;
        setState((prev) => ({
          ...prev,
          loading: false,
          error: err.message || 'Unable to load recycler directory.',
        }));
      }
    }

    load();
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    if (!selectedRecycler) return undefined;
    const handleKeyDown = (event) => {
      if (event.key === 'Escape') setSelectedRecycler(null);
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [selectedRecycler]);

  const materialOptions = useMemo(() => {
    const all = state.recyclers.flatMap((r) => r.materials || []);
    return ['All', ...Array.from(new Set(all))];
  }, [state.recyclers]);

  const filteredRecyclers = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();

    return state.recyclers.filter((recycler) => {
      const matchesMaterial =
        materialFilter === 'All' ||
        (recycler.materials || []).includes(materialFilter);
      const matchesStatus =
        statusFilter === 'All' ||
        (statusFilter === 'Active' && recycler.active) ||
        (statusFilter === 'Inactive' && !recycler.active);

      if (!matchesMaterial || !matchesStatus) return false;
      if (!query) return true;

      return (
        (recycler.name || '').toLowerCase().includes(query) ||
        (recycler.location || '').toLowerCase().includes(query) ||
        (recycler.method || '').toLowerCase().includes(query)
      );
    });
  }, [state.recyclers, searchQuery, materialFilter, statusFilter]);

  const summary = useMemo(() => {
    const activeCount = state.recyclers.filter((r) => r.active).length;
    const uniqueMaterials = new Set(state.recyclers.flatMap((r) => r.materials || []));
    const reportedCapacity = state.recyclers.reduce(
      (sum, r) => (r.active && r.capacity != null ? sum + Number(r.capacity) : sum),
      0
    );
    return {
      total: state.recyclers.length,
      active: activeCount,
      materials: uniqueMaterials.size,
      capacity: reportedCapacity,
    };
  }, [state.recyclers]);

  const handleToggleMaterial = (material) => {
    setFormValues((prev) => {
      const exists = prev.materials.includes(material);
      const nextMaterials = exists
        ? prev.materials.filter((m) => m !== material)
        : [...prev.materials, material];
      return { ...prev, materials: nextMaterials };
    });
    if (formError) setFormError('');
  };

  const handleAddSubmit = async (event) => {
    event.preventDefault();
    setFormError('');
    setFormSuccess('');

    if (!formValues.name.trim() || !formValues.location.trim()) {
      setFormError('Please provide both a facility name and demo location.');
      return;
    }
    if (formValues.materials.length === 0) {
      setFormError('Select at least one accepted textile material.');
      return;
    }
    const minW = Number(formValues.minWeight);
    const maxW = Number(formValues.maxWeight);
    if (Number.isNaN(minW) || Number.isNaN(maxW) || minW < 0 || maxW <= minW) {
      setFormError('Enter a valid minimum and maximum batch weight range (max > min).');
      return;
    }
    if (formValues.capacity !== '' && Number(formValues.capacity) < 0) {
      setFormError('Available capacity cannot be negative.');
      return;
    }

    try {
      const res = await addDemoRecycler(formValues);
      setState((prev) => ({
        ...prev,
        recyclers: [res.recycler, ...prev.recyclers],
      }));
      setFormValues(createEmptyRecyclerForm());
      setShowAddForm(false);
      setFormSuccess(
        `Added "${res.recycler.name}" to the demonstration recycler directory.`
      );
    } catch (err) {
      setFormError(err.message || 'Unable to add facility.');
    }
  };

  const resetFilters = () => {
    setSearchQuery('');
    setMaterialFilter('All');
    setStatusFilter('All');
  };

  const backendLive = isRecoveryBackendConnected();

  return (
    <div className="ttx-page">
      <div className="container">
        <header className="ttx-page-header">
          <div className="ttx-header-copy">
            <p className="eyebrow">06B / FACILITY ACCEPTANCE PROFILES</p>
            <h1 className="ttx-h1">
              Recycler <em>Directory</em>
            </h1>
            <p className="ttx-intro">
              Browse registered demonstration recovery facilities, inspect their accepted
              materials and weight criteria, or add a sample facility to test matching
              rules.
            </p>
            <div className="ttx-header-actions">
              <button
                type="button"
                className="ttx-btn-forest"
                onClick={() => {
                  setShowAddForm((prev) => !prev);
                  setFormError('');
                }}
              >
                {showAddForm ? 'Close Add Recycler Form' : 'Add Demo Recycler'}{' '}
                <span>{showAddForm ? '×' : '+'}</span>
              </button>
              <a
                href="/recovery-recommendation"
                className="ttx-link-editorial"
                onClick={(e) => {
                  e.preventDefault();
                  onNavigate('/recovery-recommendation');
                }}
              >
                Back to Recovery Recommendation <span>↗</span>
              </a>
            </div>
          </div>

          <div className="ttx-header-aside">
            <div className="ttx-aside-card">
              <span className="eyebrow">ILLUSTRATIVE DIRECTORY NOTICE</span>
              <p className="ttx-aside-text">
                Facility entries below are placeholder demonstration records used to test
                rule-based matching and do not represent real verified recycling
                businesses.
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
              ? 'Connected to the TRACE-TEX recycler directory API.'
              : 'Facility profiles are stored locally for demonstration. Newly added demo facilities are immediately evaluated in Recovery Recommendation.'}
          </p>
        </div>

        {formSuccess && (
          <div className="ttx-success-banner" role="status">
            {formSuccess}
          </div>
        )}

        {showAddForm && (
          <section className="ttx-form-panel" aria-labelledby="add-recycler-heading">
            <div className="ttx-panel-card-top">
              <div>
                <p className="eyebrow">ADD DEMONSTRATION FACILITY</p>
                <h2 id="add-recycler-heading" className="ttx-section-title">
                  Register sample recycler profile
                </h2>
              </div>
            </div>

            <form className="ttx-form" onSubmit={handleAddSubmit} noValidate>
              <div className="ttx-form-grid">
                <div className="ttx-field">
                  <label htmlFor="rec-name">Recycler Name *</label>
                  <input
                    id="rec-name"
                    type="text"
                    value={formValues.name}
                    onChange={(e) =>
                      setFormValues((p) => ({ ...p, name: e.target.value }))
                    }
                    placeholder="e.g. Regional Fibre Mill (Demo)"
                  />
                </div>

                <div className="ttx-field">
                  <label htmlFor="rec-location">Location *</label>
                  <input
                    id="rec-location"
                    type="text"
                    value={formValues.location}
                    onChange={(e) =>
                      setFormValues((p) => ({ ...p, location: e.target.value }))
                    }
                    placeholder="e.g. Demo Location G"
                  />
                </div>

                <div className="ttx-field">
                  <label htmlFor="rec-method">Recycling Method *</label>
                  <select
                    id="rec-method"
                    value={formValues.method}
                    onChange={(e) =>
                      setFormValues((p) => ({ ...p, method: e.target.value }))
                    }
                  >
                    {state.methods.map((m) => (
                      <option key={m} value={m}>
                        {m}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="ttx-field">
                  <label htmlFor="rec-capacity">
                    Available Capacity (kg){' '}
                    <span className="ttx-optional">(optional)</span>
                  </label>
                  <input
                    id="rec-capacity"
                    type="number"
                    min="0"
                    value={formValues.capacity}
                    onChange={(e) =>
                      setFormValues((p) => ({ ...p, capacity: e.target.value }))
                    }
                    placeholder="Leave blank if unreported"
                  />
                </div>

                <div className="ttx-field">
                  <label htmlFor="rec-min-weight">Minimum Batch Weight (kg) *</label>
                  <input
                    id="rec-min-weight"
                    type="number"
                    min="0"
                    value={formValues.minWeight}
                    onChange={(e) =>
                      setFormValues((p) => ({ ...p, minWeight: e.target.value }))
                    }
                  />
                </div>

                <div className="ttx-field">
                  <label htmlFor="rec-max-weight">Maximum Batch Weight (kg) *</label>
                  <input
                    id="rec-max-weight"
                    type="number"
                    min="1"
                    value={formValues.maxWeight}
                    onChange={(e) =>
                      setFormValues((p) => ({ ...p, maxWeight: e.target.value }))
                    }
                  />
                </div>

                <div className="ttx-field ttx-field-full">
                  <label htmlFor="rec-contact">Contact Details (Demo)</label>
                  <input
                    id="rec-contact"
                    type="text"
                    value={formValues.contact}
                    onChange={(e) =>
                      setFormValues((p) => ({ ...p, contact: e.target.value }))
                    }
                    placeholder="e.g. demo-facility@tracetex.example"
                  />
                </div>

                <div className="ttx-field ttx-field-full">
                  <span className="ttx-field-label">Accepted Materials *</span>
                  <div className="ttx-checkbox-row">
                    {MATERIAL_PRESETS.map((mat) => {
                      const selected = formValues.materials.includes(mat);
                      return (
                        <button
                          key={mat}
                          type="button"
                          className={`ttx-filter-tab ${
                            selected ? 'ttx-filter-tab-active' : ''
                          }`}
                          onClick={() => handleToggleMaterial(mat)}
                        >
                          {selected ? `✓ ${mat}` : mat}
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div className="ttx-field ttx-field-full">
                  <label className="ttx-checkbox-label">
                    <input
                      type="checkbox"
                      checked={formValues.active}
                      onChange={(e) =>
                        setFormValues((p) => ({ ...p, active: e.target.checked }))
                      }
                    />
                    <span>Facility is Active and eligible for recommendations</span>
                  </label>
                </div>
              </div>

              {formError && (
                <div className="ttx-error-banner" role="alert">
                  {formError}
                </div>
              )}

              <div className="ttx-form-actions">
                <button type="submit" className="ttx-btn-forest">
                  Save Demo Recycler <span>↗</span>
                </button>
                <button
                  type="button"
                  className="ttx-btn-outline"
                  onClick={() => setShowAddForm(false)}
                >
                  Cancel
                </button>
              </div>
            </form>
          </section>
        )}

        <section className="ttx-metrics-section" aria-label="Recycler directory summary">
          <div className="ttx-metrics-grid">
            <MetricItem
              index="01"
              label="Total Demo Facilities"
              value={String(summary.total).padStart(2, '0')}
              description="Illustrative recovery partners in directory."
            />
            <MetricItem
              index="02"
              label="Active Recyclers"
              value={String(summary.active).padStart(2, '0')}
              description="Facilities currently accepting compatible batches."
            />
            <MetricItem
              index="03"
              label="Accepted Material Types"
              value={String(summary.materials).padStart(2, '0')}
              description="Distinct fibre categories covered across facilities."
            />
            <MetricItem
              index="04"
              label="Reported Active Capacity"
              value={String(summary.capacity)}
              unit="kg"
              description="Sum of explicitly reported active facility capacities."
            />
          </div>
        </section>

        <section className="ttx-section" aria-label="Registered recyclers">
          <div className="ttx-section-header">
            <div>
              <p className="eyebrow">RECOVERY PARTNERS</p>
              <h2 className="ttx-h2">
                Configured <em>facility directory.</em>
              </h2>
            </div>

            <div className="ttx-controls-bar">
              <div className="ttx-control-group">
                <label htmlFor="dir-search" className="sr-only-label">
                  Search recycler
                </label>
                <input
                  id="dir-search"
                  type="search"
                  className="ttx-input"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search recycler, location or method..."
                />
              </div>

              <div className="ttx-control-group">
                <label htmlFor="dir-material" className="sr-only-label">
                  Filter by accepted material
                </label>
                <select
                  id="dir-material"
                  className="ttx-select"
                  value={materialFilter}
                  onChange={(e) => setMaterialFilter(e.target.value)}
                >
                  {materialOptions.map((mat) => (
                    <option key={mat} value={mat}>
                      {mat === 'All' ? 'All Accepted Materials' : mat}
                    </option>
                  ))}
                </select>
              </div>
            </div>
          </div>

          <div
            className="ttx-filter-tabs"
            role="tablist"
            aria-label="Filter by facility active status"
          >
            {['All', 'Active', 'Inactive'].map((status) => (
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
              Showing {filteredRecyclers.length} of {state.recyclers.length} facilities
            </span>
            {(searchQuery || materialFilter !== 'All' || statusFilter !== 'All') && (
              <button type="button" className="ttx-reset-link" onClick={resetFilters}>
                Reset filters
              </button>
            )}
          </div>

          {state.loading ? (
            <div className="ttx-loading">Loading recycler directory...</div>
          ) : filteredRecyclers.length === 0 ? (
            <div className="ttx-empty-box">
              <p>No recyclers match your current search or material filter.</p>
              <button
                type="button"
                className="ttx-btn-outline-sm"
                onClick={resetFilters}
              >
                Clear filters
              </button>
            </div>
          ) : (
            <div className="ttx-cards-grid">
              {filteredRecyclers.map((recycler) => (
                <RecyclerCard
                  key={recycler.id}
                  recycler={recycler}
                  onViewDetails={setSelectedRecycler}
                />
              ))}
            </div>
          )}
        </section>
      </div>

      {selectedRecycler && (
        <div
          className="ttx-modal-backdrop"
          role="presentation"
          onClick={() => setSelectedRecycler(null)}
        >
          <div
            className="ttx-modal"
            role="dialog"
            aria-modal="true"
            aria-labelledby="recycler-modal-title"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="ttx-modal-header">
              <div>
                <p className="eyebrow">
                  DEMO FACILITY PROFILE #{String(selectedRecycler.id).padStart(2, '0')}
                </p>
                <h2 id="recycler-modal-title" className="ttx-modal-title">
                  {selectedRecycler.name}
                </h2>
              </div>
              <button
                type="button"
                className="ttx-modal-close"
                onClick={() => setSelectedRecycler(null)}
                aria-label="Close recycler details"
              >
                Close ×
              </button>
            </div>

            <dl className="ttx-detail-dl ttx-modal-dl">
              <div>
                <dt>Status</dt>
                <dd>
                  <span
                    className={`ttx-status-badge ${
                      selectedRecycler.active
                        ? 'ttx-status-verified'
                        : 'ttx-status-none'
                    }`}
                  >
                    {selectedRecycler.active ? 'Active' : 'Inactive'}
                  </span>
                </dd>
              </div>
              <div>
                <dt>Location</dt>
                <dd>{selectedRecycler.location}</dd>
              </div>
              <div>
                <dt>Recycling Method</dt>
                <dd>{selectedRecycler.method}</dd>
              </div>
              <div>
                <dt>Accepted Materials</dt>
                <dd>{(selectedRecycler.materials || []).join(', ')}</dd>
              </div>
              <div>
                <dt>Minimum Batch Weight</dt>
                <dd>{selectedRecycler.minWeight} kg</dd>
              </div>
              <div>
                <dt>Maximum Batch Weight</dt>
                <dd>{selectedRecycler.maxWeight} kg</dd>
              </div>
              <div>
                <dt>Available Capacity</dt>
                <dd>
                  {selectedRecycler.capacity != null
                    ? `${selectedRecycler.capacity} kg`
                    : 'Not specified'}
                </dd>
              </div>
              <div>
                <dt>Max Contamination Tolerance</dt>
                <dd>{selectedRecycler.maxContaminationLevel || 'Not specified'}</dd>
              </div>
              <div className="ttx-field-full">
                <dt>Contact Details (Demo)</dt>
                <dd>{selectedRecycler.contact || 'Not provided'}</dd>
              </div>
            </dl>

            <div className="ttx-notice-box">
              Illustrative demonstration facility record for prototype testing only.
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default RecyclerDirectory;
