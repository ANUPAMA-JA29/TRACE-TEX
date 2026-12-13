// Sample demonstration recycling facility data for TRACE-TEX Recovery Recommendation.
// IMPORTANT: All facilities listed here are illustrative mock/demo records only
// and do not represent actual verified recycling businesses.

export const RECOVERY_METHODS = [
  'Mechanical Recycling',
  'Chemical Recycling',
  'Fibre-to-Fibre Recycling',
  'Reuse and Repurposing',
  'Downcycling',
];

export const RECOVERY_METHOD_DETAILS = {
  'Mechanical Recycling': {
    summary:
      'Shredding, carding, and re-spinning sorted clean textile waste into secondary yarn, felt, or non-woven material without chemical dissolution.',
    suitabilityNote:
      'Suitable for single-fibre natural or clean synthetic batches where fibre length and low contamination support mechanical opening.',
  },
  'Chemical Recycling': {
    summary:
      'Depolymerisation or solvent-based recovery that breaks synthetic polymers back into monomers or purified polymer feedstock.',
    suitabilityNote:
      'Suitable for verified synthetic polymers (such as polyester) meeting purity, weight, and low-contamination thresholds.',
  },
  'Fibre-to-Fibre Recycling': {
    summary:
      'Closed-loop textile processing that transforms post-industrial or sorted textile waste back into virgin-grade spinnable fibres.',
    suitabilityNote:
      'Recommended for verified mono-material batches meeting strict quality, weight, and contamination requirements.',
  },
  'Reuse and Repurposing': {
    summary:
      'Direct sorting, repair, or remanufacturing of intact garments and clean fabric remnants into wearable or functional textile products.',
    suitabilityNote:
      'Ideal for clean, undamaged textile batches where material structure remains intact.',
  },
  Downcycling: {
    summary:
      'Conversion of mixed or lower-grade textile waste into industrial wiping cloths, insulation padding, or acoustic felt.',
    suitabilityNote:
      'Used when fibre recovery or closed-loop recycling is not practical for mixed blends or fair-condition textiles.',
  },
};

export const MOCK_RECYCLERS = [
  {
    id: 1,
    name: 'Cotton Recovery Centre (Demo)',
    location: 'Demo Location A — Textile Eco Park',
    materials: ['Cotton'],
    minWeight: 10,
    maxWeight: 100,
    capacity: 200,
    method: 'Mechanical Recycling',
    acceptedConditions: ['Good', 'Fair', 'Clean'],
    maxContaminationLevel: 'Low',
    contact: 'demo-cotton-centre@tracetex.example | +00 0100 200 001',
    active: true,
    isDemo: true,
  },
  {
    id: 2,
    name: 'Polymer Recovery Centre (Demo)',
    location: 'Demo Location B — Synthetic Processing Zone',
    materials: ['Polyester'],
    minWeight: 20,
    maxWeight: 150,
    capacity: 300,
    method: 'Chemical Recycling',
    acceptedConditions: ['Good', 'Clean'],
    maxContaminationLevel: 'Low',
    contact: 'demo-polymer-centre@tracetex.example | +00 0100 200 002',
    active: true,
    isDemo: true,
  },
  {
    id: 3,
    name: 'Polyamide Circular Facility (Demo)',
    location: 'Demo Location C — Industrial Recovery Hub',
    materials: ['Nylon', 'Polyester'],
    minWeight: 10,
    maxWeight: 80,
    capacity: 140,
    method: 'Fibre-to-Fibre Recycling',
    acceptedConditions: ['Good', 'Fair', 'Clean'],
    maxContaminationLevel: 'Low',
    contact: 'demo-polyamide@tracetex.example | +00 0100 200 003',
    active: true,
    isDemo: true,
  },
  {
    id: 4,
    name: 'Natural Fibre Reclaim Mill (Demo)',
    location: 'Demo Location D — Regional Mill Cluster',
    materials: ['Cotton', 'Wool'],
    minWeight: 15,
    maxWeight: 250,
    capacity: 450,
    method: 'Mechanical Recycling',
    acceptedConditions: ['Good', 'Fair', 'Clean'],
    maxContaminationLevel: 'Low',
    contact: 'demo-natural-mill@tracetex.example | +00 0100 200 004',
    active: true,
    isDemo: true,
  },
  {
    id: 5,
    name: 'Garment Reuse & Repurposing Studio (Demo)',
    location: 'Demo Location E — Circular Craft Collective',
    materials: ['Wool', 'Cotton'],
    minWeight: 5,
    maxWeight: 40,
    capacity: null, // Intentionally omitted to reflect optional capacity field
    method: 'Reuse and Repurposing',
    acceptedConditions: ['Good', 'Clean'],
    maxContaminationLevel: 'None',
    contact: 'demo-reuse-studio@tracetex.example | +00 0100 200 005',
    active: true,
    isDemo: true,
  },
  {
    id: 6,
    name: 'Industrial Felt Downcycling Plant (Demo)',
    location: 'Demo Location F — Logistics Corridor',
    materials: ['Cotton-Polyester Blend', 'Polyester'],
    minWeight: 25,
    maxWeight: 200,
    capacity: 350,
    method: 'Downcycling',
    acceptedConditions: ['Good', 'Fair'],
    maxContaminationLevel: 'Moderate',
    contact: 'demo-downcycle@tracetex.example | +00 0100 200 006',
    active: false,
    isDemo: true,
  },
];
