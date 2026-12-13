import {
  MOCK_RECYCLERS,
  RECOVERY_METHOD_DETAILS,
  RECOVERY_METHODS,
} from '../data/mockRecyclers';
import { getAllDemoBatches } from './qrService';

const API_BASE_URL =
  typeof import.meta !== 'undefined' && import.meta.env
    ? import.meta.env.VITE_API_BASE_URL || ''
    : '';

const DEMO_RECYCLERS_STORAGE_KEY = 'tracetex_demo_recyclers_v1';

const CONTAMINATION_RANK = {
  None: 0,
  Low: 1,
  Moderate: 2,
  High: 3,
};

export function isRecoveryBackendConnected() {
  return Boolean(API_BASE_URL);
}

function parseContaminationRank(contaminationText) {
  if (!contaminationText) return null;
  const normalized = String(contaminationText).trim().toLowerCase();
  if (!normalized || normalized === 'unknown' || normalized === 'not recorded') {
    return null;
  }
  if (normalized.startsWith('none')) return CONTAMINATION_RANK.None;
  if (normalized.startsWith('low') || normalized.startsWith('slight')) {
    return CONTAMINATION_RANK.Low;
  }
  if (normalized.startsWith('moderate')) return CONTAMINATION_RANK.Moderate;
  if (normalized.startsWith('high') || normalized.startsWith('heav')) {
    return CONTAMINATION_RANK.High;
  }
  return null;
}

