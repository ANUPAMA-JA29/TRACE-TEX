const DEMO_STORAGE_KEY = 'tracetex_demo_batches_v1';

const API_BASE_URL =
  typeof import.meta !== 'undefined' && import.meta.env
    ? import.meta.env.VITE_API_BASE_URL || ''
    : '';

export const BASE_OVERVIEW_STATS = {
  totalWeightKg: 1284,
  registeredBatches: 48,
  awaitingVerification: 9,
  recoveryMatched: 32,
};

export const SAMPLE_BATCHES = [
  {
    id: 'TX-2026-001',
    batchName: 'Post-cutting ivory cotton offcuts',
    material: 'Cotton-like textile',
    userFibreType: 'Cotton',
    weightKg: 24.5,
    source: 'Textile unit',
    condition: 'Clean',
    dateRegistered: '08 Dec 2026',
    status: 'Provisional',
    notes: 'Uniform weave from garment cutting floor; awaits lab confirmation.',
    previewImage: '/images/journey/identification.jpg',
    isIllustrativeVisual: true,
    isDemo: true,
  },
  {
    id: 'TX-2026-002',
    batchName: 'Sorted synthetic knit bale',
    material: 'Polyester-like textile',
    userFibreType: 'Polyester',
    weightKg: 18.2,
    source: 'Collection centre',
    condition: 'Slightly contaminated',
    dateRegistered: '09 Dec 2026',
    status: 'Needs verification',
    notes: 'Minor surface dust observed near outer fold.',
    previewImage: '/images/journey/collection.jpg',
    isIllustrativeVisual: true,
    isDemo: true,
  },
  {
    id: 'TX-2026-003',
    batchName: 'Heavyweight winter trimmings',
    material: 'Wool-like textile',
    userFibreType: 'Wool',
    weightKg: 12.0,
    source: 'Sorting facility',
    condition: 'Clean',
    dateRegistered: '10 Dec 2026',
    status: 'Provisional',
    notes: 'Dense brushed finish; potential mechanical recycling pathway.',
    previewImage: '/images/journey/sorting.jpg',
    isIllustrativeVisual: true,
    isDemo: true,
  },
  {
    id: 'TX-2026-004',
    batchName: 'Mixed post-consumer batch #14',
    material: 'Mixed textile',
    userFibreType: 'Mixed / blended',
    weightKg: 31.5,
    source: 'Textile unit',
    condition: 'Mixed condition',
    dateRegistered: '10 Dec 2026',
    status: 'Review required',
    notes: 'Contains layered lining and blended seams requiring manual review.',
    previewImage: '/images/editorial/textile-intake.jpg',
    isIllustrativeVisual: true,
    isDemo: true,
  },
];

export const SAMPLE_MATERIAL_DISTRIBUTION = [
  { label: 'Cotton-like', percentage: 42, tone: 'forest' },
  { label: 'Polyester-like', percentage: 28, tone: 'moss' },
  { label: 'Wool-like', percentage: 12, tone: 'olive' },
  { label: 'Nylon-like', percentage: 10, tone: 'sage-dark' },
  { label: 'Other / unknown', percentage: 8, tone: 'cream-dark' },
];

export const SAMPLE_RECOVERY_ACTIVITY = [
  {
    step: '01',
    stage: 'Awaiting verification',
    count: '09 batches',
    detail: 'Initial visual records queued for fibre and condition review.',
  },
  {
    step: '02',
    stage: 'Matched to recovery facilities',
    count: '32 batches',
    detail: 'Assigned to compatible mechanical or chemical recovery partners.',
  },
  {
    step: '03',
    stage: 'Dispatched for processing',
    count: '18 batches',
    detail: 'In transit with chain-of-custody documentation attached.',
  },
  {
    step: '04',
    stage: 'Successfully processed',
    count: '24 batches',
    detail: 'Reclaimed into secondary yarn, felt or industrial fibre streams.',
  },
];

export const STAGE_VISUAL_GALLERY = [
  {
    step: '01',
    title: 'Material intake',
    caption: 'ORGANIC & WOVEN REMNANTS',
    image: '/images/editorial/textile-intake.jpg',
  },
  {
    step: '02',
    title: 'Visual assessment',
    caption: 'FIBRE & CONDITION LOGGING',
    image: '/images/journey/identification.jpg',
  },
  {
    step: '03',
    title: 'Weave & blend trace',
    caption: 'SURFACE STRUCTURE REVIEW',
    image: '/images/editorial/textile-weave.jpg',
  },
  {
    step: '04',
    title: 'Circular recovery',
    caption: 'RECLAIMED TEXTILE VALUE',
    image: '/images/journey/reborn.jpg',
  },
];

function formatDisplayDate(isoDate) {
  if (!isoDate) return '11 Dec 2026';
  const parsed = new Date(`${isoDate}T00:00:00`);
  if (Number.isNaN(parsed.getTime())) return isoDate;
  return parsed.toLocaleDateString('en-GB', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  });
}

function mapUserFibreToProvisionalLabel(fibreType) {
  if (!fibreType || fibreType === 'Unknown / Not identified') {
    return 'Unclassified textile';
  }
  if (fibreType === 'Mixed / blended') {
    return 'Mixed textile';
  }
  if (fibreType === 'Other') {
    return 'Other textile';
  }
  return `${fibreType}-like textile`;
}

