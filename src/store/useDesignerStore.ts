import { create } from 'zustand';
import { devtools, persist } from 'zustand/middleware';
import { immer } from 'zustand/middleware/immer';
import type { Shape, Tool, Layer, ViewSettings, View3DSettings } from '@/types/shapes';

interface HistoryState {
  shapes: Shape[];
  layers: Layer[];
}

interface DesignerState {
  // Shapes and layers
  shapes: Shape[];
  layers: Layer[];
  selectedShapeIds: string[];

  // Tools and mode
  currentTool: Tool;

  // View settings
  viewSettings: ViewSettings;
  view3DSettings: View3DSettings;

  // History for undo/redo
  history: HistoryState[];
  historyIndex: number;

  // Clipboard
  clipboard: Shape[];

  // Actions
  addShape: (shape: Shape) => void;
  updateShape: (id: string, updates: Partial<Shape>) => void;
  deleteShape: (id: string) => void;
  deleteSelectedShapes: () => void;

  selectShape: (id: string, multiSelect?: boolean) => void;
  deselectAll: () => void;

  setTool: (tool: Tool) => void;

  updateViewSettings: (settings: Partial<ViewSettings>) => void;
  updateView3DSettings: (settings: Partial<View3DSettings>) => void;

  // Layer actions
  addLayer: (layer: Layer) => void;
  updateLayer: (id: string, updates: Partial<Layer>) => void;
  deleteLayer: (id: string) => void;

  // History actions
  undo: () => void;
  redo: () => void;
  saveHistory: () => void;

  // Clipboard actions
  copy: () => void;
  paste: () => void;
  duplicate: () => void;

  // Project actions
  clearAll: () => void;
  loadProject: (shapes: Shape[], layers: Layer[], viewSettings: ViewSettings) => void;
}

const initialViewSettings: ViewSettings = {
  snapToGrid: true,
  snapToEdges: true,
  showMeasurements: true,
  showFill: true,
  showGrid: true,
  gridSize: 20,
  measurementSystem: 'meters',
  zoom: 1,
  panX: 0,
  panY: 0,
};

const initialView3DSettings: View3DSettings = {
  enabled: false,
  mode: 'perspective',
  showShadows: true,
  showAxes: true,
};

const initialLayer: Layer = {
  id: 'default',
  name: 'Default Layer',
  shapeIds: [],
  visible: true,
  locked: false,
};

