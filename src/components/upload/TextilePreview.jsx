import React from 'react';

function TextilePreview({ previewUrl, imageFile, values }) {
  const displayWeight =
    values.weightKg && Number(values.weightKg) > 0
      ? `${Number(values.weightKg).toFixed(1)} kg`
      : 'Not entered';

  return (
    <aside className="preview-sticky" aria-labelledby="record-preview-heading">
      <div className="preview-card">
        <div className="preview-header">
          <p className="eyebrow">03 / RECORD PREVIEW</p>
          <span className="preview-status-tag">Provisional intake</span>
        </div>

        <h2 id="record-preview-heading" className="preview-title">
          {values.batchName.trim() || 'Untitled textile batch'}
        </h2>

        <div className="preview-image-frame">
          {previewUrl ? (
            <>
              <img
                src={previewUrl}
                alt={values.batchName.trim() || 'Uploaded textile preview'}
                className="preview-image preview-image-motion"
              />
              <div className="preview-image-caption">
                <span>{imageFile?.name}</span>
                <span>IMAGE CAPTURED</span>
              </div>
            </>
          ) : (
            <div className="preview-empty-visual">
              <img
                src="/images/journey/identification.jpg"
                alt="Textile material assessment reference"
                className="preview-empty-backdrop"
              />
              <div className="preview-empty-overlay" aria-hidden="true" />
              <div className="preview-empty">
                <span className="preview-empty-code">TRACE-TEX / PREVIEW</span>
                <p>
                  No textile image selected yet. Capture a photo via camera or upload a
                  fabric image to preview this material record.
                </p>
              </div>
            </div>
          )}
        </div>

        <dl className="preview-summary-list">
          <div>
            <dt>Batch name</dt>
            <dd>{values.batchName.trim() || '—'}</dd>
          </div>
          <div>
            <dt>Estimated weight</dt>
            <dd>{displayWeight}</dd>
          </div>
          <div>
            <dt>Selected source</dt>
            <dd>{values.source}</dd>
          </div>
          <div>
            <dt>User-provided fibre type</dt>
            <dd>{values.knownFibreType}</dd>
          </div>
          <div>
            <dt>Material condition</dt>
            <dd>{values.condition}</dd>
          </div>
          <div>
            <dt>Collection date</dt>
            <dd>{values.collectionDate || '—'}</dd>
          </div>
        </dl>
      </div>

      <div className="ai-notice-panel" role="note" aria-label="Visual identification notice">
        <p className="eyebrow">IDENTIFICATION NOTICE</p>
        <p className="ai-notice-text">
          Visual identification is an initial assessment. Camera-based predictions may
          not establish actual fibre composition or blend percentages. Uncertain
          materials require additional verification before being marked as verified.
        </p>
      </div>
    </aside>
  );
}

export default TextilePreview;
