import React, { useCallback, useEffect, useRef, useState } from 'react';

const ACCEPTED_MIME_TYPES = ['image/jpeg', 'image/png', 'image/webp'];
const ACCEPTED_EXTENSIONS = ['.jpg', '.jpeg', '.png', '.webp'];
const MAX_FILE_SIZE_BYTES = 10 * 1024 * 1024; // 10 MB

function formatFileSize(bytes) {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

function isValidImageFile(file) {
  if (!file) return false;
  const lowerName = (file.name || '').toLowerCase();
  const hasValidExtension = ACCEPTED_EXTENSIONS.some((ext) =>
    lowerName.endsWith(ext)
  );
  const hasValidMime = ACCEPTED_MIME_TYPES.includes(file.type);
  return hasValidMime || hasValidExtension;
}

function TextileDropzone({
  imageFile,
  previewUrl,
  error,
  onFileSelect,
  onFileError,
  onRemove,
}) {
  const inputRef = useRef(null);
  const cameraFallbackInputRef = useRef(null);
  const videoRef = useRef(null);
  const streamRef = useRef(null);

  const [isDragging, setIsDragging] = useState(false);
  const [cameraOpen, setCameraOpen] = useState(false);
  const [cameraStarting, setCameraStarting] = useState(false);
  const [cameraError, setCameraError] = useState('');
  const [facingMode, setFacingMode] = useState('environment');

  const stopCameraStream = useCallback(() => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((track) => track.stop());
      streamRef.current = null;
    }
    if (videoRef.current) {
      videoRef.current.srcObject = null;
    }
  }, []);

  useEffect(() => {
    return () => {
      stopCameraStream();
    };
  }, [stopCameraStream]);

  const startCamera = useCallback(
    async (requestedFacingMode = facingMode) => {
      setCameraError('');
      onFileError('');

      if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
        setCameraOpen(false);
        setCameraError(
          'Live browser camera is unavailable here. Use the device camera option or browse for an image.'
        );
        return;
      }

      stopCameraStream();
      setCameraOpen(true);
      setCameraStarting(true);

      try {
        let stream;
        try {
          stream = await navigator.mediaDevices.getUserMedia({
            video: {
              facingMode: { ideal: requestedFacingMode },
              width: { ideal: 1280 },
              height: { ideal: 960 },
            },
            audio: false,
          });
        } catch {
          stream = await navigator.mediaDevices.getUserMedia({
            video: true,
            audio: false,
          });
        }

        streamRef.current = stream;
        if (videoRef.current) {
          videoRef.current.srcObject = stream;
          await videoRef.current.play().catch(() => {});
        }
      } catch (err) {
        stopCameraStream();
        setCameraOpen(false);
        if (err && (err.name === 'NotAllowedError' || err.name === 'PermissionDeniedError')) {
          setCameraError(
            'Camera permission was declined. Allow camera access in your browser settings or upload an image file.'
          );
        } else {
          setCameraError(
            'No accessible camera was detected. You can use your device camera picker or browse files below.'
          );
        }
      } finally {
        setCameraStarting(false);
      }
    },
    [facingMode, onFileError, stopCameraStream]
  );

  const handleCloseCamera = () => {
    stopCameraStream();
    setCameraOpen(false);
    setCameraStarting(false);
  };

  const handleSwitchCamera = () => {
    const nextMode = facingMode === 'environment' ? 'user' : 'environment';
    setFacingMode(nextMode);
    startCamera(nextMode);
  };

  const processFile = (file) => {
    if (!file) return;

    if (!isValidImageFile(file)) {
      onFileError('Unsupported file format. Please choose a JPG, JPEG, PNG or WEBP image.');
      return;
    }

    if (file.size > MAX_FILE_SIZE_BYTES) {
      onFileError('File exceeds the 10 MB limit. Please upload a smaller image.');
      return;
    }

    setCameraError('');
    onFileError('');
    onFileSelect(file);
  };

  const handleCapturePhoto = () => {
    const video = videoRef.current;
    if (!video || !video.videoWidth || !video.videoHeight) {
      setCameraError('Camera stream is still initializing. Please wait a moment and try again.');
      return;
    }

    const canvas = document.createElement('canvas');
    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;

    const ctx = canvas.getContext('2d');
    if (!ctx) {
      setCameraError('Unable to capture frame from camera.');
      return;
    }

    ctx.drawImage(video, 0, 0, canvas.width, canvas.height);

    canvas.toBlob(
      (blob) => {
        if (!blob) {
          setCameraError('Could not process captured photo. Please try again.');
          return;
        }
        const timestamp = new Date().toISOString().replace(/[:.]/g, '-').slice(0, 19);
        const capturedFile = new File([blob], `textile-camera-${timestamp}.jpg`, {
          type: 'image/jpeg',
        });
        handleCloseCamera();
        processFile(capturedFile);
      },
      'image/jpeg',
      0.92
    );
  };

  const handleInputChange = (event) => {
    const file = event.target.files && event.target.files[0];
    if (file) {
      processFile(file);
    }
    event.target.value = '';
  };

  const handleDragOver = (event) => {
    event.preventDefault();
    event.stopPropagation();
    if (!isDragging) setIsDragging(true);
  };

  const handleDragLeave = (event) => {
    event.preventDefault();
    event.stopPropagation();
    setIsDragging(false);
  };

  const handleDrop = (event) => {
    event.preventDefault();
    event.stopPropagation();
    setIsDragging(false);

    const file = event.dataTransfer.files && event.dataTransfer.files[0];
    if (file) {
      processFile(file);
    }
  };

  const openFilePicker = () => {
    if (inputRef.current) {
      inputRef.current.click();
    }
  };

  const openDeviceCameraPicker = () => {
    if (cameraFallbackInputRef.current) {
      cameraFallbackInputRef.current.click();
    }
  };

  return (
    <section className="upload-block" aria-labelledby="upload-image-heading">
      <p className="eyebrow">01 / TEXTILE IMAGE</p>
      <h2 id="upload-image-heading" className="upload-h2">
        Begin with the <em>material.</em>
      </h2>

      <input
        ref={inputRef}
        id="textile-image-input"
        type="file"
        accept=".jpg,.jpeg,.png,.webp,image/jpeg,image/png,image/webp"
        className="sr-only-input"
        onChange={handleInputChange}
        aria-describedby="upload-format-hint"
      />

      <input
        ref={cameraFallbackInputRef}
        id="textile-camera-fallback-input"
        type="file"
        accept="image/*"
        capture="environment"
        className="sr-only-input"
        onChange={handleInputChange}
      />

      {cameraOpen ? (
        <div className="camera-panel" role="region" aria-label="Live camera capture">
          <div className="camera-panel-header">
            <span className="eyebrow">CAMERA / LIVE CAPTURE</span>
            <span className="camera-status-pill">
              {cameraStarting ? 'Starting camera...' : 'Viewfinder ready'}
            </span>
          </div>

          <div className="camera-viewport">
            <video
              ref={videoRef}
              className="camera-video"
              autoPlay
              playsInline
              muted
            />
            <div className="camera-frame-guides" aria-hidden="true">
              <span className="guide-corner guide-tl" />
              <span className="guide-corner guide-tr" />
              <span className="guide-corner guide-bl" />
              <span className="guide-corner guide-br" />
            </div>
            <p className="camera-caption">
              Position textile surface evenly inside the frame under clear light
            </p>
          </div>

          <div className="camera-controls">
            <button
              type="button"
              className="btn-forest"
              onClick={handleCapturePhoto}
              disabled={cameraStarting}
            >
              Capture photo <span>↗</span>
            </button>
            <button
              type="button"
              className="btn-outline-sm"
              onClick={handleSwitchCamera}
              disabled={cameraStarting}
            >
              Switch camera
            </button>
            <button
              type="button"
              className="btn-text-remove"
              onClick={handleCloseCamera}
            >
              Cancel
            </button>
          </div>
        </div>
      ) : !imageFile ? (
        <div
          className={`dropzone ${isDragging ? 'dropzone-active' : ''} ${
            error ? 'dropzone-error' : ''
          }`}
          onDragOver={handleDragOver}
          onDragEnter={handleDragOver}
          onDragLeave={handleDragLeave}
          onDrop={handleDrop}
          role="region"
          aria-label="Textile image upload area"
        >
          <div className="dropzone-icon" aria-hidden="true">
            <svg
              width="28"
              height="28"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.25"
              strokeLinecap="square"
              strokeLinejoin="miter"
            >
              <path d="M12 16V4" />
              <path d="M7 9l5-5 5 5" />
              <path d="M4 17v3h16v-3" />
            </svg>
          </div>

          <p className="dropzone-title">Drag and drop image here</p>
          <p className="dropzone-subtitle" id="upload-format-hint">
            Capture a fresh photo with your camera or upload JPG, JPEG, PNG, WEBP up to 10 MB
          </p>

          <div className="dropzone-actions">
            <button
              type="button"
              className="btn-outline"
              onClick={openFilePicker}
            >
              Browse files <span>↗</span>
            </button>
            <button
              type="button"
              className="btn-forest-sm"
              onClick={() => startCamera(facingMode)}
            >
              <svg
                width="15"
                height="15"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.5"
                aria-hidden="true"
              >
                <path d="M4 7h3l2-2h6l2 2h3v12H4z" />
                <circle cx="12" cy="13" r="3.2" />
              </svg>
              Use camera <span>↗</span>
            </button>
          </div>
        </div>
      ) : (
        <div className="selected-file-card">
          <div className="selected-file-thumb">
            {previewUrl && (
              <img src={previewUrl} alt={`Selected textile: ${imageFile.name}`} />
            )}
          </div>

          <div className="selected-file-info">
            <p className="eyebrow">SELECTED IMAGE</p>
            <p className="selected-file-name">{imageFile.name}</p>
            <p className="selected-file-meta">
              {formatFileSize(imageFile.size)} · Ready for registration
            </p>

            <div className="selected-file-actions">
              <button
                type="button"
                className="btn-outline-sm"
                onClick={openFilePicker}
              >
                Replace image
              </button>
              <button
                type="button"
                className="btn-outline-sm"
                onClick={() => startCamera(facingMode)}
              >
                Retake via camera
              </button>
              <button
                type="button"
                className="btn-text-remove"
                onClick={onRemove}
              >
                Remove image
              </button>
            </div>
          </div>
        </div>
      )}

      {cameraError && (
        <div className="camera-fallback-notice" role="status">
          <p>{cameraError}</p>
          <button
            type="button"
            className="btn-outline-sm"
            onClick={openDeviceCameraPicker}
          >
            Open device camera picker
          </button>
        </div>
      )}

      {error && (
        <p className="field-error" role="alert">
          {error}
        </p>
      )}
    </section>
  );
}

export default TextileDropzone;
