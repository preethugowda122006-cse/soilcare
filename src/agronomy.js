'use strict';

/**
 * Agronomy calculation engine for interpreting soil test parameters
 * and computing crop-specific fertilizer & soil amendment recommendations.
 */

const PARAMETER_STANDARDS = {
  ph: {
    label: 'Soil pH',
    unit: 'pH',
    min: 4.0,
    max: 9.5,
    optimalMin: 6.5,
    optimalMax: 7.5,
    description: 'Controls nutrient availability and microbial activity.'
  },
  ec: {
    label: 'Electrical Conductivity (EC)',
    unit: 'dS/m',
    min: 0,
    max: 4.0,
    optimalMin: 0.1,
    optimalMax: 1.0,
    description: 'Measures soluble salts (salinity) in the root zone.'
  },
  oc: {
    label: 'Organic Carbon (OC)',
    unit: '%',
    min: 0,
    max: 1.5,
    optimalMin: 0.5,
    optimalMax: 0.75,
    description: 'Indicates soil organic matter, water retention, and tilth.'
  },
  nitrogen: {
    label: 'Available Nitrogen (N)',
    unit: 'kg/ha',
    min: 50,
    max: 700,
    optimalMin: 280,
    optimalMax: 560,
    description: 'Drives leafy growth, chlorophyll production, and yield potential.'
  },
  phosphorus: {
    label: 'Available Phosphorus (P)',
    unit: 'kg/ha',
    min: 2,
    max: 60,
    optimalMin: 12,
    optimalMax: 25,
    description: 'Essential for root development, flowering, and energy transfer.'
  },
  potassium: {
    label: 'Available Potassium (K)',
    unit: 'kg/ha',
    min: 30,
    max: 450,
    optimalMin: 120,
    optimalMax: 280,
    description: 'Strengthens plant immunity, drought tolerance, and grain quality.'
  },
  zinc: {
    label: 'Zinc (Zn)',
    unit: 'ppm',
    min: 0,
    max: 3.0,
    optimalMin: 0.6,
    optimalMax: 1.8,
    description: 'Key micronutrient for enzyme activation and early vigor.'
  },
  boron: {
    label: 'Boron (B)',
    unit: 'ppm',
    min: 0,
    max: 2.0,
    optimalMin: 0.5,
    optimalMax: 1.2,
    description: 'Supports pollination, fruit set, and cell wall integrity.'
  },
  sulphur: {
    label: 'Sulphur (S)',
    unit: 'ppm',
    min: 0,
    max: 30,
    optimalMin: 10,
    optimalMax: 25,
    description: 'Vital for protein synthesis and oil content in oilseeds.'
  }
};

// Base recommended NPK (kg/ha) for optimal soil; adjusted dynamically by soil test status.
const CROP_PROFILES = {
  rice: { name: 'Rice (Paddy)', n: 120, p: 60, k: 40, idealPh: [5.5, 7.0], compostTonsPerHa: 10 },
  wheat: { name: 'Wheat', n: 120, p: 60, k: 40, idealPh: [6.0, 7.5], compostTonsPerHa: 10 },
  maize: { name: 'Maize (Corn)', n: 150, p: 75, k: 40, idealPh: [5.8, 7.2], compostTonsPerHa: 12 },
  ragi: { name: 'Finger Millet (Ragi)', n: 60, p: 30, k: 30, idealPh: [5.5, 7.5], compostTonsPerHa: 7.5 },
  tomato: { name: 'Tomato', n: 150, p: 90, k: 100, idealPh: [6.0, 7.0], compostTonsPerHa: 15 },
  cotton: { name: 'Cotton', n: 100, p: 50, k: 50, idealPh: [6.0, 8.0], compostTonsPerHa: 10 },
  sugarcane: { name: 'Sugarcane', n: 250, p: 100, k: 125, idealPh: [6.0, 7.8], compostTonsPerHa: 20 },
  groundnut: { name: 'Groundnut', n: 25, p: 50, k: 40, idealPh: [6.0, 7.0], compostTonsPerHa: 8 },
  potato: { name: 'Potato', n: 150, p: 80, k: 120, idealPh: [5.5, 6.8], compostTonsPerHa: 15 },
  banana: { name: 'Banana', n: 200, p: 60, k: 250, idealPh: [6.0, 7.5], compostTonsPerHa: 20 }
};

