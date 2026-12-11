import React, { useEffect, useState } from 'react';
import TextileDropzone from '../components/upload/TextileDropzone';
import MaterialForm, {
  CONDITION_OPTIONS,
  FIBRE_OPTIONS,
  SOURCE_OPTIONS,
} from '../components/upload/MaterialForm';
import TextilePreview from '../components/upload/TextilePreview';
import { isBackendConnected, registerTextileBatch } from '../services/textileApi';
import './UploadTextile.css';

function getTodayIsoDate() {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, '0');
  const day = String(now.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

function createInitialFormState() {
  return {
    batchName: '',
    source: SOURCE_OPTIONS[0],
    weightKg: '',
    knownFibreType: FIBRE_OPTIONS[0],
    condition: CONDITION_OPTIONS[0],
    collectionDate: getTodayIsoDate(),
    notes: '',
  };
}

function UploadTextile({ onNavigate }) {
  const [formValues, setFormValues] = useState(createInitialFormState);
  const [imageFile, setImageFile] = useState(null);
  const [previewUrl, setPreviewUrl] = useState('');
  const [imageError, setImageError] = useState('');
  const [fieldErrors, setFieldErrors] = useState({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState('');
  const [submissionResult, setSubmissionResult] = useState(null);

  useEffect(() => {
    if (!imageFile) {
      setPreviewUrl('');
      return undefined;
    }

    const objectUrl = URL.createObjectURL(imageFile);
    setPreviewUrl(objectUrl);

    return () => {
      URL.revokeObjectURL(objectUrl);
    };
  }, [imageFile]);

  const handleFieldChange = (field, value) => {
    setFormValues((prev) => ({
      ...prev,
      [field]: value,
    }));

    if (fieldErrors[field]) {
      setFieldErrors((prev) => {
        const next = { ...prev };
        delete next[field];
        return next;
      });
    }

    if (submitError) setSubmitError('');
  };

  const handleFileSelect = (file) => {
    setImageFile(file);
    setImageError('');
    if (submitError) setSubmitError('');
  };

  const handleRemoveImage = () => {
    setImageFile(null);
    setImageError('');
  };

  const validateForm = () => {
    const errors = {};
    let hasImageIssue = false;

    if (!imageFile) {
      setImageError('Please capture or upload a textile image (JPG, JPEG, PNG or WEBP, up to 10 MB).');
      hasImageIssue = true;
    } else if (imageError) {
      hasImageIssue = true;
    }

    if (!formValues.batchName.trim()) {
      errors.batchName = 'Batch name is required.';
    }

    const parsedWeight = Number(formValues.weightKg);
    if (!formValues.weightKg || Number.isNaN(parsedWeight) || parsedWeight <= 0) {
      errors.weightKg = 'Enter a valid positive weight in kilograms.';
    }

    if (!formValues.source) {
      errors.source = 'Please select a textile source.';
    }

    if (!formValues.collectionDate) {
      errors.collectionDate = 'Please select a collection date.';
    }

    setFieldErrors(errors);
    return !hasImageIssue && Object.keys(errors).length === 0;
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setSubmitError('');

    if (!validateForm()) {
      setSubmitError('Please review the highlighted fields before registering the batch.');
      return;
    }

    setIsSubmitting(true);
    try {
      const result = await registerTextileBatch(formValues, imageFile);
      setSubmissionResult(result);
    } catch (err) {
      setSubmitError(err.message || 'Unable to register the textile batch. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleResetForNewBatch = () => {
    setFormValues(createInitialFormState());
    setImageFile(null);
    setImageError('');
    setFieldErrors({});
    setSubmitError('');
    setSubmissionResult(null);
  };

  const backendLive = isBackendConnected();

  return (
    <div className="upload-page">
      <div className="container">
        <header className="upload-header">
          <div className="upload-title-block">
            <p className="eyebrow">02 / MATERIAL REGISTRATION</p>
            <h1 className="upload-h1">
              Give discarded textiles a new <em>identity.</em>
            </h1>
            <p className="upload-intro">
              Register textile waste, capture its physical characteristics and create a
              traceable material record for responsible recovery.
            </p>
            <div className="upload-header-actions">
              <a
                href="/dashboard"
                className="link-editorial"
                onClick={(e) => {
                  e.preventDefault();
                  onNavigate('/dashboard');
                }}
              >
                Back to dashboard <span>↗</span>
              </a>
            </div>
          </div>

          <div className="upload-header-visual" aria-hidden="true">
            <figure className="floating-visual-card floating-card-primary">
              <img
                src="/images/editorial/textile-intake.jpg"
                alt="Folded organic cotton and linen textile remnants"
                className="floating-visual-img"
              />
              <figcaption>01 / MATERIAL INTAKE</figcaption>
            </figure>
            <figure className="floating-visual-card floating-card-secondary">
              <img
                src="/images/editorial/textile-weave.jpg"
                alt="Macro natural woven textile fibres"
                className="floating-visual-img"
              />
              <figcaption>02 / FIBRE TEXTURE</figcaption>
            </figure>
          </div>
        </header>

        <div className="upload-mode-strip" role="note">
          <span className="demo-banner-tag">
            {backendLive ? 'API CONNECTED' : 'LOCAL DEMONSTRATION MODE'}
          </span>
          <p>
            {backendLive
              ? 'Submitted records are sent directly to the TRACE-TEX material registration API.'
              : 'No backend database is connected. Submissions are recorded locally in your browser for demonstration and appear on the Dashboard.'}
          </p>
        </div>

        {submissionResult ? (
          <section className="submission-success" aria-live="polite">
            <p className="eyebrow">
              {submissionResult.mode === 'api'
                ? 'BATCH REGISTERED'
                : 'DEMONSTRATION RECORD CREATED'}
            </p>
            <h2 className="success-title">
              Material record <em>registered.</em>
            </h2>
            <p className="success-description">
              {submissionResult.mode === 'api'
                ? 'Your textile batch has been submitted and assigned a provisional reference.'
                : 'Your textile batch has been saved in local demonstration mode (not stored in a remote database) and assigned a provisional reference.'}
            </p>

            <div className="success-reference-box">
              <div>
                <span className="eyebrow">BATCH REFERENCE</span>
                <p className="reference-code">{submissionResult.batchId}</p>
              </div>
              <div>
                <span className="eyebrow">INITIAL STATUS</span>
                <p className="reference-status">
                  {submissionResult.record?.status || 'Provisional'}
                </p>
              </div>
            </div>

            <div className="success-actions">
              <a
                href="/dashboard"
                className="btn-forest"
                onClick={(e) => {
                  e.preventDefault();
                  onNavigate('/dashboard');
                }}
              >
                View record in dashboard <span>↗</span>
              </a>
              <button
                type="button"
                className="btn-outline"
                onClick={handleResetForNewBatch}
              >
                Register another batch
              </button>
            </div>
          </section>
        ) : (
          <div className="upload-layout">
            <form className="upload-form-column" onSubmit={handleSubmit} noValidate>
              <TextileDropzone
                imageFile={imageFile}
                previewUrl={previewUrl}
                error={imageError}
                onFileSelect={handleFileSelect}
                onFileError={setImageError}
                onRemove={handleRemoveImage}
              />

              <MaterialForm
                values={formValues}
                errors={fieldErrors}
                onChange={handleFieldChange}
              />

              {submitError && (
                <div className="submit-error-banner" role="alert">
                  {submitError}
                </div>
              )}

              <div className="submit-row">
                <button
                  type="submit"
                  className="btn-forest btn-submit"
                  disabled={isSubmitting}
                >
                  {isSubmitting
                    ? 'Registering textile batch...'
                    : 'Register textile batch'}
                  {!isSubmitting && <span>↗</span>}
                </button>
                <p className="submit-helper">
                  All newly registered visual records start as provisional until verified.
                </p>
              </div>
            </form>

            <div className="upload-preview-column">
              <TextilePreview
                previewUrl={previewUrl}
                imageFile={imageFile}
                values={formValues}
              />
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

export default UploadTextile;
