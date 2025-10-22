export type ShapeType = 'rectangle' | 'circle' | 'lshape' | 'room';

export type Tool = 'select' | 'rectangle' | 'circle' | 'lshape' | 'room' | 'measure';

export type MeasurementSystem = 'meters' | 'centimeters' | 'millimeters' | 'feet' | 'inches';

export interface BaseShape {
  id: string;
  type: ShapeType;
  x: number;
  y: number;
  color: string;
  height3D: number;
  rotation?: number;
  visible?: boolean;
  locked?: boolean;
  name?: string;
}

export interface RectangleShape extends BaseShape {
  type: 'rectangle' | 'room';
  width: number;
  height: number;
}

export interface CircleShape extends BaseShape {
  type: 'circle';
  radius: number;
}

export interface LShape extends BaseShape {
  type: 'lshape';
  width: number;
  height: number;
  cutWidth: number;
  cutHeight: number;
}

export type Shape = RectangleShape | CircleShape | LShape;

export interface Layer {
  id: string;
  name: string;
  shapeIds: string[];
  visible: boolean;
  locked: boolean;
}

export interface ViewSettings {
  snapToGrid: boolean;
  snapToEdges: boolean;
  showMeasurements: boolean;
  showFill: boolean;
  showGrid: boolean;
  gridSize: number;
  measurementSystem: MeasurementSystem;
  zoom: number;
  panX: number;
  panY: number;
}

export interface View3DSettings {
  enabled: boolean;
  mode: 'perspective' | 'top' | 'side' | 'front';
  showShadows: boolean;
  showAxes: boolean;
}

export interface Project {
  id: string;
  name: string;
  createdAt: number;
  updatedAt: number;
  shapes: Shape[];
  layers: Layer[];
  viewSettings: ViewSettings;
  view3DSettings: View3DSettings;
}