function classifyParameter(key, rawValue) {
  const std = PARAMETER_STANDARDS[key];
  const value = Number(rawValue);
  if (!std || Number.isNaN(value)) {
    return null;
  }

  let status = 'Optimal';
  let badge = 'optimal';
  if (key === 'ph') {
    if (value < 5.5) {
      status = 'Strongly Acidic';
      badge = 'low';
    } else if (value < std.optimalMin) {
      status = 'Slightly Acidic';
      badge = 'moderate';
    } else if (value > 8.3) {
      status = 'Strongly Alkaline';
      badge = 'high';
    } else if (value > std.optimalMax) {
      status = 'Slightly Alkaline';
      badge = 'moderate';
    }
  } else if (key === 'ec') {
    if (value > 2.0) {
      status = 'High Salinity';
      badge = 'high';
    } else if (value > std.optimalMax) {
      status = 'Moderate Salinity';
      badge = 'moderate';
    } else {
      status = 'Normal';
      badge = 'optimal';
    }
  } else {
    if (value < std.optimalMin) {
      status = 'Low';
      badge = 'low';
    } else if (value > std.optimalMax) {
      status = 'High';
      badge = 'high';
    }
  }

  const clamped = Math.max(std.min, Math.min(std.max, value));
  const percent = Math.round(((clamped - std.min) / (std.max - std.min)) * 100);

  return {
    key,
    label: std.label,
    unit: std.unit,
    value: Number(value.toFixed(2)),
    optimalMin: std.optimalMin,
    optimalMax: std.optimalMax,
    status,
    badge,
    percent,
    description: std.description
  };
}

function computeSoilHealthScore(metrics) {
  const keys = ['ph', 'ec', 'oc', 'nitrogen', 'phosphorus', 'potassium'];
  let total = 0;
  let count = 0;

  for (const key of keys) {
    const item = classifyParameter(key, metrics[key]);
    if (!item) continue;
    count++;
    if (item.badge === 'optimal') {
      total += 100;
    } else if (item.badge === 'moderate') {
      total += 72;
    } else {
      total += 42;
    }
  }

  return count === 0 ? 0 : Math.round(total / count);
}

function getAdjustmentFactor(badge) {
  if (badge === 'low') return 1.25;
  if (badge === 'high') return 0.7;
  return 1.0;
}

