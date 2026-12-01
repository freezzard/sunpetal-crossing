// Soil: beds hold moisture between days, watering fills them, and a dry bed
// stalls growth. One bed = one plot of the garden grid.
import { WATER_MAX } from './config.js';

export function emptyBed() {
  const bed = { crop: '', growth: 0, water: 0, cloche: false, frozen: false };
  return bed;
}

export function emptyBeds(count) {
  const beds = [];
  for (let index = 0; index < count; index += 1) { beds.push(emptyBed()); }
  return beds;
}

// Water a bed: fills moisture to full and thaws a frozen crop.
export function waterBed(bed) {
  const before = bed.water;
  bed.water = WATER_MAX;
  bed.frozen = false;
  const report = { before, after: bed.water, thawed: before !== bed.water };
  return report;
}

// Overnight step: a watered, unfrozen crop grows one day; moisture drops by
// one; a frozen crop does not grow and stays frozen until watered.
export function overnightBed(bed) {
  const grew = bed.crop !== '' && bed.water > 0 && bed.frozen === false;
  if (grew) { bed.growth += 1; }
  if (bed.water > 0) { bed.water -= 1; }
  const report = { grew, water: bed.water };
  return report;
}

// Moisture word the HUD and the plot tint use.
export function moistureWord(bed) {
  if (bed.water >= 2) {
    const wet = 'Wet';
    return wet;
  }
  if (bed.water === 1) {
    const damp = 'Damp';
    return damp;
  }
  const dry = 'Dry';
  return dry;
}

// Soil colour for a plot: dark wet loam, mid damp earth, pale dry soil.
export function soilColor(bed) {
  if (bed.water >= 2) {
    const wet = '#5a3d24';
    return wet;
  }
  if (bed.water === 1) {
    const damp = '#7a5230';
    return damp;
  }
  const dry = '#a97c50';
  return dry;
}

export function plantedCount(beds) {
  let count = 0;
  for (let index = 0; index < beds.length; index += 1) {
    if (beds[index].crop !== '') { count += 1; }
  }
  const total = count;
  return total;
}

export function ripeCount(beds) {
  let count = 0;
  for (let index = 0; index < beds.length; index += 1) {
    if (beds[index].crop !== '' && beds[index].growth >= 3) { count += 1; }
  }
  const total = count;
  return total;
}
