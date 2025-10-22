// OPTIONAL ENHANCEMENT: Add this to Toolbar.tsx if you want users to configure minimums

// Add this import at the top:
import { Settings } from 'lucide-react';
import { 
  Dialog, 
  DialogContent, 
  DialogHeader, 
  DialogTitle, 
  DialogTrigger,
  DialogDescription,
} from '@/components/ui/dialog';

// Add this state to the component:
const [customMinimum, setCustomMinimum] = useState<number | null>(null);

// Add this in the toolbar, perhaps near the measurement system dropdown:

<Separator orientation="vertical" className="h-8" />

{/* Minimum Dimension Settings (Optional) */}
<Dialog>
  <DialogTrigger asChild>
    <Tooltip>
      <TooltipTrigger asChild>
        <Button variant="outline" size="icon">
          <Settings className="h-4 w-4" />
        </Button>
      </TooltipTrigger>
      <TooltipContent>Dimension Settings</TooltipContent>
    </Tooltip>
  </DialogTrigger>
  <DialogContent>
    <DialogHeader>
      <DialogTitle>Dimension Settings</DialogTitle>
      <DialogDescription>
        Configure minimum dimensions and precision
      </DialogDescription>
    </DialogHeader>
    
    <div className="space-y-4 py-4">
      {/* Minimum Dimension Override */}
      <div>
        <Label className="text-sm font-medium">
          Minimum Dimension ({getUnitLabel(viewSettings.measurementSystem)})
        </Label>
        <p className="text-xs text-muted-foreground mb-2">
          Override default minimum ({getMinDimensionLabel(viewSettings.measurementSystem)})
        </p>
        <div className="flex gap-2">
          <input
            type="number"
            step={getStepSize(viewSettings.measurementSystem)}
            value={customMinimum ?? getMinDimension(viewSettings.measurementSystem)}
            onChange={(e) => setCustomMinimum(parseFloat(e.target.value) || null)}
            className="flex-1 px-3 py-2 border rounded text-sm"
          />
          <Button 
            variant="outline" 
            onClick={() => setCustomMinimum(null)}
            size="sm"
          >
            Reset
          </Button>
        </div>
      </div>

      {/* Precision Mode */}
      <div className="flex items-center justify-between">
        <div>
          <Label className="text-sm font-medium">Fine Precision Mode</Label>
          <p className="text-xs text-muted-foreground">
            Use smaller increments (1mm, 0.1cm, etc.)
          </p>
        </div>
        <Switch
          checked={viewSettings.finePrecision || false}
          onCheckedChange={(checked) => 
            updateViewSettings({ finePrecision: checked })
          }
        />
      </div>

      {/* Current Settings Display */}
      <div className="pt-4 border-t space-y-2">
        <div className="text-sm">
          <span className="font-medium">Current minimum:</span>{' '}
          <span className="text-muted-foreground">
            {customMinimum ?? getMinDimension(viewSettings.measurementSystem)}
            {getUnitLabel(viewSettings.measurementSystem)}
          </span>
        </div>
        <div className="text-sm">
          <span className="font-medium">Step size:</span>{' '}
          <span className="text-muted-foreground">
            {viewSettings.finePrecision 
              ? getFineStepSize(viewSettings.measurementSystem)
              : getStepSize(viewSettings.measurementSystem)
            }
            {getUnitLabel(viewSettings.measurementSystem)}
          </span>
        </div>
      </div>
    </div>
  </DialogContent>
</Dialog>

// Then update measurements.ts to add these helper functions:

export function getFineStepSize(system: MeasurementSystem): number {
  switch (system) {
    case 'meters':
      return 0.001; // 1mm increments
    case 'centimeters':
      return 0.1; // 1mm increments  
    case 'millimeters':
      return 1; // 1mm increments
    case 'feet':
      return 0.01; // ~3mm increments
    case 'inches':
      return 0.1; // 0.1 inch increments
    default:
      return 0.001;
  }
}

// And update the ViewSettings type to include:
export interface ViewSettings {
  // ... existing fields
  finePrecision?: boolean;
  customMinimum?: number; // in pixels
}

// Usage Example in PropertiesPanel:
const stepSize = viewSettings.finePrecision 
  ? getFineStepSize(viewSettings.measurementSystem)
  : getStepSize(viewSettings.measurementSystem);

const minPixels = viewSettings.customMinimum 
  ?? getMinDimensionPixels(viewSettings.measurementSystem);

// This gives users complete control:
// - Can set any minimum they want
// - Can toggle between normal and fine precision
// - Settings persist across sessions
// - Clear visual feedback of current settings
