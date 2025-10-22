# Implementation Checklist ✅

## Files to Update

### ✅ Required Files (Core Fix)

- [ ] **measurements.ts** (`src/utils/measurements.ts`)
  - Adds: `getStepSize()`, `getMinDimension()`, `getMinDimensionPixels()`, `getMinDimensionLabel()`
  - Changes minimum from 20px to dynamic values
  - Impact: Core measurement logic

- [ ] **PropertiesPanel.tsx** (`src/components/panels/PropertiesPanel.tsx`)
  - Uses new measurement functions
  - Adds smart step sizes to inputs
  - Shows minimum dimensions below fields
  - Impact: Property editing experience

- [ ] **Canvas2D.tsx** (`src/components/canvas/Canvas2D.tsx`)
  - Uses dynamic minimums for drawing
  - Updates transformer constraints
  - Impact: Shape creation and resizing

### 📋 Optional Enhancement

- [ ] **OPTIONAL_USER_CONTROLS.tsx** (reference only)
  - Add settings dialog to Toolbar.tsx
  - Allow users to override minimums
  - Add fine precision toggle
  - Impact: User customization

## Testing Checklist

After updating files, test these scenarios:

### Basic Functionality
- [ ] Switch to millimeters
- [ ] Create a rectangle by dragging
- [ ] Shape should be createable at 50mm minimum (not 500mm)
- [ ] Verify measurements show correctly

### Properties Panel
- [ ] Select a shape
- [ ] Open Properties Panel
- [ ] Try changing width to 50mm - should work ✅
- [ ] Try changing width to 40mm - should block at 50mm ✅
- [ ] Try using arrow keys - should increment by 10mm ✅
- [ ] Check minimum label shows "Min: 50mm"

### All Measurement Systems
Test each system:
- [ ] Meters: Min 0.05m (5cm), Step 0.01m
- [ ] Centimeters: Min 5cm, Step 1cm
- [ ] Millimeters: Min 50mm, Step 10mm
- [ ] Feet: Min 0.16ft, Step 0.1ft
- [ ] Inches: Min 2in, Step 1in

### Drawing
- [ ] Create circles - min diameter 50mm
- [ ] Create rectangles - min dimensions 50mm
- [ ] Create L-shapes - min dimensions 100mm (2x minimum)
- [ ] Create rooms - min dimensions 50mm

### Transforming
- [ ] Select a shape
- [ ] Try to resize smaller than minimum - should block ✅
- [ ] Try to resize larger - should work smoothly ✅
- [ ] Rotate shapes - should maintain constraints ✅

## Verification Steps

### 1. Visual Check
Open developer tools and check for errors:
```bash
# No errors in console
# All imports resolve correctly
```

### 2. Measurement Accuracy
Create a shape and verify:
```
Canvas shows: 50px width
Properties shows: 50mm (if using mm system)
Ratio: 1px = 1mm (at 40px per meter)
```

### 3. Step Increment Test
In Properties Panel:
```
Starting value: 100mm
Press up arrow: becomes 110mm ✅
Press up arrow: becomes 120mm ✅
(10mm increments working)
```

## Common Issues & Solutions

### Issue 1: Import Errors
```
Error: Cannot find 'getStepSize'
```
**Solution:** Make sure measurements.ts is in the correct location and all new functions are exported

### Issue 2: Still Seeing Old Minimums
```
Still can't create shapes smaller than 500mm
```
**Solution:** 
1. Clear browser cache
2. Restart dev server: `npm run dev`
3. Hard refresh: Ctrl+Shift+R

### Issue 3: Step Size Not Working
```
Arrow keys still using old increments
```
**Solution:** Check that PropertiesPanel.tsx is using `step={getStepSize(...)}`

## Rollback Plan

If something goes wrong:

1. **Revert Files:**
   ```bash
   git checkout src/utils/measurements.ts
   git checkout src/components/panels/PropertiesPanel.tsx
   git checkout src/components/canvas/Canvas2D.tsx
   ```

2. **Or keep backups:**
   - measurements.ts.backup
   - PropertiesPanel.tsx.backup
   - Canvas2D.tsx.backup

## Performance Check

After implementation:
- [ ] No noticeable lag when drawing shapes
- [ ] Properties panel updates smoothly
- [ ] Transformer responds quickly
- [ ] No memory leaks (check dev tools)

## Documentation Updates

Consider updating:
- [ ] README.md with new minimum dimension info
- [ ] User guide with measurement system tips
- [ ] Add a "Precision Tips" section

## Success Criteria

You've successfully implemented the fix when:

✅ Can create 50mm shapes (not just 500mm)
✅ Step sizes are appropriate for each unit
✅ Clear feedback on minimums
✅ No errors in console
✅ All existing features still work
✅ Measurements are accurate

## Next Steps (Optional)

After core fix is working:

1. **Add User Settings:**
   - Implement OPTIONAL_USER_CONTROLS.tsx
   - Add settings dialog
   - Allow custom minimums

2. **Add Presets:**
   - "Precision Mode" (1mm steps, 10mm minimum)
   - "Standard Mode" (10mm steps, 50mm minimum)
   - "Rough Draft" (50mm steps, 100mm minimum)

3. **Add Tooltips:**
   - Explain minimum dimensions
   - Show keyboard shortcuts for increments
   - Add measurement conversion helper

## Final Verification

Run this final check:
```
✅ Millimeters work (50mm minimum)
✅ All units have appropriate steps
✅ Properties panel shows constraints
✅ Canvas respects minimums
✅ No breaking changes
✅ Code is clean and well-documented
```

## Time Estimate

- **File replacement:** 5 minutes
- **Testing:** 10 minutes
- **Optional enhancements:** 30 minutes
- **Total:** ~15-45 minutes

## Questions Before Starting?

- Need help with specific customization?
- Want different minimums for your use case?
- Need additional measurement units?
- Want to discuss implementation strategy?

Just ask! 🚀
