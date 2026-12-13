import React, { useMemo } from 'react';
import { generateQrMatrix } from '../../utils/qrCode';
import { getBatchTrackingPath, getBatchTrackingUrl } from '../../services/qrService';

/**
 * Generates and downloads a crisp, scannable PNG image containing
 * the batch QR code (encoding only the tracking route) and its Batch ID label.
 */
export function downloadBatchQrPng(batchId) {
  if (typeof document === 'undefined' || !batchId) return;

  const trackingUrl = getBatchTrackingUrl(batchId);
  const { size: matrixSize, modules } = generateQrMatrix(trackingUrl);

  const quietZone = 4;
  const scale = 12;
  const qrDrawSize = (matrixSize + quietZone * 2) * scale;
  const labelHeight = 64;
  const canvasWidth = qrDrawSize;
  const canvasHeight = qrDrawSize + labelHeight;

  const canvas = document.createElement('canvas');
  canvas.width = canvasWidth;
  canvas.height = canvasHeight;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  // White background for reliable camera scanning
  ctx.fillStyle = '#FFFFFF';
  ctx.fillRect(0, 0, canvasWidth, canvasHeight);

  // QR modules in TRACE-TEX deep charcoal-green (#282D25) for high contrast
  ctx.fillStyle = '#282D25';
  for (let r = 0; r < matrixSize; r += 1) {
    for (let c = 0; c < matrixSize; c += 1) {
      if (modules[r][c]) {
        ctx.fillRect(
          (c + quietZone) * scale,
          (r + quietZone) * scale,
          scale,
          scale
        );
      }
    }
  }

  // Divider and Batch ID caption below QR
  ctx.strokeStyle = 'rgba(52, 75, 55, 0.18)';
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(quietZone * scale, qrDrawSize + 4);
  ctx.lineTo(canvasWidth - quietZone * scale, qrDrawSize + 4);
  ctx.stroke();

  ctx.fillStyle = '#344B37';
  ctx.font = '600 18px "DM Sans", sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(`TRACE-TEX  ·  ${batchId}`, canvasWidth / 2, qrDrawSize + 36);

  const link = document.createElement('a');
  link.href = canvas.toDataURL('image/png');
  link.download = `tracetex-qr-${batchId}.png`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
}

function QRCodePreview({
  batchId,
  size = 180,
  compact = false,
  showBatchId = true,
  showLink = false,
  showDownload = false,
  onNavigate,
  onClick,
}) {
  const trackingPath = getBatchTrackingPath(batchId);
  const trackingUrl = getBatchTrackingUrl(batchId);

  const qr = useMemo(() => {
    try {
      return generateQrMatrix(trackingUrl);
    } catch {
      return null;
    }
  }, [trackingUrl]);

  if (!qr) {
    return <span className="ttx-qr-error">QR unavailable</span>;
  }

  const quiet = 3;
  const viewBoxSize = qr.size + quiet * 2;

  const svgElement = (
    <svg
      width={size}
      height={size}
      viewBox={`0 0 ${viewBoxSize} ${viewBoxSize}`}
      role="img"
      aria-label={`Scannable QR code for batch ${batchId}`}
      className="ttx-qr-svg"
      shapeRendering="crispEdges"
    >
      <rect width={viewBoxSize} height={viewBoxSize} fill="#FFFFFF" />
      {qr.modules.map((row, r) =>
        row.map((isDark, c) =>
          isDark ? (
            <rect
              key={`${r}-${c}`}
              x={c + quiet}
              y={r + quiet}
              width={1}
              height={1}
              fill="#282D25"
            />
          ) : null
        )
      )}
    </svg>
  );

  if (compact) {
    return (
      <button
        type="button"
        className="ttx-qr-thumb-btn"
        onClick={onClick}
        title={`Preview QR for ${batchId}`}
        aria-label={`Preview QR code for batch ${batchId}`}
      >
        {svgElement}
      </button>
    );
  }

  return (
    <div className="ttx-qr-card">
      <div className="ttx-qr-frame">{svgElement}</div>

      {showBatchId && <p className="ttx-qr-batch-id">{batchId}</p>}

      {showLink && (
        <a
          href={trackingPath}
          className="ttx-qr-route-link"
          onClick={(e) => {
            if (onNavigate) {
              e.preventDefault();
              onNavigate(trackingPath);
            }
          }}
        >
          {trackingPath} <span>↗</span>
        </a>
      )}

      {showDownload && (
        <div className="ttx-qr-actions">
          <button
            type="button"
            className="ttx-btn-forest"
            onClick={() => downloadBatchQrPng(batchId)}
          >
            Download QR (PNG) <span>↓</span>
          </button>
        </div>
      )}
    </div>
  );
}

export default QRCodePreview;
