import React from 'react';

export const SOURCE_OPTIONS = [
  'Textile manufacturing unit',
  'Garment production facility',
  'Collection centre',
  'Retail / post-consumer waste',
  'Other',
];

export const FIBRE_OPTIONS = [
  'Unknown / Not identified',
  'Cotton',
  'Polyester',
  'Nylon',
  'Wool',
  'Silk',
  'Mixed / blended',
  'Other',
];

export const CONDITION_OPTIONS = [
  'Clean',
  'Slightly contaminated',
  'Heavily contaminated',
  'Damaged',
  'Mixed condition',
];

function MaterialForm({ values, errors, onChange }) {
  return (
    <section className="upload-block" aria-labelledby="material-details-heading">
      <p className="eyebrow">02 / MATERIAL DETAILS</p>
      <h2 id="material-details-heading" className="upload-h2">
        Record its <em>characteristics.</em>
      </h2>

      <div className="form-grid">
        <div className="form-field form-field-full">
          <label htmlFor="batch-name">
            Batch name <span className="required-mark">*</span>
          </label>
          <input
            id="batch-name"
            name="batchName"
            type="text"
            value={values.batchName}
            onChange={(e) => onChange('batchName', e.target.value)}
            placeholder="e.g. Cutting floor ivory cotton offcuts"
            aria-invalid={Boolean(errors.batchName)}
            aria-describedby={errors.batchName ? 'batch-name-error' : 'batch-name-hint'}
          />
          <p id="batch-name-hint" className="field-hint">
            Provide a descriptive name to reference this textile lot across recovery stages.
          </p>
          {errors.batchName && (
            <p id="batch-name-error" className="field-error" role="alert">
              {errors.batchName}
            </p>
          )}
        </div>

        <div className="form-field">
          <label htmlFor="textile-source">
            Textile source <span className="required-mark">*</span>
          </label>
          <select
            id="textile-source"
            name="source"
            value={values.source}
            onChange={(e) => onChange('source', e.target.value)}
            aria-invalid={Boolean(errors.source)}
          >
            {SOURCE_OPTIONS.map((option) => (
              <option key={option} value={option}>
                {option}
              </option>
            ))}
          </select>
          {errors.source && (
            <p className="field-error" role="alert">
              {errors.source}
            </p>
          )}
        </div>

        <div className="form-field">
          <label htmlFor="estimated-weight">
            Estimated weight (kg) <span className="required-mark">*</span>
          </label>
          <input
            id="estimated-weight"
            name="weightKg"
            type="number"
            step="0.1"
            min="0.1"
            value={values.weightKg}
            onChange={(e) => onChange('weightKg', e.target.value)}
            placeholder="e.g. 24.5"
            aria-invalid={Boolean(errors.weightKg)}
            aria-describedby={errors.weightKg ? 'weight-error' : undefined}
          />
          {errors.weightKg && (
            <p id="weight-error" className="field-error" role="alert">
              {errors.weightKg}
            </p>
          )}
        </div>

        <div className="form-field">
          <label htmlFor="known-fibre-type">Known fibre type</label>
          <select
            id="known-fibre-type"
            name="knownFibreType"
            value={values.knownFibreType}
            onChange={(e) => onChange('knownFibreType', e.target.value)}
            aria-describedby="fibre-type-hint"
          >
            {FIBRE_OPTIONS.map((option) => (
              <option key={option} value={option}>
                {option}
              </option>
            ))}
          </select>
          <p id="fibre-type-hint" className="field-hint">
            User-provided information only — not an AI-confirmed classification.
          </p>
        </div>

        <div className="form-field">
          <label htmlFor="material-condition">Material condition</label>
          <select
            id="material-condition"
            name="condition"
            value={values.condition}
            onChange={(e) => onChange('condition', e.target.value)}
          >
            {CONDITION_OPTIONS.map((option) => (
              <option key={option} value={option}>
                {option}
              </option>
            ))}
          </select>
        </div>

        <div className="form-field form-field-full">
          <label htmlFor="collection-date">Collection date</label>
          <input
            id="collection-date"
            name="collectionDate"
            type="date"
            value={values.collectionDate}
            onChange={(e) => onChange('collectionDate', e.target.value)}
            aria-invalid={Boolean(errors.collectionDate)}
          />
          {errors.collectionDate && (
            <p className="field-error" role="alert">
              {errors.collectionDate}
            </p>
          )}
        </div>

        <div className="form-field form-field-full">
          <label htmlFor="additional-notes">
            Additional notes <span className="optional-mark">(Optional)</span>
          </label>
          <textarea
            id="additional-notes"
            name="notes"
            rows={4}
            value={values.notes}
            onChange={(e) => onChange('notes', e.target.value)}
            placeholder="Mention visible stains, mixed seams, hardware trim or packaging observations..."
          />
        </div>
      </div>
    </section>
  );
}

export default MaterialForm;
