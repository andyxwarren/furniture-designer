import { useDesignerStore } from '@/store/useDesignerStore';
import { Label } from '@/components/ui/label';
import { Button } from '@/components/ui/button';
import { Trash2, Square } from 'lucide-react';
import { 
  convertToDisplayUnit, 
  getUnitLabel, 
  convertFromDisplayUnit, 
  getStepSize, 
  getMinDimensionPixels,
  getMinDimensionLabel 
} from '@/utils/measurements';
import type { CircleShape, RectangleShape, LShape } from '@/types/shapes';

export function PropertiesPanel() {
  const { shapes, selectedShapeIds, updateShape, deleteSelectedShapes, viewSettings } =
    useDesignerStore();

  if (selectedShapeIds.length === 0) {
    return (
      <div className="h-full flex items-center justify-center p-4">
        <div className="text-center text-muted-foreground max-w-[200px]">
          <Square className="h-12 w-12 mx-auto mb-3 opacity-50" />
          <p className="font-medium mb-1">No shape selected</p>
          <p className="text-sm">Select a shape to view and edit its properties</p>
        </div>
      </div>
    );
  }

  const selectedShape = shapes.find((s) => s.id === selectedShapeIds[0]);

  if (!selectedShape) {
    return null;
  }

  const handleUpdate = (updates: any) => {
    updateShape(selectedShape.id, updates);
  };

  // Get smart step and minimum based on current measurement system
  const stepSize = getStepSize(viewSettings.measurementSystem);
  const minPixels = getMinDimensionPixels(viewSettings.measurementSystem);
  const minLabel = getMinDimensionLabel(viewSettings.measurementSystem);

  return (
    <div className="h-full overflow-y-auto">
      <div className="p-4">
        <h3 className="text-lg font-bold mb-4">Properties</h3>

        <div className="space-y-4">
          {/* Type */}
          <div>
            <Label className="text-sm font-medium">Type</Label>
            <div className="text-sm text-muted-foreground capitalize mt-1">{selectedShape.type}</div>
          </div>

          {/* Name */}
          <div>
            <Label className="text-sm font-medium">Name</Label>
            <input
              type="text"
              value={selectedShape.name || ''}
              onChange={(e) => handleUpdate({ name: e.target.value })}
              placeholder="Shape name..."
              className="w-full mt-1 px-3 py-2 border rounded-md text-sm"
            />
          </div>

          {/* Position */}
          <div className="grid grid-cols-2 gap-2">
            <div>
              <Label className="text-sm font-medium">X (px)</Label>
              <input
                type="number"
                value={Math.round(selectedShape.x)}
                onChange={(e) => handleUpdate({ x: parseInt(e.target.value) || 0 })}
                className="w-full mt-1 px-2 py-1 border rounded text-sm"
              />
            </div>
            <div>
              <Label className="text-sm font-medium">Y (px)</Label>
              <input
                type="number"
                value={Math.round(selectedShape.y)}
                onChange={(e) => handleUpdate({ y: parseInt(e.target.value) || 0 })}
                className="w-full mt-1 px-2 py-1 border rounded text-sm"
              />
            </div>
          </div>

          {/* Dimensions - Rectangle */}
          {(selectedShape.type === 'rectangle' || selectedShape.type === 'room') && (
            <>
              <div>
                <Label className="text-sm font-medium">
                  Width ({getUnitLabel(viewSettings.measurementSystem)})
                </Label>
                <input
                  type="number"
                  step={stepSize}
                  min={getMinDimensionPixels(viewSettings.measurementSystem)}
                  value={convertToDisplayUnit(
                    (selectedShape as RectangleShape).width,
                    viewSettings.measurementSystem
                  )}
                  onChange={(e) => {
                    const pixels = convertFromDisplayUnit(
                      parseFloat(e.target.value) || 0,
                      viewSettings.measurementSystem
                    );
                    handleUpdate({ width: Math.max(minPixels, pixels) });
                  }}
                  className="w-full mt-1 px-3 py-2 border rounded text-sm"
                />
                <div className="text-xs text-muted-foreground mt-1">
                  {Math.round((selectedShape as RectangleShape).width)} px · Min: {minLabel}
                </div>
              </div>

              <div>
                <Label className="text-sm font-medium">
                  Height ({getUnitLabel(viewSettings.measurementSystem)})
                </Label>
                <input
                  type="number"
                  step={stepSize}
                  min={getMinDimensionPixels(viewSettings.measurementSystem)}
                  value={convertToDisplayUnit(
                    (selectedShape as RectangleShape).height,
                    viewSettings.measurementSystem
                  )}
                  onChange={(e) => {
                    const pixels = convertFromDisplayUnit(
                      parseFloat(e.target.value) || 0,
                      viewSettings.measurementSystem
                    );
                    handleUpdate({ height: Math.max(minPixels, pixels) });
                  }}
                  className="w-full mt-1 px-3 py-2 border rounded text-sm"
                />
                <div className="text-xs text-muted-foreground mt-1">
                  {Math.round((selectedShape as RectangleShape).height)} px · Min: {minLabel}
                </div>
              </div>
            </>
          )}

          {/* Dimensions - L-Shape */}
          {selectedShape.type === 'lshape' && (
            <>
              <div className="col-span-2 text-sm font-medium text-muted-foreground">
                Outer Dimensions
              </div>
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <Label className="text-sm font-medium">
                    Width ({getUnitLabel(viewSettings.measurementSystem)})
                  </Label>
                  <input
                    type="number"
                    step={stepSize}
                    value={convertToDisplayUnit(
                      (selectedShape as LShape).width,
                      viewSettings.measurementSystem
                    )}
                    onChange={(e) => {
                      const pixels = convertFromDisplayUnit(
                        parseFloat(e.target.value) || 0,
                        viewSettings.measurementSystem
                      );
                      handleUpdate({ width: Math.max(minPixels * 2, pixels) });
                    }}
                    className="w-full mt-1 px-2 py-1 border rounded text-sm"
                  />
                  <div className="text-xs text-muted-foreground mt-1">
                    {Math.round((selectedShape as LShape).width)} px
                  </div>
                </div>
                <div>
                  <Label className="text-sm font-medium">
                    Height ({getUnitLabel(viewSettings.measurementSystem)})
                  </Label>
                  <input
                    type="number"
                    step={stepSize}
                    value={convertToDisplayUnit(
                      (selectedShape as LShape).height,
                      viewSettings.measurementSystem
                    )}
                    onChange={(e) => {
                      const pixels = convertFromDisplayUnit(
                        parseFloat(e.target.value) || 0,
                        viewSettings.measurementSystem
                      );
                      handleUpdate({ height: Math.max(minPixels * 2, pixels) });
                    }}
                    className="w-full mt-1 px-2 py-1 border rounded text-sm"
                  />
                  <div className="text-xs text-muted-foreground mt-1">
                    {Math.round((selectedShape as LShape).height)} px
                  </div>
                </div>
              </div>

              <div className="col-span-2 text-sm font-medium text-muted-foreground mt-2">
                Cut-out Dimensions
              </div>
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <Label className="text-sm font-medium">
                    Cut Width ({getUnitLabel(viewSettings.measurementSystem)})
                  </Label>
                  <input
                    type="number"
                    step={stepSize}
                    value={convertToDisplayUnit(
                      (selectedShape as LShape).cutWidth,
                      viewSettings.measurementSystem
                    )}
                    onChange={(e) => {
                      const pixels = convertFromDisplayUnit(
                        parseFloat(e.target.value) || 0,
                        viewSettings.measurementSystem
                      );
                      const lshape = selectedShape as LShape;
                      handleUpdate({ 
                        cutWidth: Math.max(minPixels / 2, Math.min(pixels, lshape.width - minPixels)) 
                      });
                    }}
                    className="w-full mt-1 px-2 py-1 border rounded text-sm"
                  />
                  <div className="text-xs text-muted-foreground mt-1">
                    {Math.round((selectedShape as LShape).cutWidth)} px
                  </div>
                </div>
                <div>
                  <Label className="text-sm font-medium">
                    Cut Height ({getUnitLabel(viewSettings.measurementSystem)})
                  </Label>
                  <input
                    type="number"
                    step={stepSize}
                    value={convertToDisplayUnit(
                      (selectedShape as LShape).cutHeight,
                      viewSettings.measurementSystem
                    )}
                    onChange={(e) => {
                      const pixels = convertFromDisplayUnit(
                        parseFloat(e.target.value) || 0,
                        viewSettings.measurementSystem
                      );
                      const lshape = selectedShape as LShape;
                      handleUpdate({ 
                        cutHeight: Math.max(minPixels / 2, Math.min(pixels, lshape.height - minPixels)) 
                      });
                    }}
                    className="w-full mt-1 px-2 py-1 border rounded text-sm"
                  />
                  <div className="text-xs text-muted-foreground mt-1">
                    {Math.round((selectedShape as LShape).cutHeight)} px
                  </div>
                </div>
              </div>
            </>
          )}

          {/* Dimensions - Circle */}
          {selectedShape.type === 'circle' && (
            <div>
              <Label className="text-sm font-medium">
                Diameter ({getUnitLabel(viewSettings.measurementSystem)})
              </Label>
              <input
                type="number"
                step={stepSize}
                value={convertToDisplayUnit(
                  (selectedShape as CircleShape).radius * 2,
                  viewSettings.measurementSystem
                )}
                onChange={(e) => {
                  const diameterPixels = convertFromDisplayUnit(
                    parseFloat(e.target.value) || 0,
                    viewSettings.measurementSystem
                  );
                  const newRadius = Math.max(minPixels / 2, diameterPixels / 2);
                  const circleShape = selectedShape as CircleShape;
                  const centerX = circleShape.x + circleShape.radius;
                  const centerY = circleShape.y + circleShape.radius;
                  handleUpdate({
                    radius: newRadius,
                    x: centerX - newRadius,
                    y: centerY - newRadius,
                  });
                }}
                className="w-full mt-1 px-3 py-2 border rounded text-sm"
              />
              <div className="text-xs text-muted-foreground mt-1">
                {Math.round((selectedShape as CircleShape).radius * 2)} px · Min: {minLabel}
              </div>
            </div>
          )}

          {/* Depth (3D Height) */}
          <div>
            <Label className="text-sm font-medium">
              Depth (m)
            </Label>
            <input
              type="number"
              step="0.1"
              value={(selectedShape.height3D || 1).toFixed(2)}
              onChange={(e) =>
                handleUpdate({ height3D: Math.max(0.1, parseFloat(e.target.value) || 1) })
              }
              className="w-full mt-1 px-3 py-2 border rounded text-sm"
            />
            <div className="text-xs text-muted-foreground mt-1">
              3D extrusion height
            </div>
          </div>

          {/* Rotation */}
          <div>
            <Label className="text-sm font-medium">Rotation (degrees)</Label>
            <input
              type="number"
              step="1"
              value={selectedShape.rotation || 0}
              onChange={(e) => handleUpdate({ rotation: parseFloat(e.target.value) || 0 })}
              className="w-full mt-1 px-3 py-2 border rounded text-sm"
            />
          </div>

          {/* Color */}
          <div>
            <Label className="text-sm font-medium">Color</Label>
            <div className="flex gap-2 mt-1">
              <input
                type="color"
                value={selectedShape.color || '#3b82f6'}
                onChange={(e) => handleUpdate({ color: e.target.value })}
                className="h-10 w-full border rounded cursor-pointer"
              />
              <input
                type="text"
                value={selectedShape.color || '#3b82f6'}
                onChange={(e) => handleUpdate({ color: e.target.value })}
                className="flex-1 px-3 py-2 border rounded text-sm font-mono"
              />
            </div>
          </div>

          {/* Delete Button */}
          <Button
            variant="destructive"
            className="w-full mt-4"
            onClick={deleteSelectedShapes}
          >
            <Trash2 className="h-4 w-4 mr-2" />
            Delete Shape
          </Button>
        </div>
      </div>
    </div>
  );
}