export const useDesignerStore = create<DesignerState>()(
  devtools(
    persist(
      immer((set, get) => ({
        shapes: [],
        layers: [initialLayer],
        selectedShapeIds: [],
        currentTool: 'select',
        viewSettings: initialViewSettings,
        view3DSettings: initialView3DSettings,
        history: [],
        historyIndex: -1,
        clipboard: [],

        addShape: (shape) =>
          set((state) => {
            state.shapes.push(shape);
            // Add to default layer
            const defaultLayer = state.layers.find((l) => l.id === 'default');
            if (defaultLayer) {
              defaultLayer.shapeIds.push(shape.id);
            }
            get().saveHistory();
          }),

        updateShape: (id, updates) =>
          set((state) => {
            const shape = state.shapes.find((s) => s.id === id);
            if (shape) {
              Object.assign(shape, updates);
              // Save history after update to enable undo/redo
              // Note: This will be called frequently during drag/transform operations
              // Consider implementing debouncing if performance becomes an issue
              get().saveHistory();
            }
          }),

        deleteShape: (id) =>
          set((state) => {
            state.shapes = state.shapes.filter((s) => s.id !== id);
            state.selectedShapeIds = state.selectedShapeIds.filter((sid) => sid !== id);
            // Remove from layers
            state.layers.forEach((layer) => {
              layer.shapeIds = layer.shapeIds.filter((sid) => sid !== id);
            });
            get().saveHistory();
          }),

        deleteSelectedShapes: () =>
          set((state) => {
            const idsToDelete = state.selectedShapeIds;
            state.shapes = state.shapes.filter((s) => !idsToDelete.includes(s.id));
            state.selectedShapeIds = [];
            // Remove from layers
            state.layers.forEach((layer) => {
              layer.shapeIds = layer.shapeIds.filter((sid) => !idsToDelete.includes(sid));
            });
            get().saveHistory();
          }),

        selectShape: (id, multiSelect = false) =>
          set((state) => {
            if (multiSelect) {
              if (state.selectedShapeIds.includes(id)) {
                state.selectedShapeIds = state.selectedShapeIds.filter((sid) => sid !== id);
              } else {
                state.selectedShapeIds.push(id);
              }
            } else {
              state.selectedShapeIds = [id];
            }
          }),

        deselectAll: () =>
          set((state) => {
            state.selectedShapeIds = [];
          }),

        setTool: (tool) =>
          set((state) => {
            state.currentTool = tool;
          }),

        updateViewSettings: (settings) =>
          set((state) => {
            Object.assign(state.viewSettings, settings);
          }),

        updateView3DSettings: (settings) =>
          set((state) => {
            Object.assign(state.view3DSettings, settings);
          }),

        addLayer: (layer) =>
          set((state) => {
            state.layers.push(layer);
          }),

        updateLayer: (id, updates) =>
          set((state) => {
            const layer = state.layers.find((l) => l.id === id);
            if (layer) {
              Object.assign(layer, updates);
            }
          }),

        deleteLayer: (id) =>
          set((state) => {
            if (state.layers.length > 1 && id !== 'default') {
              const layer = state.layers.find((l) => l.id === id);
              if (layer) {
                // Move shapes to default layer
                const defaultLayer = state.layers.find((l) => l.id === 'default');
                if (defaultLayer) {
                  defaultLayer.shapeIds.push(...layer.shapeIds);
                }
              }
              state.layers = state.layers.filter((l) => l.id !== id);
            }
          }),

        saveHistory: () =>
          set((state) => {
            const currentState: HistoryState = {
              shapes: JSON.parse(JSON.stringify(state.shapes)),
              layers: JSON.parse(JSON.stringify(state.layers)),
            };

            // Remove any history after current index
            state.history = state.history.slice(0, state.historyIndex + 1);
            state.history.push(currentState);

            // Limit history to 50 states
            if (state.history.length > 50) {
              state.history.shift();
            } else {
              state.historyIndex++;
            }
          }),

        undo: () =>
          set((state) => {
            if (state.historyIndex > 0) {
              state.historyIndex--;
              const previousState = state.history[state.historyIndex];
              state.shapes = JSON.parse(JSON.stringify(previousState.shapes));
              state.layers = JSON.parse(JSON.stringify(previousState.layers));
              state.selectedShapeIds = [];
            }
          }),

        redo: () =>
          set((state) => {
            if (state.historyIndex < state.history.length - 1) {
              state.historyIndex++;
              const nextState = state.history[state.historyIndex];
              state.shapes = JSON.parse(JSON.stringify(nextState.shapes));
              state.layers = JSON.parse(JSON.stringify(nextState.layers));
              state.selectedShapeIds = [];
            }
          }),

        copy: () =>
          set((state) => {
            const selectedShapes = state.shapes.filter((s) =>
              state.selectedShapeIds.includes(s.id)
            );
            state.clipboard = JSON.parse(JSON.stringify(selectedShapes));
          }),

        paste: () =>
          set((state) => {
            if (state.clipboard.length > 0) {
              const newShapes = state.clipboard.map((shape) => ({
                ...shape,
                id: `shape-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
                x: shape.x + 20,
                y: shape.y + 20,
              }));
              state.shapes.push(...newShapes);
              state.selectedShapeIds = newShapes.map((s) => s.id);

              // Add to default layer
              const defaultLayer = state.layers.find((l) => l.id === 'default');
              if (defaultLayer) {
                defaultLayer.shapeIds.push(...newShapes.map((s) => s.id));
              }
              get().saveHistory();
            }
          }),

        duplicate: () => {
          get().copy();
          get().paste();
        },

        clearAll: () =>
          set((state) => {
            state.shapes = [];
            state.selectedShapeIds = [];
            state.layers = [initialLayer];
            state.history = [];
            state.historyIndex = -1;
          }),

        loadProject: (shapes, layers, viewSettings) =>
          set((state) => {
            state.shapes = shapes;
            state.layers = layers;
            state.viewSettings = viewSettings;
            state.selectedShapeIds = [];
            state.history = [];
            state.historyIndex = -1;
            get().saveHistory();
          }),
      })),
      {
        name: 'furniture-designer-storage',
        partialize: (state) => ({
          shapes: state.shapes,
          layers: state.layers,
          viewSettings: state.viewSettings,
        }),
      }
    )
  )
);
