import type { MeasurementSystem } from '@/types/shapes';

export const PIXELS_PER_METER = 40;
export const SNAP_THRESHOLD = 15;

// Get appropriate step size for input fields based on measurement system
export function getStepSize(system: MeasurementSystem): number {
  switch (system) {
    case 'meters':
      return 0.01; // 1cm increments
    case 'centimeters':
      return 1; // 1cm increments
    case 'millimeters':
      return 10; // 10mm increments (easier to work with)
    case 'feet':
      return 0.1; // ~3cm increments
    case 'inches':
      return 1; // 1 inch increments
    default:
      return 0.01;
  }
}

// Get reasonable minimum dimension in display units for each system
export function getMinDimension(system: MeasurementSystem): number {
  switch (system) {
    case 'meters':
      return 0.05; // 5cm minimum (was 50cm before)
    case 'centimeters':
      return 5; // 5cm minimum
    case 'millimeters':
      return 50; // 50mm minimum (was 500mm before)
    case 'feet':
      return 0.16; // ~5cm minimum
    case 'inches':
      return 2; // 2 inches (~5cm) minimum
    default:
      return 0.05;
  }
}

// Convert minimum dimension from display units to pixels
export function getMinDimensionPixels(system: MeasurementSystem): number {
  const minInDisplayUnit = getMinDimension(system);
  return convertFromDisplayUnit(minInDisplayUnit, system);
}

// Get display-friendly labels for minimums
export function getMinDimensionLabel(system: MeasurementSystem): string {
  const min = getMinDimension(system);
  const unit = getUnitLabel(system);
  return `${min}${unit}`;
}

export function convertToDisplayUnit(pixels: number, system: MeasurementSystem): string {
  const meters = pixels / PIXELS_PER_METER;

  switch (system) {
    case 'meters':
      return meters.toFixed(2);
    case 'centimeters':
      return (meters * 100).toFixed(1);
    case 'millimeters':
      return (meters * 1000).toFixed(0);
    case 'feet':
      return (meters * 3.28084).toFixed(2);
    case 'inches':
      return (meters * 39.3701).toFixed(1);
    default:
      return meters.toFixed(2);
  }
}

export function convertFromDisplayUnit(value: number, system: MeasurementSystem): number {
  let meters: number;

  switch (system) {
    case 'meters':
      meters = value;
      break;
    case 'centimeters':
      meters = value / 100;
      break;
    case 'millimeters':
      meters = value / 1000;
      break;
    case 'feet':
      meters = value / 3.28084;
      break;
    case 'inches':
      meters = value / 39.3701;
      break;
    default:
      meters = value;
  }

  return meters * PIXELS_PER_METER;
}

export function getUnitLabel(system: MeasurementSystem): string {
  switch (system) {
    case 'meters':
      return 'm';
    case 'centimeters':
      return 'cm';
    case 'millimeters':
      return 'mm';
    case 'feet':
      return 'ft';
    case 'inches':
      return 'in';
    default:
      return 'm';
  }
}

export function snapToGrid(value: number, gridSize: number, enabled: boolean): number {
  if (!enabled) return value;
  return Math.round(value / gridSize) * gridSize;
}
