import { useRef, useState, useEffect } from 'react';
import { Stage, Layer, Rect, Circle, Line, Text, Group, Transformer } from 'react-konva';
import { useDesignerStore } from '@/store/useDesignerStore';
import { useResponsiveCanvas } from '@/hooks/useResponsiveCanvas';
import { snapToGrid, getMinDimensionPixels } from '@/utils/measurements';
import { generateShapeId, isPointInShape } from '@/utils/shapeHelpers';
import type { Shape, RectangleShape, CircleShape, LShape } from '@/types/shapes';
import { convertToDisplayUnit, getUnitLabel } from '@/utils/measurements';
import type Konva from 'konva';

export function Canvas2D() {
  const {
    shapes,
    currentTool,
    selectedShapeIds,
    selectShape,
    addShape,
    updateShape,
    deselectAll,
    viewSettings,
    updateViewSettings,
    layers,
  } = useDesignerStore();

  const canvasDimensions = useResponsiveCanvas();

  const [isDrawing, setIsDrawing] = useState(false);
  const [tempShape, setTempShape] = useState<Shape | null>(null);
  const [isPanning, setIsPanning] = useState(false);
  const [isSpacePressed, setIsSpacePressed] = useState(false);
  const [measurePoints, setMeasurePoints] = useState<{ x: number; y: number }[]>([]);
  const startPosRef = useRef<{ x: number; y: number } | null>(null);
  const stageRef = useRef<Konva.Stage>(null);
  const transformerRef = useRef<Konva.Transformer>(null);
  const shapeRefs = useRef<Map<string, Konva.Node>>(new Map());

  // Get minimum dimension based on current measurement system
  const minDimension = getMinDimensionPixels(viewSettings.measurementSystem);

  // Update transformer when selection changes
  useEffect(() => {
    if (!transformerRef.current) return;

    if (selectedShapeIds.length === 1) {
      const selectedNode = shapeRefs.current.get(selectedShapeIds[0]);
      if (selectedNode) {
        transformerRef.current.nodes([selectedNode]);
        transformerRef.current.getLayer()?.batchDraw();
      }
    } else {
      transformerRef.current.nodes([]);
    }
  }, [selectedShapeIds]);

  // Clear measurement points when switching tools
  useEffect(() => {
    if (currentTool !== 'measure') {
      setMeasurePoints([]);
    }
  }, [currentTool]);

  // Handle keyboard for space panning
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.code === 'Space' && !e.repeat) {
        setIsSpacePressed(true);
        e.preventDefault();
      }
    };

    const handleKeyUp = (e: KeyboardEvent) => {
      if (e.code === 'Space') {
        setIsSpacePressed(false);
        setIsPanning(false);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    window.addEventListener('keyup', handleKeyUp);

    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('keyup', handleKeyUp);
    };
  }, []);

  // Handle zoom with mouse wheel
  const handleWheel = (e: any) => {
    e.evt.preventDefault();

    const stage = stageRef.current;
    if (!stage) return;

    const oldScale = viewSettings.zoom;
    const pointerPos = stage.getPointerPosition();
    if (!pointerPos) return;

    const mousePointTo = {
      x: (pointerPos.x - viewSettings.panX) / oldScale,
      y: (pointerPos.y - viewSettings.panY) / oldScale,
    };

    const direction = e.evt.deltaY > 0 ? -1 : 1;
    const scaleBy = 1.05;
    const newScale = direction > 0 ? oldScale * scaleBy : oldScale / scaleBy;

    // Limit zoom between 0.1x and 5x
    const clampedScale = Math.max(0.1, Math.min(5, newScale));

    const newPos = {
      x: pointerPos.x - mousePointTo.x * clampedScale,
      y: pointerPos.y - mousePointTo.y * clampedScale,
    };

    updateViewSettings({
      zoom: clampedScale,
      panX: newPos.x,
      panY: newPos.y,
    });
  };

  const handleStageMouseDown = (e: any) => {
    const stage = e.target.getStage();
    const pointerPos = stage.getPointerPosition();

    if (!pointerPos) return;

    // Handle panning with space or middle mouse button
    if (isSpacePressed || e.evt.button === 1) {
      setIsPanning(true);
      startPosRef.current = {
        x: pointerPos.x - viewSettings.panX,
        y: pointerPos.y - viewSettings.panY,
      };
      return;
    }

    if (currentTool === 'select') {
      // Check if clicking on a shape
      const clickedShape = shapes.find((s) => isPointInShape(pointerPos, s));

      if (clickedShape) {
        selectShape(clickedShape.id, e.evt.shiftKey);
      } else {
        deselectAll();
      }
    } else if (currentTool === 'measure') {
      // Handle measure tool clicks
      const snappedX = snapToGrid(pointerPos.x, viewSettings.gridSize, viewSettings.snapToGrid);
      const snappedY = snapToGrid(pointerPos.y, viewSettings.gridSize, viewSettings.snapToGrid);

      if (measurePoints.length === 0) {
        // First click - set start point
        setMeasurePoints([{ x: snappedX, y: snappedY }]);
      } else if (measurePoints.length === 1) {
        // Second click - set end point
        setMeasurePoints([...measurePoints, { x: snappedX, y: snappedY }]);
      } else {
        // Third click - reset and start new measurement
        setMeasurePoints([{ x: snappedX, y: snappedY }]);
      }
    } else {
      // Start drawing
      const snappedX = snapToGrid(pointerPos.x, viewSettings.gridSize, viewSettings.snapToGrid);
      const snappedY = snapToGrid(pointerPos.y, viewSettings.gridSize, viewSettings.snapToGrid);

      startPosRef.current = { x: snappedX, y: snappedY };
      setIsDrawing(true);

      const baseShape = {
        id: generateShapeId(),
        x: snappedX,
        y: snappedY,
        color: currentTool === 'room' ? '#e5e7eb' : '#3b82f6',
        height3D: currentTool === 'room' ? 3 : 0.8,
        visible: true,
      };

      if (currentTool === 'circle') {
        setTempShape({
          ...baseShape,
          type: 'circle',
          radius: 0,
        } as CircleShape);
      } else if (currentTool === 'lshape') {
        setTempShape({
          ...baseShape,
          type: 'lshape',
          width: 0,
          height: 0,
          cutWidth: 0,
          cutHeight: 0,
        } as LShape);
      } else {
        setTempShape({
          ...baseShape,
          type: currentTool,
          width: 0,
          height: 0,
        } as RectangleShape);
      }
    }
  };

  const handleStageMouseMove = (e: any) => {
    const stage = e.target.getStage();
    const pointerPos = stage.getPointerPosition();
    if (!pointerPos) return;

    // Handle panning
    if (isPanning && startPosRef.current) {
      updateViewSettings({
        panX: pointerPos.x - startPosRef.current.x,
        panY: pointerPos.y - startPosRef.current.y,
      });
      return;
    }

    if (!isDrawing || !tempShape || !startPosRef.current) return;

    const snappedX = snapToGrid(pointerPos.x, viewSettings.gridSize, viewSettings.snapToGrid);
    const snappedY = snapToGrid(pointerPos.y, viewSettings.gridSize, viewSettings.snapToGrid);

    if (tempShape.type === 'circle') {
      const dx = snappedX - startPosRef.current.x;
      const dy = snappedY - startPosRef.current.y;
      const radius = Math.max(minDimension, Math.sqrt(dx * dx + dy * dy));
      setTempShape({
        ...tempShape,
        radius,
      } as CircleShape);
    } else if (tempShape.type === 'lshape') {
      const width = Math.max(minDimension * 2, snappedX - startPosRef.current.x);
      const height = Math.max(minDimension * 2, snappedY - startPosRef.current.y);
      setTempShape({
        ...tempShape,
        width,
        height,
        cutWidth: width * 0.4,
        cutHeight: height * 0.4,
      } as LShape);
    } else {
      const width = Math.max(minDimension, snappedX - startPosRef.current.x);
      const height = Math.max(minDimension, snappedY - startPosRef.current.y);
      setTempShape({
        ...tempShape,
        width,
        height,
      } as RectangleShape);
    }
  };

  const handleStageMouseUp = () => {
    // Reset panning
    if (isPanning) {
      setIsPanning(false);
      startPosRef.current = null;
      return;
    }

    if (isDrawing && tempShape) {
      // Only add shape if it has meaningful dimensions
      let shouldAddShape = false;

      if (tempShape.type === 'circle') {
        const circleShape = tempShape as CircleShape;
        shouldAddShape = circleShape.radius > 20;
      } else if (tempShape.type === 'lshape') {
        const lShape = tempShape as LShape;
        shouldAddShape = lShape.width > 40 && lShape.height > 40;
      } else {
        const rectShape = tempShape as RectangleShape;
        shouldAddShape = rectShape.width > 20 && rectShape.height > 20;
      }

      if (shouldAddShape) {
        addShape(tempShape);
      }

      setTempShape(null);
      setIsDrawing(false);
      startPosRef.current = null;
    }
  };

  const handleShapeDragEnd = (shapeId: string, e: any) => {
    const node = e.target;
    updateShape(shapeId, {
      x: snapToGrid(node.x(), viewSettings.gridSize, viewSettings.snapToGrid),
      y: snapToGrid(node.y(), viewSettings.gridSize, viewSettings.snapToGrid),
    });
  };

  const renderGrid = () => {
    if (!viewSettings.showGrid) return null;

    const gridLines = [];
    const gridSize = viewSettings.gridSize;

    // Vertical lines
    for (let i = 0; i <= canvasDimensions.width / gridSize; i++) {
      gridLines.push(
        <Line
          key={`v-${i}`}
          points={[i * gridSize, 0, i * gridSize, canvasDimensions.height]}
          stroke="#e0e0e0"
          strokeWidth={0.5}
        />
      );
    }

    // Horizontal lines
    for (let i = 0; i <= canvasDimensions.height / gridSize; i++) {
      gridLines.push(
        <Line
          key={`h-${i}`}
          points={[0, i * gridSize, canvasDimensions.width, i * gridSize]}
          stroke="#e0e0e0"
          strokeWidth={0.5}
        />
      );
    }

    return gridLines;
  };

  const renderShape = (shape: Shape, isSelected: boolean) => {
    const layer = layers.find((l) => l.shapeIds.includes(shape.id));
    if (layer && !layer.visible) return null;

    const commonProps = {
      draggable: currentTool === 'select' && !layer?.locked,
      onClick: () => currentTool === 'select' && selectShape(shape.id, false),
      onDragEnd: (e: any) => handleShapeDragEnd(shape.id, e),
      onTransformEnd: (e: any) => {
        const node = e.target;
        const scaleX = node.scaleX();
        const scaleY = node.scaleY();

        // Reset scale and apply to dimensions
        node.scaleX(1);
        node.scaleY(1);

        if (shape.type === 'circle') {
          const circleShape = shape as CircleShape;
          const newRadius = Math.max(minDimension, circleShape.radius * scaleX);
          updateShape(shape.id, {
            x: node.x(),
            y: node.y(),
            radius: newRadius,
            rotation: node.rotation(),
          });
        } else {
          const rectShape = shape as RectangleShape;
          updateShape(shape.id, {
            x: node.x(),
            y: node.y(),
            width: Math.max(minDimension, rectShape.width * scaleX),
            height: Math.max(minDimension, rectShape.height * scaleY),
            rotation: node.rotation(),
          });
        }
      },
      ref: (node: any) => {
        if (node) {
          shapeRefs.current.set(shape.id, node);
        } else {
          shapeRefs.current.delete(shape.id);
        }
      },
      stroke: isSelected ? '#ef4444' : '#1e40af',
      strokeWidth: isSelected ? 3 : 2,
      fill: viewSettings.showFill ? shape.color : undefined,
      rotation: shape.rotation || 0,
    };

    if (shape.type === 'circle') {
      const circleShape = shape as CircleShape;
      return (
        <Group key={shape.id}>
          <Circle
            {...commonProps}
            x={circleShape.x + circleShape.radius}
            y={circleShape.y + circleShape.radius}
            radius={circleShape.radius}
          />
          {viewSettings.showMeasurements && (
            <Text
              x={circleShape.x + circleShape.radius}
              y={circleShape.y + circleShape.radius}
              text={`⌀ ${convertToDisplayUnit(circleShape.radius * 2, viewSettings.measurementSystem)}${getUnitLabel(viewSettings.measurementSystem)}`}
              fontSize={12}
              fill="#000"
              align="center"
              offsetX={30}
            />
          )}
        </Group>
      );
    } else if (shape.type === 'lshape') {
      const lShape = shape as LShape;
      const points = [
        0,
        0,
        lShape.width,
        0,
        lShape.width,
        lShape.cutHeight,
        lShape.width - lShape.cutWidth,
        lShape.cutHeight,
        lShape.width - lShape.cutWidth,
        lShape.height,
        0,
        lShape.height,
      ];

      return (
        <Group key={shape.id}>
          <Line
            {...commonProps}
            x={lShape.x}
            y={lShape.y}
            points={points}
            closed
          />
          {viewSettings.showMeasurements && (
            <>
              <Text
                x={lShape.x + lShape.width / 2}
                y={lShape.y - 15}
                text={`${convertToDisplayUnit(lShape.width, viewSettings.measurementSystem)}${getUnitLabel(viewSettings.measurementSystem)}`}
                fontSize={12}
                fill="#000"
                align="center"
                verticalAlign="middle"
              />
              <Text
                x={lShape.x - 15}
                y={lShape.y + lShape.height / 2}
                text={`${convertToDisplayUnit(lShape.height, viewSettings.measurementSystem)}${getUnitLabel(viewSettings.measurementSystem)}`}
                fontSize={12}
                fill="#000"
                align="center"
                verticalAlign="middle"
                rotation={-90}
              />
            </>
          )}
        </Group>
      );
    } else {
      const rectShape = shape as RectangleShape;
      return (
        <Group key={shape.id}>
          <Rect
            {...commonProps}
            x={rectShape.x}
            y={rectShape.y}
            width={rectShape.width}
            height={rectShape.height}
          />
          {viewSettings.showMeasurements && (
            <>
              <Text
                x={rectShape.x + rectShape.width / 2}
                y={rectShape.y - 15}
                text={`${convertToDisplayUnit(rectShape.width, viewSettings.measurementSystem)}${getUnitLabel(viewSettings.measurementSystem)}`}
                fontSize={12}
                fill="#000"
                align="center"
                verticalAlign="middle"
              />
              <Text
                x={rectShape.x - 15}
                y={rectShape.y + rectShape.height / 2}
                text={`${convertToDisplayUnit(rectShape.height, viewSettings.measurementSystem)}${getUnitLabel(viewSettings.measurementSystem)}`}
                fontSize={12}
                fill="#000"
                align="center"
                verticalAlign="middle"
                rotation={-90}
              />
            </>
          )}
        </Group>
      );
    }
  };

  const renderMeasurement = () => {
    if (measurePoints.length === 0) return null;

    const startPoint = measurePoints[0];

    if (measurePoints.length === 1) {
      // Show only start point
      return (
        <>
          <Circle
            x={startPoint.x}
            y={startPoint.y}
            radius={5}
            fill="#ef4444"
            stroke="#991b1b"
            strokeWidth={2}
          />
          <Text
            x={startPoint.x + 10}
            y={startPoint.y - 10}
            text="Click to set end point"
            fontSize={12}
            fill="#000"
            padding={4}
            backgroundColor="#fff"
          />
        </>
      );
    }

    // Show measurement line with distance
    const endPoint = measurePoints[1];
    const dx = endPoint.x - startPoint.x;
    const dy = endPoint.y - startPoint.y;
    const distance = Math.sqrt(dx * dx + dy * dy);
    const midX = (startPoint.x + endPoint.x) / 2;
    const midY = (startPoint.y + endPoint.y) / 2;

    return (
      <>
        {/* Measurement line */}
        <Line
          points={[startPoint.x, startPoint.y, endPoint.x, endPoint.y]}
          stroke="#ef4444"
          strokeWidth={2}
          dash={[5, 5]}
        />

        {/* Start point */}
        <Circle
          x={startPoint.x}
          y={startPoint.y}
          radius={5}
          fill="#ef4444"
          stroke="#991b1b"
          strokeWidth={2}
        />

        {/* End point */}
        <Circle
          x={endPoint.x}
          y={endPoint.y}
          radius={5}
          fill="#ef4444"
          stroke="#991b1b"
          strokeWidth={2}
        />

        {/* Distance label */}
        <Text
          x={midX}
          y={midY - 20}
          text={`${convertToDisplayUnit(distance, viewSettings.measurementSystem)}${getUnitLabel(viewSettings.measurementSystem)}`}
          fontSize={14}
          fontStyle="bold"
          fill="#000"
          padding={6}
          align="center"
          offsetX={40}
        />

        {/* Helper text */}
        <Text
          x={endPoint.x + 10}
          y={endPoint.y + 10}
          text="Click to start new measurement"
          fontSize={11}
          fill="#666"
          padding={4}
        />
      </>
    );
  };

  return (
    <div className="flex-1 bg-gray-100 flex items-center justify-center relative canvas-container">
      <Stage
        ref={stageRef}
        width={canvasDimensions.width}
        height={canvasDimensions.height}
        scaleX={viewSettings.zoom}
        scaleY={viewSettings.zoom}
        x={viewSettings.panX}
        y={viewSettings.panY}
        onMouseDown={handleStageMouseDown}
        onMouseMove={handleStageMouseMove}
        onMouseUp={handleStageMouseUp}
        onWheel={handleWheel}
        style={{
          cursor: isPanning ? 'grabbing' : (isSpacePressed ? 'grab' : 'default'),
          transition: 'cursor 150ms ease'
        }}
        className="bg-white border border-gray-300 shadow-lg"
      >
        <Layer>
          {renderGrid()}
          {shapes.map((shape) => renderShape(shape, selectedShapeIds.includes(shape.id)))}
          {tempShape && renderShape(tempShape, false)}
          {renderMeasurement()}
          <Transformer
            ref={transformerRef}
            boundBoxFunc={(oldBox, newBox) => {
              // Limit resize to minimum size
              if (newBox.width < 20 || newBox.height < 20) {
                return oldBox;
              }
              return newBox;
            }}
            enabledAnchors={[
              'top-left',
              'top-center',
              'top-right',
              'middle-right',
              'middle-left',
              'bottom-left',
              'bottom-center',
              'bottom-right',
            ]}
            rotateEnabled={true}
            borderStroke="#3b82f6"
            borderStrokeWidth={2}
            anchorFill="#3b82f6"
            anchorStroke="#1e40af"
            anchorSize={8}
            anchorCornerRadius={2}
          />
        </Layer>
      </Stage>

      {/* Zoom indicator */}
      <div className="absolute bottom-4 left-4 bg-white/90 backdrop-blur px-3 py-1 rounded shadow-md text-sm font-medium">
        {Math.round(viewSettings.zoom * 100)}%
      </div>
    </div>
  );
}
