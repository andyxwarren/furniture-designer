import type { MeasurementSystem } from '@/types/shapes';

export const PIXELS_PER_METER = 40;
export const SNAP_THRESHOLD = 15;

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
