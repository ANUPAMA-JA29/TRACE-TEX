import { MOCK_BATCHES, TRACKING_STATUSES } from '../data/mockBatches';

const API_BASE_URL =
  typeof import.meta !== 'undefined' && import.meta.env
    ? import.meta.env.VITE_API_BASE_URL || ''
    : '';

const UPLOAD_DEMO_STORAGE_KEY = 'tracetex_demo_batches_v1';

export function isQrBackendConnected() {
  return Boolean(API_BASE_URL);
}

/**
 * Returns the application tracking route for a batch.
 * Only the route/identifier is encoded in the QR code so it can later
 * be swapped for a secure token-based URL from FastAPI.
 */
export function getBatchTrackingPath(batchId) {
  return `/track/${encodeURIComponent(batchId)}`;
}

export function getBatchTrackingUrl(batchId) {
  const path = getBatchTrackingPath(batchId);
  if (typeof window !== 'undefined' && window.location?.origin) {
    return `${window.location.origin}${path}`;
  }
  return path;
}

function normalizeUploadedDemoBatch(item) {
  const material =
    item.userFibreType && item.userFibreType !== 'Unknown / Not identified'
      ? item.userFibreType
      : item.material || 'Unclassified textile';

  return {
    batchId: item.id,
    batchName: item.batchName || `${material} batch`,
    material,
    weight: Number(item.weightKg) || 0,
    condition: item.condition || 'Not specified',
    contamination: 'Unknown',
    compositionVerified: false,
    verificationStatus: 'Pending Verification',
    aiClassification: `${item.material || material} (Provisional intake — Unverified)`,
    status: 'QR Generated',
    collectionDate: item.dateRegistered || '2026-12-11',
    dateCreated: item.dateRegistered || '2026-12-11',
    source: item.source || 'Local intake form',
    isDemo: true,
    trackingHistory: [
      {
        id: `evt-${item.id}-1`,
        event: 'Batch Registered',
        timestamp: item.dateRegistered || 'Recent intake',
        description: `Textile batch logged (${Number(item.weightKg || 0).toFixed(1)} kg) from ${item.source || 'intake'}.`,
        status: 'Completed',
      },
      {
        id: `evt-${item.id}-2`,
        event: 'QR Code Generated',
        timestamp: item.dateRegistered || 'Recent intake',
        description: 'Provisional QR tracking route assigned while material composition awaits verification.',
        status: 'Current',
      },
    ],
  };
}

function readLocalUploadedBatches() {
  if (typeof window === 'undefined') return [];
  try {
    const raw = window.localStorage.getItem(UPLOAD_DEMO_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.map(normalizeUploadedDemoBatch);
  } catch {
    return [];
  }
}

export function getAllDemoBatches() {
  const localAdditions = readLocalUploadedBatches();
  const existingIds = new Set(MOCK_BATCHES.map((b) => b.batchId));
  const uniqueLocal = localAdditions.filter((b) => b.batchId && !existingIds.has(b.batchId));
  return [...uniqueLocal, ...MOCK_BATCHES];
}

export function computeQrSummaryStats(batches) {
  const totalBatches = batches.length;
  const qrCodesGenerated = batches.filter((b) => Boolean(b.batchId)).length;
  const awaitingDispatch = batches.filter((b) => b.status === 'Awaiting Dispatch').length;
  const successfullyDelivered = batches.filter((b) =>
    ['Received by Recycler', 'Processing', 'Recovery Completed'].includes(b.status)
  ).length;

  return {
    totalBatches,
    qrCodesGenerated,
    awaitingDispatch,
    successfullyDelivered,
  };
}

export async function fetchQrTrackingBatches() {
  if (API_BASE_URL) {
    // TODO: Connect to FastAPI QR tracking list endpoint when backend is ready, e.g.:
    // const response = await fetch(`${API_BASE_URL}/api/v1/qr-tracking/batches`);
    // if (!response.ok) throw new Error('Failed to load QR tracking batches.');
    // return await response.json();
  }

  const batches = getAllDemoBatches();
  return {
    mode: 'demo',
    batches,
    summary: computeQrSummaryStats(batches),
    statuses: TRACKING_STATUSES,
  };
}

export async function fetchBatchTrackingDetails(batchId) {
  if (API_BASE_URL) {
    // TODO: Connect to FastAPI batch tracking detail endpoint (or token lookup), e.g.:
    // const response = await fetch(`${API_BASE_URL}/api/v1/qr-tracking/batches/${encodeURIComponent(batchId)}`);
    // if (!response.ok) throw new Error('Batch tracking record not found.');
    // return await response.json();
  }

  const normalizedId = decodeURIComponent(String(batchId || '')).trim().toLowerCase();
  const batches = getAllDemoBatches();
  const match = batches.find((b) => b.batchId.toLowerCase() === normalizedId) || null;

  return {
    mode: 'demo',
    batch: match,
  };
}
