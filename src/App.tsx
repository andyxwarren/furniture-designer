import { useEffect } from 'react';
import { Toolbar } from '@/components/panels/Toolbar';
import { PropertiesPanel } from '@/components/panels/PropertiesPanel';
import { LayersPanel } from '@/components/panels/LayersPanel';
import { Canvas2D } from '@/components/canvas/Canvas2D';
import { Canvas3D } from '@/components/canvas/Canvas3D';
import { ResizablePanel } from '@/components/ui/resizable-panel';
import { useDesignerStore } from '@/store/useDesignerStore';
import { useKeyboardShortcuts } from '@/hooks/useKeyboardShortcuts';

function App() {
  const { view3DSettings, currentTool } = useDesignerStore();

  // Initialize keyboard shortcuts
  useKeyboardShortcuts();

  return (
    <div className="flex flex-col h-screen bg-background">
      {/* Toolbar */}
      <Toolbar />

      {/* Main Content Area */}
      <div className="flex flex-1 overflow-hidden">
        {/* Canvas */}
        <div className="flex-1 relative">
          {view3DSettings.enabled ? <Canvas3D /> : <Canvas2D />}

          {/* Instructions */}
          <div className="absolute bottom-0 left-0 right-0 bg-white/90 border-t px-4 py-2 text-sm text-muted-foreground backdrop-blur">
            <strong>Tips:</strong>{' '}
            {!view3DSettings.enabled ? (
              <span>
                <kbd className="px-1 py-0.5 bg-muted rounded text-xs">Space + Drag</kbd> to pan,{' '}
                <kbd className="px-1 py-0.5 bg-muted rounded text-xs">Scroll</kbd> to zoom.{' '}
                <kbd className="px-1 py-0.5 bg-muted rounded text-xs">V</kbd> to select,{' '}
                <kbd className="px-1 py-0.5 bg-muted rounded text-xs">E</kbd> for rectangles,{' '}
                <kbd className="px-1 py-0.5 bg-muted rounded text-xs">C</kbd> for circles.{' '}
                <kbd className="px-1 py-0.5 bg-muted rounded text-xs">Ctrl+Z</kbd> to undo.
              </span>
            ) : (
              <span>
                {view3DSettings.mode === 'perspective'
                  ? 'Drag to rotate, scroll to zoom'
                  : 'Fixed camera view - switch to Perspective for controls'}
              </span>
            )}
          </div>
        </div>

        {/* Right Panels */}
        <div className="flex">
          <ResizablePanel
            side="right"
            defaultWidth={256}
            minWidth={200}
            maxWidth={500}
            storageKey="properties-panel-width"
          >
            <PropertiesPanel />
          </ResizablePanel>
          <ResizablePanel
            side="right"
            defaultWidth={256}
            minWidth={200}
            maxWidth={500}
            storageKey="layers-panel-width"
          >
            <LayersPanel />
          </ResizablePanel>
        </div>
      </div>
    </div>
  );
}

export default App;