function readAddedDemoRecyclers() {
  if (typeof window === 'undefined') return [];
  try {
    const raw = window.localStorage.getItem(DEMO_RECYCLERS_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function writeAddedDemoRecyclers(recyclers) {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(DEMO_RECYCLERS_STORAGE_KEY, JSON.stringify(recyclers));
  } catch {
    // Ignore storage errors in demonstration mode
  }
}

export function getAllDemoRecyclers() {
  const added = readAddedDemoRecyclers();
  return [...added, ...MOCK_RECYCLERS];
}

function evaluateRecyclerForBatch(batch, recycler) {
  const failureReasons = [];
  const matchReasons = [];

  if (!recycler.active) {
    return {
      eligible: false,
      matchReasons: [],
      failureReasons: ['Facility is currently marked Inactive.'],
    };
  }

  // 1. Material acceptance check
  const batchMaterial = String(batch.material || '').trim().toLowerCase();
  const acceptsMaterial = (recycler.materials || []).some(
    (mat) => String(mat).trim().toLowerCase() === batchMaterial
  );
  if (!acceptsMaterial) {
    failureReasons.push(
      `Does not accept ${batch.material} (accepts ${(recycler.materials || []).join(', ')}).`
    );
  } else {
    matchReasons.push(`Accepts verified ${batch.material} textile streams.`);
  }

  // 2. Weight range check
  const weight = Number(batch.weight);
  const minW = Number(recycler.minWeight);
  const maxW = Number(recycler.maxWeight);
  if (Number.isNaN(weight) || weight < minW || weight > maxW) {
    failureReasons.push(
      `Batch weight (${weight} kg) is outside the accepted range (${minW}–${maxW} kg).`
    );
  } else {
    matchReasons.push(
      `Batch weight (${weight} kg) falls within the accepted ${minW}–${maxW} kg range.`
    );
  }

  // 3. Condition requirement check (when configured on recycler and batch)
  if (
    Array.isArray(recycler.acceptedConditions) &&
    recycler.acceptedConditions.length > 0 &&
    batch.condition
  ) {
    const batchCond = String(batch.condition).trim().toLowerCase();
    const condAccepted = recycler.acceptedConditions.some(
      (c) => String(c).trim().toLowerCase() === batchCond
    );
    if (!condAccepted) {
      failureReasons.push(
        `Batch condition (${batch.condition}) does not meet accepted conditions (${recycler.acceptedConditions.join(', ')}).`
      );
    } else {
      matchReasons.push(
        `Batch condition (${batch.condition}) satisfies facility intake requirements.`
      );
    }
  }

  // 4. Contamination check (never assume unknown contamination is zero)
  if (recycler.maxContaminationLevel) {
    const maxRank = CONTAMINATION_RANK[recycler.maxContaminationLevel];
    const batchRank = parseContaminationRank(batch.contamination);

    if (batchRank === null) {
      failureReasons.push(
        `Contamination level is unknown; facility requires verified contamination at or below "${recycler.maxContaminationLevel}".`
      );
    } else if (typeof maxRank === 'number' && batchRank > maxRank) {
      failureReasons.push(
        `Batch contamination (${batch.contamination}) exceeds facility limit (${recycler.maxContaminationLevel}).`
      );
    } else {
      matchReasons.push(
        `Recorded contamination (${batch.contamination}) is within the facility's "${recycler.maxContaminationLevel}" threshold.`
      );
    }
  }

  // 5. Available capacity check (only when capacity is provided; never invent missing capacity)
  if (recycler.capacity !== null && recycler.capacity !== undefined && recycler.capacity !== '') {
    const capacityKg = Number(recycler.capacity);
    if (Number.isNaN(capacityKg) || capacityKg < weight) {
      failureReasons.push(
        `Available capacity (${recycler.capacity} kg) is below batch weight (${weight} kg).`
      );
    } else {
      matchReasons.push(
        `Available facility capacity (${capacityKg} kg) is sufficient for this ${weight} kg batch.`
      );
    }
  }

  return {
    eligible: failureReasons.length === 0,
    matchReasons,
    failureReasons,
  };
}

/**
 * Pure rule-based recommendation evaluator for the frontend prototype.
 * Kept separate from UI components so it can be replaced by FastAPI calls later.
 */
export function evaluateBatchRecommendation(batch, recyclers = getAllDemoRecyclers()) {
  if (!batch) return null;

  // Principle 1: Composition must be verified before recommending a confirmed match.
  if (!batch.compositionVerified) {
    return {
      batch,
      status: 'Pending Verification',
      suggestedMethod: null,
      methodInfo: null,
      recommendedRecycler: null,
      eligibleRecyclers: [],
      reasons: [],
      diagnostics: [],
      statusExplanation:
        'Textile composition has not been verified yet. Visual or AI predictions are provisional only and cannot be used to confirm a recycling facility match.',
    };
  }

  const eligibleMatches = [];
  const diagnostics = [];

  for (const recycler of recyclers) {
    const evaluation = evaluateRecyclerForBatch(batch, recycler);
    if (evaluation.eligible) {
      eligibleMatches.push({
        recycler,
        reasons: evaluation.matchReasons,
      });
    } else if (recycler.active) {
      diagnostics.push({
        recyclerName: recycler.name,
        failureReasons: evaluation.failureReasons,
      });
    }
  }

  // Sort eligible matches: prefer facilities with reported capacity >= weight, then higher capacity
  eligibleMatches.sort((a, b) => {
    const capA = a.recycler.capacity ?? -1;
    const capB = b.recycler.capacity ?? -1;
    return capB - capA;
  });

  if (eligibleMatches.length === 0) {
    return {
      batch,
      status: 'No Eligible Recycler',
      suggestedMethod: null,
      methodInfo: null,
      recommendedRecycler: null,
      eligibleRecyclers: [],
      reasons: [],
      diagnostics,
      statusExplanation:
        'No active demonstration facility satisfies all material, weight, condition, contamination, and capacity criteria for this verified batch.',
    };
  }

  const primary = eligibleMatches[0];
  const suggestedMethod = primary.recycler.method;
  const methodInfo = RECOVERY_METHOD_DETAILS[suggestedMethod] || {
    summary: 'Configured recovery pathway for verified textile batches.',
    suitabilityNote: 'Matched based on facility acceptance criteria.',
  };

  return {
    batch,
    status: 'Eligible Match',
    suggestedMethod,
    methodInfo,
    recommendedRecycler: primary.recycler,
    eligibleRecyclers: eligibleMatches,
    reasons: primary.reasons,
    diagnostics,
    statusExplanation:
      'Verified batch attributes satisfy the facility acceptance rules below.',
  };
}

export function computeRecoverySummary(evaluations) {
  return {
    totalEvaluated: evaluations.length,
    eligibleMatches: evaluations.filter((e) => e.status === 'Eligible Match').length,
    pendingVerification: evaluations.filter((e) => e.status === 'Pending Verification').length,
    noEligibleRecycler: evaluations.filter((e) => e.status === 'No Eligible Recycler').length,
  };
}

export async function fetchRecoveryRecommendations() {
  if (API_BASE_URL) {
    // TODO: Connect to FastAPI recovery recommendations endpoint when backend is ready, e.g.:
    // const response = await fetch(`${API_BASE_URL}/api/v1/recommendations`);
    // if (!response.ok) throw new Error('Failed to load recovery recommendations.');
    // return await response.json();
  }

  const batches = getAllDemoBatches();
  const recyclers = getAllDemoRecyclers();
  const evaluations = batches.map((batch) => evaluateBatchRecommendation(batch, recyclers));

  return {
    mode: 'demo',
    evaluations,
    summary: computeRecoverySummary(evaluations),
    methods: RECOVERY_METHODS,
  };
}

export async function fetchRecommendationDetails(batchId) {
  if (API_BASE_URL) {
    // TODO: Connect to FastAPI recommendation detail endpoint when backend is ready, e.g.:
    // const response = await fetch(`${API_BASE_URL}/api/v1/recommendations/${encodeURIComponent(batchId)}`);
    // if (!response.ok) throw new Error('Recommendation record not found.');
    // return await response.json();
  }

  const normalizedId = decodeURIComponent(String(batchId || '')).trim().toLowerCase();
  const batches = getAllDemoBatches();
  const batch = batches.find((b) => b.batchId.toLowerCase() === normalizedId) || null;
  if (!batch) {
    return { mode: 'demo', evaluation: null };
  }

  const recyclers = getAllDemoRecyclers();
  return {
    mode: 'demo',
    evaluation: evaluateBatchRecommendation(batch, recyclers),
  };
}

export async function fetchRecyclers() {
  if (API_BASE_URL) {
    // TODO: Connect to FastAPI recyclers directory endpoint when backend is ready, e.g.:
    // const response = await fetch(`${API_BASE_URL}/api/v1/recyclers`);
    // if (!response.ok) throw new Error('Failed to load recycler directory.');
    // return await response.json();
  }

  const recyclers = getAllDemoRecyclers();
  return {
    mode: 'demo',
    recyclers,
    methods: RECOVERY_METHODS,
  };
}

export async function addDemoRecycler(input) {
  if (API_BASE_URL) {
    // TODO: Connect to FastAPI create recycler endpoint when backend is ready, e.g.:
    // const response = await fetch(`${API_BASE_URL}/api/v1/recyclers`, {
    //   method: 'POST',
    //   headers: { 'Content-Type': 'application/json' },
    //   body: JSON.stringify(input),
    // });
    // if (!response.ok) throw new Error('Failed to add recycler.');
    // return await response.json();
  }

  const existingAdded = readAddedDemoRecyclers();
  const nextId =
    Math.max(
      0,
      ...MOCK_RECYCLERS.map((r) => Number(r.id) || 0),
      ...existingAdded.map((r) => Number(r.id) || 0)
    ) + 1;

  const newRecycler = {
    id: nextId,
    name: input.name.trim(),
    location: input.location.trim(),
    materials: input.materials,
    minWeight: Number(input.minWeight),
    maxWeight: Number(input.maxWeight),
    capacity:
      input.capacity === '' || input.capacity === null || input.capacity === undefined
        ? null
        : Number(input.capacity),
    method: input.method,
    acceptedConditions: ['Good', 'Fair', 'Clean'],
    maxContaminationLevel: input.maxContaminationLevel || 'Low',
    contact: input.contact?.trim() || 'Demo contact not provided',
    active: Boolean(input.active),
    isDemo: true,
  };

  writeAddedDemoRecyclers([newRecycler, ...existingAdded]);

  return {
    mode: 'demo',
    recycler: newRecycler,
  };
}