function analyzeSoilAndRecommend(input) {
  const cropKey = CROP_PROFILES[input.crop] ? input.crop : 'rice';
  const crop = CROP_PROFILES[cropKey];
  const area = Math.max(0.1, Number(input.area) || 1);
  const areaUnit = input.areaUnit === 'hectare' ? 'hectare' : 'acre';
  const areaInHa = areaUnit === 'hectare' ? area : area * 0.404686;

  const parameters = [];
  for (const key of Object.keys(PARAMETER_STANDARDS)) {
    if (input[key] !== undefined && input[key] !== null && input[key] !== '') {
      const classified = classifyParameter(key, input[key]);
      if (classified) parameters.push(classified);
    }
  }

  const byKey = Object.fromEntries(parameters.map((p) => [p.key, p]));
  const healthScore = computeSoilHealthScore(input);

  // Adjust NPK requirement based on test status
  const reqN = crop.n * getAdjustmentFactor(byKey.nitrogen?.badge);
  const reqP = crop.p * getAdjustmentFactor(byKey.phosphorus?.badge);
  const reqK = crop.k * getAdjustmentFactor(byKey.potassium?.badge);

  // Convert P2O5 (reqP) -> DAP (46% P2O5, 18% N)
  const dapKgHa = reqP / 0.46;
  const nitrogenFromDap = dapKgHa * 0.18;
  const remainingN = Math.max(0, reqN - nitrogenFromDap);
  const ureaKgHa = remainingN / 0.46;
  const mopKgHa = reqK / 0.60;

  // Organic carbon bonus compost
  const ocBoost = byKey.oc?.badge === 'low' ? 1.3 : 1.0;
  const compostTons = Number((crop.compostTonsPerHa * ocBoost * areaInHa).toFixed(1));

  const amendments = [];
  const phVal = Number(input.ph);
  if (!Number.isNaN(phVal)) {
    if (phVal < 5.8) {
      const limeKg = Math.round(((6.2 - phVal) * 1200) * areaInHa);
      amendments.push({
        type: 'Agricultural Lime (CaCO3)',
        amount: `${limeKg} kg`,
        reason: `Soil pH (${phVal}) is acidic for ${crop.name}. Apply lime 2–3 weeks before sowing to raise pH.`
      });
    } else if (phVal > 8.2) {
      const gypsumKg = Math.round(((phVal - 7.8) * 1500) * areaInHa);
      amendments.push({
        type: 'Agricultural Gypsum (CaSO4)',
        amount: `${gypsumKg} kg`,
        reason: `Soil pH (${phVal}) is alkaline. Incorporate gypsum and flush with good quality water.`
      });
    }
  }

  if (byKey.ec && byKey.ec.value > 1.5) {
    amendments.push({
      type: 'Drainage & Salt Leaching',
      amount: 'Pre-sowing flush',
      reason: `Elevated salinity (EC ${byKey.ec.value} dS/m). Use salt-tolerant varieties and avoid chloride-heavy fertilizers.`
    });
  }

  if (byKey.zinc && byKey.zinc.badge === 'low') {
    amendments.push({
      type: 'Zinc Sulphate (ZnSO4)',
      amount: `${Math.round(25 * areaInHa)} kg`,
      reason: `Low Zinc (${byKey.zinc.value} ppm). Mix with compost for uniform basal application.`
    });
  }

  if (byKey.boron && byKey.boron.badge === 'low') {
    amendments.push({
      type: 'Borax / Solubor',
      amount: `${Number((10 * areaInHa).toFixed(1))} kg`,
      reason: `Low Boron (${byKey.boron.value} ppm). Apply as soil basal dose or 0.2% foliar spray before flowering.`
    });
  }

  if (byKey.sulphur && byKey.sulphur.badge === 'low') {
    amendments.push({
      type: 'Bentonite Sulphur',
      amount: `${Math.round(20 * areaInHa)} kg`,
      reason: `Low Sulphur (${byKey.sulphur.value} ppm). Boosts protein and oil formation.`
    });
  }

  const tips = [
    `Apply full Phosphorus (DAP) and Potash (MOP) as basal dose at sowing; split Urea into 2–3 top-dressings.`,
    `Incorporate ${compostTons} tonnes of well-rotted FYM/compost across your ${area} ${areaUnit}(s) to build microbial life.`
  ];
  if (byKey.oc?.badge === 'low') {
    tips.push('Organic Carbon is low: adopt green manuring (Dhaincha/Sunhemp) or crop residue mulching.');
  }

  return {
    cropKey,
    cropName: crop.name,
    area,
    areaUnit,
    healthScore,
    healthGrade: healthScore >= 80 ? 'Healthy' : healthScore >= 60 ? 'Moderate' : 'Needs Attention',
    parameters,
    fertilizers: {
      ureaKg: Math.round(ureaKgHa * areaInHa),
      dapKg: Math.round(dapKgHa * areaInHa),
      mopKg: Math.round(mopKgHa * areaInHa),
      compostTons
    },
    amendments,
    tips
  };
}

module.exports = {
  PARAMETER_STANDARDS,
  CROP_PROFILES,
  classifyParameter,
  computeSoilHealthScore,
  analyzeSoilAndRecommend
};
