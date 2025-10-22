import { useState } from 'react';
import { useDesignerStore } from '@/store/useDesignerStore';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { Eye, EyeOff, Lock, Unlock, Plus, Trash2 } from 'lucide-react';

export function LayersPanel() {
  const { layers, shapes, addLayer, updateLayer, deleteLayer, selectShape, selectedShapeIds } =
    useDesignerStore();
  const [collapsed, setCollapsed] = useState(false);

  const handleAddLayer = () => {
    const newLayer = {
      id: `layer-${Date.now()}`,
      name: `Layer ${layers.length + 1}`,
      shapeIds: [],
      visible: true,
      locked: false,
    };
    addLayer(newLayer);
  };

  if (collapsed) {
    return (
      <div className="w-12 bg-white border-l flex flex-col items-center p-2">
        <Button
          variant="ghost"
          size="icon"
          onClick={() => setCollapsed(false)}
          className="rotate-180"
        >
          ◀
        </Button>
      </div>
    );
  }

  return (
    <div className="h-full overflow-y-auto">
      <div className="p-4">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-lg font-bold">Layers</h3>
          <div className="flex gap-1">
            <Button variant="outline" size="icon" onClick={handleAddLayer}>
              <Plus className="h-4 w-4" />
            </Button>
            <Button variant="ghost" size="icon" onClick={() => setCollapsed(true)}>
              ▶
            </Button>
          </div>
        </div>

        <div className="space-y-2">
          {layers.map((layer) => {
            const layerShapes = shapes.filter((s) => layer.shapeIds.includes(s.id));

            return (
              <div key={layer.id} className="border rounded-md p-2">
                <div className="flex items-center justify-between mb-2">
                  <input
                    type="text"
                    value={layer.name}
                    onChange={(e) => updateLayer(layer.id, { name: e.target.value })}
                    className="flex-1 px-2 py-1 text-sm font-medium border-none outline-none"
                  />
                  <div className="flex gap-1">
                    <Button
                      variant="ghost"
                      size="icon"
                      className="h-6 w-6"
                      onClick={() => updateLayer(layer.id, { visible: !layer.visible })}
                    >
                      {layer.visible ? (
                        <Eye className="h-3 w-3" />
                      ) : (
                        <EyeOff className="h-3 w-3" />
                      )}
                    </Button>
                    <Button
                      variant="ghost"
                      size="icon"
                      className="h-6 w-6"
                      onClick={() => updateLayer(layer.id, { locked: !layer.locked })}
                    >
                      {layer.locked ? (
                        <Lock className="h-3 w-3" />
                      ) : (
                        <Unlock className="h-3 w-3" />
                      )}
                    </Button>
                    {layer.id !== 'default' && (
                      <Button
                        variant="ghost"
                        size="icon"
                        className="h-6 w-6"
                        onClick={() => deleteLayer(layer.id)}
                      >
                        <Trash2 className="h-3 w-3" />
                      </Button>
                    )}
                  </div>
                </div>

                <div className="space-y-1">
                  {layerShapes.map((shape) => (
                    <div
                      key={shape.id}
                      className={`px-2 py-1 rounded text-sm cursor-pointer hover:bg-accent ${
                        selectedShapeIds.includes(shape.id) ? 'bg-primary text-primary-foreground' : ''
                      }`}
                      onClick={() => selectShape(shape.id, false)}
                    >
                      <div className="flex items-center gap-2">
                        <div
                          className="w-3 h-3 rounded border"
                          style={{ backgroundColor: shape.color }}
                        />
                        <span className="flex-1 truncate">
                          {shape.name || `${shape.type} ${shape.id.slice(-4)}`}
                        </span>
                      </div>
                    </div>
                  ))}
                  {layerShapes.length === 0 && (
                    <div className="text-xs text-muted-foreground px-2 py-1">Empty layer</div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
