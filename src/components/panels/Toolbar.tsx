import { Button } from '@/components/ui/button';
import { Separator } from '@/components/ui/separator';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
import { Tooltip, TooltipContent, TooltipTrigger, TooltipProvider } from '@/components/ui/tooltip';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from '@/components/ui/alert-dialog';
import { useDesignerStore } from '@/store/useDesignerStore';
import {
  MousePointer2,
  Square,
  Circle,
  Home,
  Undo2,
  Redo2,
  Trash2,
  Ruler,
  Save,
  FolderOpen,
  Download,
  Box,
  ZoomIn,
  ZoomOut,
  Maximize2,
} from 'lucide-react';

export function Toolbar() {
  const {
    currentTool,
    setTool,
    viewSettings,
    updateViewSettings,
    view3DSettings,
    updateView3DSettings,
    undo,
    redo,
    clearAll,
    historyIndex,
    history,
    shapes,
  } = useDesignerStore();

  const canUndo = historyIndex > 0;
  const canRedo = historyIndex < history.length - 1;

  return (
    <TooltipProvider>
      <div className="bg-white border-b shadow-sm">
        <div className="flex items-center gap-2 p-3 flex-wrap">
          {/* Drawing Tools */}
          <div className="flex items-center gap-1">
            <Tooltip>
              <TooltipTrigger asChild>
                <Button
                  variant={currentTool === 'select' ? 'default' : 'outline'}
                  size="icon"
                  onClick={() => setTool('select')}
                >
                  <MousePointer2 className="h-4 w-4" />
                </Button>
              </TooltipTrigger>
              <TooltipContent>Select (V)</TooltipContent>
            </Tooltip>

            <Tooltip>
              <TooltipTrigger asChild>
                <Button
                  variant={currentTool === 'room' ? 'default' : 'outline'}
                  size="icon"
                  onClick={() => setTool('room')}
                >
                  <Home className="h-4 w-4" />
                </Button>
              </TooltipTrigger>
              <TooltipContent>Room (R)</TooltipContent>
            </Tooltip>

            <Tooltip>
              <TooltipTrigger asChild>
                <Button
                  variant={currentTool === 'rectangle' ? 'default' : 'outline'}
                  size="icon"
                  onClick={() => setTool('rectangle')}
                >
                  <Square className="h-4 w-4" />
                </Button>
              </TooltipTrigger>
              <TooltipContent>Rectangle (E)</TooltipContent>
            </Tooltip>

            <Tooltip>
              <TooltipTrigger asChild>
                <Button
                  variant={currentTool === 'circle' ? 'default' : 'outline'}
                  size="icon"
                  onClick={() => setTool('circle')}
                >
                  <Circle className="h-4 w-4" />
                </Button>
              </TooltipTrigger>
              <TooltipContent>Circle (C)</TooltipContent>
            </Tooltip>

            <Tooltip>
              <TooltipTrigger asChild>
                <Button
                  variant={currentTool === 'lshape' ? 'default' : 'outline'}
                  size="icon"
                  onClick={() => setTool('lshape')}
                >
                  <span className="font-bold text-base">L</span>
                </Button>
              </TooltipTrigger>
              <TooltipContent>L-Shape (L)</TooltipContent>
            </Tooltip>

            <Tooltip>
              <TooltipTrigger asChild>
                <Button
                  variant={currentTool === 'measure' ? 'default' : 'outline'}
                  size="icon"
                  onClick={() => setTool('measure')}
                >
                  <Ruler className="h-4 w-4" />
                </Button>
              </TooltipTrigger>
              <TooltipContent>Measure (M)</TooltipContent>
            </Tooltip>
          </div>

          <Separator orientation="vertical" className="h-8" />

          {/* History */}
          <div className="flex items-center gap-1">
            <Tooltip>
              <TooltipTrigger asChild>
                <Button variant="outline" size="icon" onClick={undo} disabled={!canUndo}>
                  <Undo2 className="h-4 w-4" />
                </Button>
              </TooltipTrigger>
              <TooltipContent>Undo (Ctrl+Z)</TooltipContent>
            </Tooltip>

            <Tooltip>
              <TooltipTrigger asChild>
                <Button variant="outline" size="icon" onClick={redo} disabled={!canRedo}>
                  <Redo2 className="h-4 w-4" />
                </Button>
              </TooltipTrigger>
              <TooltipContent>Redo (Ctrl+Y)</TooltipContent>
            </Tooltip>
          </div>

          <Separator orientation="vertical" className="h-8" />

          {/* View Options */}
          <div className="flex items-center gap-3">
            <div className="flex items-center gap-2">
              <Switch
                checked={viewSettings.snapToGrid}
                onCheckedChange={(checked) => updateViewSettings({ snapToGrid: checked })}
              />
              <Label className="text-sm">Grid Snap</Label>
            </div>

            <div className="flex items-center gap-2">
              <Switch
                checked={viewSettings.snapToEdges}
                onCheckedChange={(checked) => updateViewSettings({ snapToEdges: checked })}
              />
              <Label className="text-sm">Edge Snap</Label>
            </div>

            <div className="flex items-center gap-2">
              <Switch
                checked={viewSettings.showMeasurements}
                onCheckedChange={(checked) => updateViewSettings({ showMeasurements: checked })}
              />
              <Label className="text-sm">Measurements</Label>
            </div>

            <div className="flex items-center gap-2">
              <Switch
                checked={viewSettings.showFill}
                onCheckedChange={(checked) => updateViewSettings({ showFill: checked })}
              />
              <Label className="text-sm">Fill</Label>
            </div>
          </div>

          <Separator orientation="vertical" className="h-8" />

          {/* Measurement System */}
          <Tooltip>
            <TooltipTrigger asChild>
              <select
                className="h-9 rounded-md border border-input bg-background px-3 text-sm hover:bg-accent cursor-pointer"
                value={viewSettings.measurementSystem}
                onChange={(e) =>
                  updateViewSettings({
                    measurementSystem: e.target.value as any,
                  })
                }
              >
                <option value="meters">Meters (m)</option>
                <option value="centimeters">Centimeters (cm)</option>
                <option value="millimeters">Millimeters (mm)</option>
                <option value="feet">Feet (ft)</option>
                <option value="inches">Inches (in)</option>
              </select>
            </TooltipTrigger>
            <TooltipContent>Measurement unit</TooltipContent>
          </Tooltip>

          <Separator orientation="vertical" className="h-8" />

          {/* Zoom Controls */}
          <div className="flex items-center gap-1">
            <Tooltip>
              <TooltipTrigger asChild>
                <Button
                  variant="outline"
                  size="icon"
                  onClick={() => {
                    const newZoom = Math.min(5, viewSettings.zoom * 1.2);
                    updateViewSettings({ zoom: newZoom });
                  }}
                >
                  <ZoomIn className="h-4 w-4" />
                </Button>
              </TooltipTrigger>
              <TooltipContent>Zoom In</TooltipContent>
            </Tooltip>

            <Tooltip>
              <TooltipTrigger asChild>
                <Button
                  variant="outline"
                  size="icon"
                  onClick={() => {
                    const newZoom = Math.max(0.1, viewSettings.zoom / 1.2);
                    updateViewSettings({ zoom: newZoom });
                  }}
                >
                  <ZoomOut className="h-4 w-4" />
                </Button>
              </TooltipTrigger>
              <TooltipContent>Zoom Out</TooltipContent>
            </Tooltip>

            <Tooltip>
              <TooltipTrigger asChild>
                <Button
                  variant="outline"
                  size="icon"
                  onClick={() => updateViewSettings({ zoom: 1, panX: 0, panY: 0 })}
                >
                  <Maximize2 className="h-4 w-4" />
                </Button>
              </TooltipTrigger>
              <TooltipContent>Reset View (100%)</TooltipContent>
            </Tooltip>
          </div>

          <Separator orientation="vertical" className="h-8" />

          {/* 3D View Toggle */}
          <Tooltip>
            <TooltipTrigger asChild>
              <Button
                variant={view3DSettings.enabled ? 'default' : 'outline'}
                size="sm"
                onClick={() => updateView3DSettings({ enabled: !view3DSettings.enabled })}
              >
                <Box className="h-4 w-4 mr-2" />
                {view3DSettings.enabled ? '2D View' : '3D View'}
              </Button>
            </TooltipTrigger>
            <TooltipContent>Toggle 3D view (3)</TooltipContent>
          </Tooltip>

          {view3DSettings.enabled && (
            <select
              className="h-9 rounded-md border border-input bg-background px-3 text-sm"
              value={view3DSettings.mode}
              onChange={(e) =>
                updateView3DSettings({
                  mode: e.target.value as 'perspective' | 'top' | 'side' | 'front',
                })
              }
            >
              <option value="perspective">Perspective</option>
              <option value="top">Top View</option>
              <option value="side">Side View</option>
              <option value="front">Front View</option>
            </select>
          )}

          <Separator orientation="vertical" className="h-8" />

          {/* File Operations */}
          <div className="flex items-center gap-1">
            <Tooltip>
              <TooltipTrigger asChild>
                <Button variant="outline" size="icon" disabled>
                  <Save className="h-4 w-4" />
                </Button>
              </TooltipTrigger>
              <TooltipContent>Save (Coming Soon)</TooltipContent>
            </Tooltip>

            <Tooltip>
              <TooltipTrigger asChild>
                <Button variant="outline" size="icon" disabled>
                  <FolderOpen className="h-4 w-4" />
                </Button>
              </TooltipTrigger>
              <TooltipContent>Open (Coming Soon)</TooltipContent>
            </Tooltip>

            <Tooltip>
              <TooltipTrigger asChild>
                <Button variant="outline" size="icon" disabled>
                  <Download className="h-4 w-4" />
                </Button>
              </TooltipTrigger>
              <TooltipContent>Export (Coming Soon)</TooltipContent>
            </Tooltip>
          </div>

          <Separator orientation="vertical" className="h-8" />

          {/* Clear All */}
          <AlertDialog>
            <AlertDialogTrigger asChild>
              <Tooltip>
                <TooltipTrigger asChild>
                  <Button variant="destructive" size="sm">
                    <Trash2 className="h-4 w-4 mr-2" />
                    Clear All
                  </Button>
                </TooltipTrigger>
                <TooltipContent>Clear all shapes</TooltipContent>
              </Tooltip>
            </AlertDialogTrigger>
            <AlertDialogContent>
              <AlertDialogHeader>
                <AlertDialogTitle>Clear All Shapes?</AlertDialogTitle>
                <AlertDialogDescription>
                  This will permanently delete all {shapes.length} shape(s) from your design.
                  This action cannot be undone.
                </AlertDialogDescription>
              </AlertDialogHeader>
              <AlertDialogFooter>
                <AlertDialogCancel>Cancel</AlertDialogCancel>
                <AlertDialogAction onClick={clearAll} className="bg-destructive text-destructive-foreground hover:bg-destructive/90">
                  Delete All
                </AlertDialogAction>
              </AlertDialogFooter>
            </AlertDialogContent>
          </AlertDialog>
        </div>
      </div>
    </TooltipProvider>
  );
}