async function createCompressedThumbnail(file) {
  if (!file || typeof document === 'undefined') return '';
  return new Promise((resolve) => {
    const objectUrl = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => {
      try {
        const maxWidth = 680;
        const scale = img.width > maxWidth ? maxWidth / img.width : 1;
        const canvas = document.createElement('canvas');
        canvas.width = Math.max(1, Math.round(img.width * scale));
        canvas.height = Math.max(1, Math.round(img.height * scale));
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          URL.revokeObjectURL(objectUrl);
          resolve('');
          return;
        }
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
        const dataUrl = canvas.toDataURL('image/jpeg', 0.76);
        URL.revokeObjectURL(objectUrl);
        resolve(dataUrl);
      } catch {
        URL.revokeObjectURL(objectUrl);
        resolve('');
      }
    };
    img.onerror = () => {
      URL.revokeObjectURL(objectUrl);
      resolve('');
    };
    img.src = objectUrl;
  });
}

function readLocalDemoAdditions() {
  try {
    const raw = window.localStorage.getItem(DEMO_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function writeLocalDemoAdditions(records) {
  try {
    window.localStorage.setItem(DEMO_STORAGE_KEY, JSON.stringify(records));
  } catch {
    // Fallback without stored thumbnail if localStorage quota is full
    try {
      const lightweight = records.map(({ previewImage, ...rest }) => rest);
      window.localStorage.setItem(DEMO_STORAGE_KEY, JSON.stringify(lightweight));
    } catch {
      // Ignore storage errors in demonstration mode
    }
  }
}

export function isBackendConnected() {
  return Boolean(API_BASE_URL);
}

export async function fetchDashboardData() {
  if (API_BASE_URL) {
    const response = await fetch(`${API_BASE_URL}/api/textiles/dashboard`);
    if (!response.ok) {
      throw new Error('Unable to load textile intelligence data from the server.');
    }
    const payload = await response.json();
    return {
      ...payload,
      mode: 'api',
    };
  }

  const additions = readLocalDemoAdditions();
  const batches = [...additions, ...SAMPLE_BATCHES];

  const addedWeight = additions.reduce(
    (sum, item) => sum + (Number(item.weightKg) || 0),
    0
  );

  const awaitingVerificationCount =
    BASE_OVERVIEW_STATS.awaitingVerification + additions.length;

  const recoveryActivity = SAMPLE_RECOVERY_ACTIVITY.map((item) =>
    item.step === '01'
      ? {
          ...item,
          count: `${String(awaitingVerificationCount).padStart(2, '0')} batches`,
        }
      : item
  );

  return {
    mode: 'demo',
    metrics: {
      totalWeightKg: Number((BASE_OVERVIEW_STATS.totalWeightKg + addedWeight).toFixed(1)),
      registeredBatches: BASE_OVERVIEW_STATS.registeredBatches + additions.length,
      awaitingVerification: awaitingVerificationCount,
      recoveryMatched: BASE_OVERVIEW_STATS.recoveryMatched,
    },
    batches,
    distribution: SAMPLE_MATERIAL_DISTRIBUTION,
    recoveryActivity,
  };
}

export async function registerTextileBatch(formValues, imageFile) {
  if (API_BASE_URL) {
    const formData = new FormData();
    formData.append('batchName', formValues.batchName.trim());
    formData.append('source', formValues.source);
    formData.append('weightKg', String(formValues.weightKg));
    formData.append('knownFibreType', formValues.knownFibreType);
    formData.append('condition', formValues.condition);
    formData.append('collectionDate', formValues.collectionDate);
    formData.append('notes', formValues.notes.trim());
    if (imageFile) {
      formData.append('image', imageFile);
    }

    const response = await fetch(`${API_BASE_URL}/api/textiles`, {
      method: 'POST',
      body: formData,
    });

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}));
      throw new Error(errorData.message || 'Failed to register textile batch.');
    }

    const data = await response.json();
    return {
      mode: 'api',
      batchId: data.batchId || data.id,
      record: data,
    };
  }

  // Local demonstration mode when no backend API URL is configured
  await new Promise((resolve) => setTimeout(resolve, 650));

  const existingAdditions = readLocalDemoAdditions();
  const nextNumber = SAMPLE_BATCHES.length + existingAdditions.length + 1;
  const paddedNumber = String(nextNumber).padStart(3, '0');
  const batchId = `TX-2026-${paddedNumber}`;

  const needsVerification =
    formValues.knownFibreType === 'Unknown / Not identified' ||
    formValues.condition === 'Heavily contaminated' ||
    formValues.condition === 'Mixed condition';

  const previewImage = await createCompressedThumbnail(imageFile);

  const newRecord = {
    id: batchId,
    batchName: formValues.batchName.trim(),
    material: mapUserFibreToProvisionalLabel(formValues.knownFibreType),
    userFibreType: formValues.knownFibreType,
    weightKg: Number(formValues.weightKg),
    source: formValues.source,
    condition: formValues.condition,
    dateRegistered: formatDisplayDate(formValues.collectionDate),
    status: needsVerification ? 'Needs verification' : 'Provisional',
    notes: formValues.notes.trim(),
    imageName: imageFile ? imageFile.name : '',
    previewImage,
    isIllustrativeVisual: false,
    isDemo: true,
  };

  writeLocalDemoAdditions([newRecord, ...existingAdditions]);

  return {
    mode: 'demo',
    batchId,
    record: newRecord,
  };
}
