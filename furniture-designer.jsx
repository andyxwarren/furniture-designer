import React, { useState, useRef, useEffect } from 'react';
import * as THREE from 'three';

const FurnitureDesigner = () => {
  // State management
  const [shapes, setShapes] = useState([]);
  const [selectedShape, setSelectedShape] = useState(null);
  const [isDragging, setIsDragging] = useState(false);
  const [isResizing, setIsResizing] = useState(false);
  const [resizeHandle, setResizeHandle] = useState(null);
  const [dragOffset, setDragOffset] = useState({ x: 0, y: 0 });
  const [currentTool, setCurrentTool] = useState('select');
  const [measurementSystem, setMeasurementSystem] = useState('metric');
  const [snapToGrid, setSnapToGrid] = useState(true);
  const [snapToEdges, setSnapToEdges] = useState(true);
  const [showMeasurements, setShowMeasurements] = useState(true);
  const [view3D, setView3D] = useState(false);
  const [view3DMode, setView3DMode] = useState('perspective');
  const [drawingShape, setDrawingShape] = useState(null);
  const [shapeIdCounter, setShapeIdCounter] = useState(0);
  const [showFill, setShowFill] = useState(true);
  const [gridIncrement, setGridIncrement] = useState(20);
  const [editingMeasurement, setEditingMeasurement] = useState(null);
  const [measurementInput, setMeasurementInput] = useState('');

  const canvasRef = useRef(null);
  const canvas3DRef = useRef(null);
  const sceneRef = useRef(null);
  const cameraRef = useRef(null);
  const rendererRef = useRef(null);
  const animationFrameRef = useRef(null);
  const measurementInputRef = useRef(null);

  const PIXELS_PER_METER = 40;
  const SNAP_THRESHOLD = 15;

  // Utility functions
  const snapToGridFunc = (value) => {
    if (!snapToGrid) return value;
    return Math.round(value / gridIncrement) * gridIncrement;
  };

  const convertToDisplayUnit = (pixels) => {
    const meters = pixels / PIXELS_PER_METER;
    if (measurementSystem === 'metric') {
      return meters.toFixed(2);
    } else {
      const feet = meters * 3.28084;
      return feet.toFixed(2);
    }
  };

  const convertFromDisplayUnit = (value) => {
    const numValue = parseFloat(value);
    if (isNaN(numValue)) return 0;
    
    if (measurementSystem === 'metric') {
      return numValue * PIXELS_PER_METER;
    } else {
      const meters = numValue / 3.28084;
      return meters * PIXELS_PER_METER;
    }
  };

  const getUnitLabel = () => {
    return measurementSystem === 'metric' ? 'm' : 'ft';
  };

  const getMousePos = (e) => {
    const canvas = canvasRef.current;
    const rect = canvas.getBoundingClientRect();
    return {
      x: e.clientX - rect.left,
      y: e.clientY - rect.top
    };
  };

  const isPointInShape = (point, shape) => {
    if (shape.type === 'circle') {
      const dx = point.x - (shape.x + shape.radius);
      const dy = point.y - (shape.y + shape.radius);
      return Math.sqrt(dx * dx + dy * dy) <= shape.radius;
    } else if (shape.type === 'lshape') {
      const { x, y, width, height, cutWidth, cutHeight } = shape;
      const inMainRect = point.x >= x && point.x <= x + width && 
                        point.y >= y && point.y <= y + height;
      const inCutout = point.x >= x + width - cutWidth && point.x <= x + width &&
                      point.y >= y && point.y <= y + cutHeight;
      return inMainRect && !inCutout;
    } else {
      return point.x >= shape.x && point.x <= shape.x + shape.width &&
             point.y >= shape.y && point.y <= shape.y + shape.height;
    }
  };

  const isPointInMeasurement = (point, shape) => {
    if (!showMeasurements || shape.type === 'circle') return null;

    const padding = 15;
    
    // Width measurement area (top)
    const widthX = shape.x + shape.width / 2;
    const widthY = shape.y - 10;
    if (Math.abs(point.x - widthX) < 40 && Math.abs(point.y - widthY) < padding) {
      return { type: 'width', shape };
    }

    // Height measurement area (left)
    const heightX = shape.x - 15;
    const heightY = shape.y + shape.height / 2;
    if (Math.abs(point.x - heightX) < padding && Math.abs(point.y - heightY) < 40) {
      return { type: 'height', shape };
    }

    return null;
  };

  const getResizeHandle = (point, shape) => {
    const handleSize = 8;
    if (shape.type === 'circle') {
      const radius = shape.radius;
      const centerX = shape.x + radius;
      const centerY = shape.y + radius;
      const handles = [
        { x: centerX + radius, y: centerY, type: 'e' },
        { x: centerX - radius, y: centerY, type: 'w' },
        { x: centerX, y: centerY + radius, type: 's' },
        { x: centerX, y: centerY - radius, type: 'n' }
      ];
      for (const handle of handles) {
        if (Math.abs(point.x - handle.x) < handleSize && 
            Math.abs(point.y - handle.y) < handleSize) {
          return handle.type;
        }
      }
    } else {
      const handles = [
        { x: shape.x, y: shape.y, type: 'nw' },
        { x: shape.x + shape.width, y: shape.y, type: 'ne' },
        { x: shape.x, y: shape.y + shape.height, type: 'sw' },
        { x: shape.x + shape.width, y: shape.y + shape.height, type: 'se' },
        { x: shape.x + shape.width / 2, y: shape.y, type: 'n' },
        { x: shape.x + shape.width / 2, y: shape.y + shape.height, type: 's' },
        { x: shape.x, y: shape.y + shape.height / 2, type: 'w' },
        { x: shape.x + shape.width, y: shape.y + shape.height / 2, type: 'e' }
      ];
      for (const handle of handles) {
        if (Math.abs(point.x - handle.x) < handleSize && 
            Math.abs(point.y - handle.y) < handleSize) {
          return handle.type;
        }
      }
    }
    return null;
  };

  const snapToEdgesFunc = (shape, shapes) => {
    if (!snapToEdges) return shape;

    let snappedX = shape.x;
    let snappedY = shape.y;

    const shapeRight = shape.x + (shape.width || shape.radius * 2);
    const shapeBottom = shape.y + (shape.height || shape.radius * 2);

    shapes.forEach(other => {
      if (other.id === shape.id) return;

      const otherRight = other.x + (other.width || other.radius * 2);
      const otherBottom = other.y + (other.height || other.radius * 2);

      // Snap left edge to right edge
      if (Math.abs(shape.x - otherRight) < SNAP_THRESHOLD) {
        snappedX = otherRight;
      }
      // Snap right edge to left edge
      if (Math.abs(shapeRight - other.x) < SNAP_THRESHOLD) {
        snappedX = other.x - (shape.width || shape.radius * 2);
      }
      // Snap left edge to left edge
      if (Math.abs(shape.x - other.x) < SNAP_THRESHOLD) {
        snappedX = other.x;
      }
      // Snap right edge to right edge
      if (Math.abs(shapeRight - otherRight) < SNAP_THRESHOLD) {
        snappedX = otherRight - (shape.width || shape.radius * 2);
      }

      // Snap top edge to bottom edge
      if (Math.abs(shape.y - otherBottom) < SNAP_THRESHOLD) {
        snappedY = otherBottom;
      }
      // Snap bottom edge to top edge
      if (Math.abs(shapeBottom - other.y) < SNAP_THRESHOLD) {
        snappedY = other.y - (shape.height || shape.radius * 2);
      }
      // Snap top edge to top edge
      if (Math.abs(shape.y - other.y) < SNAP_THRESHOLD) {
        snappedY = other.y;
      }
      // Snap bottom edge to bottom edge
      if (Math.abs(shapeBottom - otherBottom) < SNAP_THRESHOLD) {
        snappedY = otherBottom - (shape.height || shape.radius * 2);
      }
    });

    return { ...shape, x: snappedX, y: snappedY };
  };

  // Drawing functions
  const drawGrid = (ctx, canvas) => {
    ctx.strokeStyle = '#e0e0e0';
    ctx.lineWidth = 0.5;

    for (let x = 0; x <= canvas.width; x += gridIncrement) {
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, canvas.height);
      ctx.stroke();
    }

    for (let y = 0; y <= canvas.height; y += gridIncrement) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(canvas.width, y);
      ctx.stroke();
    }
  };

  const drawShape = (ctx, shape, isSelected) => {
    // Set styles
    if (showFill) {
      ctx.fillStyle = shape.color || '#3b82f6';
    }
    ctx.strokeStyle = isSelected ? '#ef4444' : '#1e40af';
    ctx.lineWidth = isSelected ? 3 : 2;

    if (shape.type === 'rectangle' || shape.type === 'room') {
      if (showFill) {
        ctx.fillRect(shape.x, shape.y, shape.width, shape.height);
      }
      ctx.strokeRect(shape.x, shape.y, shape.width, shape.height);
    } else if (shape.type === 'circle') {
      ctx.beginPath();
      ctx.arc(shape.x + shape.radius, shape.y + shape.radius, shape.radius, 0, Math.PI * 2);
      if (showFill) {
        ctx.fill();
      }
      ctx.stroke();
    } else if (shape.type === 'lshape') {
      ctx.beginPath();
      ctx.moveTo(shape.x, shape.y);
      ctx.lineTo(shape.x + shape.width, shape.y);
      ctx.lineTo(shape.x + shape.width, shape.y + shape.cutHeight);
      ctx.lineTo(shape.x + shape.width - shape.cutWidth, shape.y + shape.cutHeight);
      ctx.lineTo(shape.x + shape.width - shape.cutWidth, shape.y + shape.height);
      ctx.lineTo(shape.x, shape.y + shape.height);
      ctx.closePath();
      if (showFill) {
        ctx.fill();
      }
      ctx.stroke();
    }

    // Draw measurements
    if (showMeasurements && shape.type !== 'circle') {
      const isEditing = editingMeasurement && editingMeasurement.shape.id === shape.id;
      
      ctx.fillStyle = '#000';
      ctx.font = '12px Arial';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';

      // Width measurement (top)
      const widthX = shape.x + shape.width / 2;
      const widthY = shape.y - 10;
      
      if (isEditing && editingMeasurement.type === 'width') {
        // Draw background for editing
        ctx.fillStyle = '#fff';
        ctx.fillRect(widthX - 30, widthY - 10, 60, 20);
        ctx.strokeStyle = '#3b82f6';
        ctx.strokeRect(widthX - 30, widthY - 10, 60, 20);
      } else {
        // Draw measurement text with background
        const widthText = `${convertToDisplayUnit(shape.width)}${getUnitLabel()}`;
        const textWidth = ctx.measureText(widthText).width;
        ctx.fillStyle = 'rgba(255, 255, 255, 0.8)';
        ctx.fillRect(widthX - textWidth / 2 - 3, widthY - 8, textWidth + 6, 16);
        ctx.fillStyle = '#000';
        ctx.fillText(widthText, widthX, widthY);
        
        // Draw clickable indicator on hover
        if (isSelected) {
          ctx.strokeStyle = '#3b82f6';
          ctx.lineWidth = 1;
          ctx.strokeRect(widthX - textWidth / 2 - 5, widthY - 10, textWidth + 10, 20);
        }
      }

      // Height measurement (left)
      const heightX = shape.x - 15;
      const heightY = shape.y + shape.height / 2;
      
      ctx.save();
      ctx.translate(heightX, heightY);
      ctx.rotate(-Math.PI / 2);
      
      if (isEditing && editingMeasurement.type === 'height') {
        // Draw background for editing
        ctx.fillStyle = '#fff';
        ctx.fillRect(-30, -10, 60, 20);
        ctx.strokeStyle = '#3b82f6';
        ctx.strokeRect(-30, -10, 60, 20);
      } else {
        // Draw measurement text with background
        const heightText = `${convertToDisplayUnit(shape.height)}${getUnitLabel()}`;
        const textWidth = ctx.measureText(heightText).width;
        ctx.fillStyle = 'rgba(255, 255, 255, 0.8)';
        ctx.fillRect(-textWidth / 2 - 3, -8, textWidth + 6, 16);
        ctx.fillStyle = '#000';
        ctx.fillText(heightText, 0, 0);
        
        // Draw clickable indicator on hover
        if (isSelected) {
          ctx.strokeStyle = '#3b82f6';
          ctx.lineWidth = 1;
          ctx.strokeRect(-textWidth / 2 - 5, -10, textWidth + 10, 20);
        }
      }
      
      ctx.restore();
    } else if (showMeasurements && shape.type === 'circle') {
      ctx.fillStyle = '#000';
      ctx.font = '12px Arial';
      ctx.textAlign = 'center';
      const diameterText = `⌀ ${convertToDisplayUnit(shape.radius * 2)}${getUnitLabel()}`;
      
      // Background
      const textWidth = ctx.measureText(diameterText).width;
      ctx.fillStyle = 'rgba(255, 255, 255, 0.8)';
      ctx.fillRect(shape.x + shape.radius - textWidth / 2 - 3, shape.y + shape.radius - 8, textWidth + 6, 16);
      ctx.fillStyle = '#000';
      ctx.fillText(diameterText, shape.x + shape.radius, shape.y + shape.radius);
    }

    // Draw resize handles
    if (isSelected) {
      ctx.fillStyle = '#ef4444';
      const handleSize = 8;

      if (shape.type === 'circle') {
        const centerX = shape.x + shape.radius;
        const centerY = shape.y + shape.radius;
        const handles = [
          { x: centerX + shape.radius, y: centerY },
          { x: centerX - shape.radius, y: centerY },
          { x: centerX, y: centerY + shape.radius },
          { x: centerX, y: centerY - shape.radius }
        ];
        handles.forEach(handle => {
          ctx.fillRect(handle.x - handleSize / 2, handle.y - handleSize / 2, handleSize, handleSize);
        });
      } else {
        const handles = [
          { x: shape.x, y: shape.y },
          { x: shape.x + shape.width, y: shape.y },
          { x: shape.x, y: shape.y + shape.height },
          { x: shape.x + shape.width, y: shape.y + shape.height },
          { x: shape.x + shape.width / 2, y: shape.y },
          { x: shape.x + shape.width / 2, y: shape.y + shape.height },
          { x: shape.x, y: shape.y + shape.height / 2 },
          { x: shape.x + shape.width, y: shape.y + shape.height / 2 }
        ];
        handles.forEach(handle => {
          ctx.fillRect(handle.x - handleSize / 2, handle.y - handleSize / 2, handleSize, handleSize);
        });
      }
    }
  };

  const draw2D = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    // Draw grid
    drawGrid(ctx, canvas);

    // Draw all shapes
    shapes.forEach(shape => {
      drawShape(ctx, shape, selectedShape && selectedShape.id === shape.id);
    });

    // Draw shape being created
    if (drawingShape) {
      drawShape(ctx, drawingShape, false);
    }
  };

  // 3D rendering
  const init3D = () => {
    const canvas = canvas3DRef.current;
    if (!canvas) return;

    // Scene
    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0xf0f0f0);
    sceneRef.current = scene;

    // Camera
    const camera = new THREE.PerspectiveCamera(
      75,
      canvas.clientWidth / canvas.clientHeight,
      0.1,
      1000
    );
    camera.position.set(10, 10, 10);
    camera.lookAt(0, 0, 0);
    cameraRef.current = camera;

    // Renderer
    const renderer = new THREE.WebGLRenderer({ canvas, antialias: true });
    renderer.setSize(canvas.clientWidth, canvas.clientHeight);
    rendererRef.current = renderer;

    // Lights
    const ambientLight = new THREE.AmbientLight(0xffffff, 0.6);
    scene.add(ambientLight);

    const directionalLight = new THREE.DirectionalLight(0xffffff, 0.8);
    directionalLight.position.set(10, 20, 10);
    scene.add(directionalLight);

    // Grid helper
    const gridHelper = new THREE.GridHelper(20, 20);
    scene.add(gridHelper);

    // Axes helper
    const axesHelper = new THREE.AxesHelper(5);
    scene.add(axesHelper);
  };

  const update3DView = () => {
    const scene = sceneRef.current;
    const camera = cameraRef.current;
    if (!scene || !camera) return;

    // Clear previous meshes (except lights, grid, and axes)
    const objectsToRemove = [];
    scene.children.forEach(child => {
      if (child.isMesh) {
        objectsToRemove.push(child);
      }
    });
    objectsToRemove.forEach(obj => scene.remove(obj));

    // Add shapes to 3D scene
    shapes.forEach(shape => {
      let geometry, material, mesh;

      const scaleX = (shape.width || shape.radius * 2) / PIXELS_PER_METER;
      const scaleZ = (shape.height || shape.radius * 2) / PIXELS_PER_METER;
      const height = (shape.height3D || 1) / 1;

      const posX = (shape.x + (shape.width || shape.radius * 2) / 2) / PIXELS_PER_METER - 5;
      const posZ = (shape.y + (shape.height || shape.radius * 2) / 2) / PIXELS_PER_METER - 5;

      if (shape.type === 'circle') {
        geometry = new THREE.CylinderGeometry(
          shape.radius / PIXELS_PER_METER,
          shape.radius / PIXELS_PER_METER,
          height,
          32
        );
        material = new THREE.MeshPhongMaterial({
          color: shape.color || 0x3b82f6,
          transparent: true,
          opacity: 0.8
        });
        mesh = new THREE.Mesh(geometry, material);
        mesh.position.set(posX, height / 2, posZ);
      } else {
        geometry = new THREE.BoxGeometry(scaleX, height, scaleZ);
        material = new THREE.MeshPhongMaterial({
          color: shape.color || 0x3b82f6,
          transparent: true,
          opacity: 0.8
        });
        mesh = new THREE.Mesh(geometry, material);
        mesh.position.set(posX, height / 2, posZ);
      }

      // Add wireframe
      const edges = new THREE.EdgesGeometry(geometry);
      const lineMaterial = new THREE.LineBasicMaterial({ color: 0x000000 });
      const wireframe = new THREE.LineSegments(edges, lineMaterial);
      mesh.add(wireframe);

      scene.add(mesh);
    });

    // Update camera position based on view mode
    if (view3DMode === 'top') {
      camera.position.set(0, 15, 0);
      camera.lookAt(0, 0, 0);
    } else if (view3DMode === 'side') {
      camera.position.set(15, 5, 0);
      camera.lookAt(0, 0, 0);
    } else if (view3DMode === 'front') {
      camera.position.set(0, 5, 15);
      camera.lookAt(0, 0, 0);
    }
  };

  const animate3D = () => {
    if (!view3D) return;

    const renderer = rendererRef.current;
    const scene = sceneRef.current;
    const camera = cameraRef.current;

    if (renderer && scene && camera) {
      renderer.render(scene, camera);
    }

    animationFrameRef.current = requestAnimationFrame(animate3D);
  };

  // Event handlers
  const handleMouseDown = (e) => {
    const pos = getMousePos(e);

    if (currentTool === 'select') {
      // Check for measurement click
      if (selectedShape) {
        const measurement = isPointInMeasurement(pos, selectedShape);
        if (measurement) {
          setEditingMeasurement(measurement);
          const currentValue = measurement.type === 'width' 
            ? convertToDisplayUnit(selectedShape.width)
            : convertToDisplayUnit(selectedShape.height);
          setMeasurementInput(currentValue);
          setTimeout(() => measurementInputRef.current?.focus(), 0);
          return;
        }
      }

      // Check for resize handle
      if (selectedShape) {
        const handle = getResizeHandle(pos, selectedShape);
        if (handle) {
          setIsResizing(true);
          setResizeHandle(handle);
          return;
        }
      }

      // Check for shape selection
      for (let i = shapes.length - 1; i >= 0; i--) {
        if (isPointInShape(pos, shapes[i])) {
          setSelectedShape(shapes[i]);
          setIsDragging(true);
          setDragOffset({
            x: pos.x - shapes[i].x,
            y: pos.y - shapes[i].y
          });
          setEditingMeasurement(null);
          return;
        }
      }

      // Deselect if clicking empty space
      setSelectedShape(null);
      setEditingMeasurement(null);
    } else {
      // Start drawing new shape
      const newId = shapeIdCounter;
      setShapeIdCounter(newId + 1);

      let newShape = {
        id: newId,
        x: snapToGridFunc(pos.x),
        y: snapToGridFunc(pos.y),
        type: currentTool,
        color: currentTool === 'room' ? '#e5e7eb' : '#3b82f6',
        height3D: currentTool === 'room' ? 3 : 0.8
      };

      if (currentTool === 'circle') {
        newShape.radius = 0;
      } else if (currentTool === 'lshape') {
        newShape.width = 0;
        newShape.height = 0;
        newShape.cutWidth = 0;
        newShape.cutHeight = 0;
      } else {
        newShape.width = 0;
        newShape.height = 0;
      }

      setDrawingShape(newShape);
      setIsResizing(true);
    }
  };

  const handleMouseMove = (e) => {
    const pos = getMousePos(e);
    const canvas = canvasRef.current;
    
    // Update cursor based on context
    if (currentTool === 'select' && selectedShape && !isDragging && !isResizing) {
      const handle = getResizeHandle(pos, selectedShape);
      const measurement = isPointInMeasurement(pos, selectedShape);
      
      if (handle) {
        const cursors = {
          'n': 'ns-resize',
          's': 'ns-resize',
          'e': 'ew-resize',
          'w': 'ew-resize',
          'ne': 'nesw-resize',
          'sw': 'nesw-resize',
          'nw': 'nwse-resize',
          'se': 'nwse-resize'
        };
        canvas.style.cursor = cursors[handle] || 'default';
      } else if (measurement) {
        canvas.style.cursor = 'text';
      } else if (isPointInShape(pos, selectedShape)) {
        canvas.style.cursor = 'move';
      } else {
        canvas.style.cursor = 'default';
      }
    } else if (currentTool !== 'select') {
      canvas.style.cursor = 'crosshair';
    } else {
      canvas.style.cursor = 'default';
    }

    if (isDragging && selectedShape) {
      let newX = pos.x - dragOffset.x;
      let newY = pos.y - dragOffset.y;

      if (snapToGrid) {
        newX = snapToGridFunc(newX);
        newY = snapToGridFunc(newY);
      }

      let updatedShape = { ...selectedShape, x: newX, y: newY };
      updatedShape = snapToEdgesFunc(updatedShape, shapes);

      setShapes(shapes.map(s => s.id === selectedShape.id ? updatedShape : s));
      setSelectedShape(updatedShape);
    } else if (isResizing && selectedShape && resizeHandle) {
      const updatedShape = { ...selectedShape };

      if (selectedShape.type === 'circle') {
        const centerX = selectedShape.x + selectedShape.radius;
        const centerY = selectedShape.y + selectedShape.radius;
        const dx = pos.x - centerX;
        const dy = pos.y - centerY;
        const newRadius = Math.max(20, Math.sqrt(dx * dx + dy * dy));
        updatedShape.radius = snapToGrid ? snapToGridFunc(newRadius) : newRadius;
        updatedShape.x = centerX - updatedShape.radius;
        updatedShape.y = centerY - updatedShape.radius;
      } else {
        const handle = resizeHandle;
        if (handle.includes('e')) {
          updatedShape.width = Math.max(20, pos.x - updatedShape.x);
          if (snapToGrid) updatedShape.width = snapToGridFunc(updatedShape.width);
        }
        if (handle.includes('w')) {
          const oldRight = updatedShape.x + updatedShape.width;
          updatedShape.x = Math.min(pos.x, oldRight - 20);
          updatedShape.width = oldRight - updatedShape.x;
          if (snapToGrid) {
            updatedShape.x = snapToGridFunc(updatedShape.x);
            updatedShape.width = oldRight - updatedShape.x;
          }
        }
        if (handle.includes('s')) {
          updatedShape.height = Math.max(20, pos.y - updatedShape.y);
          if (snapToGrid) updatedShape.height = snapToGridFunc(updatedShape.height);
        }
        if (handle.includes('n')) {
          const oldBottom = updatedShape.y + updatedShape.height;
          updatedShape.y = Math.min(pos.y, oldBottom - 20);
          updatedShape.height = oldBottom - updatedShape.y;
          if (snapToGrid) {
            updatedShape.y = snapToGridFunc(updatedShape.y);
            updatedShape.height = oldBottom - updatedShape.y;
          }
        }
      }

      setShapes(shapes.map(s => s.id === selectedShape.id ? updatedShape : s));
      setSelectedShape(updatedShape);
    } else if (isResizing && drawingShape) {
      const updatedShape = { ...drawingShape };

      if (drawingShape.type === 'circle') {
        const dx = pos.x - drawingShape.x;
        const dy = pos.y - drawingShape.y;
        updatedShape.radius = Math.max(20, Math.sqrt(dx * dx + dy * dy));
        if (snapToGrid) updatedShape.radius = snapToGridFunc(updatedShape.radius);
      } else if (drawingShape.type === 'lshape') {
        updatedShape.width = Math.max(40, pos.x - drawingShape.x);
        updatedShape.height = Math.max(40, pos.y - drawingShape.y);
        updatedShape.cutWidth = updatedShape.width * 0.4;
        updatedShape.cutHeight = updatedShape.height * 0.4;
        if (snapToGrid) {
          updatedShape.width = snapToGridFunc(updatedShape.width);
          updatedShape.height = snapToGridFunc(updatedShape.height);
          updatedShape.cutWidth = snapToGridFunc(updatedShape.cutWidth);
          updatedShape.cutHeight = snapToGridFunc(updatedShape.cutHeight);
        }
      } else {
        updatedShape.width = Math.max(20, pos.x - drawingShape.x);
        updatedShape.height = Math.max(20, pos.y - drawingShape.y);
        if (snapToGrid) {
          updatedShape.width = snapToGridFunc(updatedShape.width);
          updatedShape.height = snapToGridFunc(updatedShape.height);
        }
      }

      setDrawingShape(updatedShape);
    }
  };

  const handleMouseUp = () => {
    if (drawingShape && isResizing) {
      setShapes([...shapes, drawingShape]);
      setDrawingShape(null);
      setCurrentTool('select');
    }

    setIsDragging(false);
    setIsResizing(false);
    setResizeHandle(null);
  };

  const handleMeasurementInputChange = (e) => {
    setMeasurementInput(e.target.value);
  };

  const handleMeasurementInputSubmit = () => {
    if (!editingMeasurement || !selectedShape) return;

    const newValue = convertFromDisplayUnit(measurementInput);
    
    if (newValue > 0) {
      const updatedShape = { ...selectedShape };
      
      if (editingMeasurement.type === 'width') {
        updatedShape.width = newValue;
      } else if (editingMeasurement.type === 'height') {
        updatedShape.height = newValue;
      }

      setShapes(shapes.map(s => s.id === selectedShape.id ? updatedShape : s));
      setSelectedShape(updatedShape);
    }

    setEditingMeasurement(null);
    setMeasurementInput('');
  };

  const handleMeasurementKeyDown = (e) => {
    if (e.key === 'Enter') {
      handleMeasurementInputSubmit();
    } else if (e.key === 'Escape') {
      setEditingMeasurement(null);
      setMeasurementInput('');
    }
  };

  // Effects
  useEffect(() => {
    draw2D();
  }, [shapes, selectedShape, drawingShape, showMeasurements, snapToGrid, showFill, editingMeasurement, gridIncrement]);

  useEffect(() => {
    if (view3D) {
      init3D();
      update3DView();
      animate3D();
    }

    return () => {
      if (animationFrameRef.current) {
        cancelAnimationFrame(animationFrameRef.current);
      }
    };
  }, [view3D]);

  useEffect(() => {
    if (view3D) {
      update3DView();
    }
  }, [shapes, view3DMode, view3D]);

  // Mouse rotation for 3D view
  const [mouseDown3D, setMouseDown3D] = useState(false);
  const [mousePos3D, setMousePos3D] = useState({ x: 0, y: 0 });

  const handle3DMouseDown = (e) => {
    if (view3DMode === 'perspective') {
      setMouseDown3D(true);
      setMousePos3D({ x: e.clientX, y: e.clientY });
    }
  };

  const handle3DMouseMove = (e) => {
    if (mouseDown3D && view3DMode === 'perspective') {
      const camera = cameraRef.current;
      if (!camera) return;

      const deltaX = e.clientX - mousePos3D.x;
      const deltaY = e.clientY - mousePos3D.y;

      const radius = Math.sqrt(
        camera.position.x ** 2 + camera.position.z ** 2
      );

      const angle = Math.atan2(camera.position.z, camera.position.x);
      const newAngle = angle - deltaX * 0.01;

      camera.position.x = radius * Math.cos(newAngle);
      camera.position.z = radius * Math.sin(newAngle);
      camera.position.y = Math.max(2, camera.position.y - deltaY * 0.1);

      camera.lookAt(0, 0, 0);

      setMousePos3D({ x: e.clientX, y: e.clientY });
    }
  };

  const handle3DMouseUp = () => {
    setMouseDown3D(false);
  };

  const handleWheel3D = (e) => {
    e.preventDefault();
    const camera = cameraRef.current;
    if (!camera) return;

    const zoomSpeed = 0.1;
    const direction = e.deltaY > 0 ? 1 : -1;

    const currentDistance = Math.sqrt(
      camera.position.x ** 2 + 
      camera.position.y ** 2 + 
      camera.position.z ** 2
    );

    const newDistance = Math.max(5, Math.min(30, currentDistance + direction * zoomSpeed * currentDistance));
    const scale = newDistance / currentDistance;

    camera.position.multiplyScalar(scale);
    camera.lookAt(0, 0, 0);
  };

  return (
    <div className="flex flex-col h-screen bg-gray-100">
      {/* Toolbar */}
      <div className="bg-white shadow-md p-4 flex items-center gap-4 flex-wrap">
        <div className="flex items-center gap-2">
          <button
            onClick={() => setCurrentTool('select')}
            className={`px-4 py-2 rounded ${
              currentTool === 'select' ? 'bg-blue-500 text-white' : 'bg-gray-200 hover:bg-gray-300'
            }`}
          >
            ✋ Select
          </button>
          <button
            onClick={() => setCurrentTool('room')}
            className={`px-4 py-2 rounded ${
              currentTool === 'room' ? 'bg-blue-500 text-white' : 'bg-gray-200 hover:bg-gray-300'
            }`}
          >
            🏠 Room
          </button>
          <button
            onClick={() => setCurrentTool('rectangle')}
            className={`px-4 py-2 rounded ${
              currentTool === 'rectangle' ? 'bg-blue-500 text-white' : 'bg-gray-200 hover:bg-gray-300'
            }`}
          >
            ▭ Rectangle
          </button>
          <button
            onClick={() => setCurrentTool('circle')}
            className={`px-4 py-2 rounded ${
              currentTool === 'circle' ? 'bg-blue-500 text-white' : 'bg-gray-200 hover:bg-gray-300'
            }`}
          >
            ◯ Circle
          </button>
          <button
            onClick={() => setCurrentTool('lshape')}
            className={`px-4 py-2 rounded ${
              currentTool === 'lshape' ? 'bg-blue-500 text-white' : 'bg-gray-200 hover:bg-gray-300'
            }`}
          >
            ⌐ L-Shape
          </button>
        </div>

        <div className="h-8 w-px bg-gray-300"></div>

        <div className="flex items-center gap-2">
          <button
            onClick={() => setMeasurementSystem(measurementSystem === 'metric' ? 'imperial' : 'metric')}
            className="px-4 py-2 rounded bg-gray-200 hover:bg-gray-300"
          >
            📏 {measurementSystem === 'metric' ? 'Metric (m)' : 'Imperial (ft)'}
          </button>
        </div>

        <div className="h-8 w-px bg-gray-300"></div>

        <div className="flex items-center gap-2">
          <label className="flex items-center gap-2 cursor-pointer">
            <input
              type="checkbox"
              checked={snapToGrid}
              onChange={(e) => setSnapToGrid(e.target.checked)}
              className="w-4 h-4"
            />
            Snap to Grid
          </label>
          <label className="flex items-center gap-2 cursor-pointer">
            <input
              type="checkbox"
              checked={snapToEdges}
              onChange={(e) => setSnapToEdges(e.target.checked)}
              className="w-4 h-4"
            />
            Snap to Edges
          </label>
          <label className="flex items-center gap-2 cursor-pointer">
            <input
              type="checkbox"
              checked={showMeasurements}
              onChange={(e) => setShowMeasurements(e.target.checked)}
              className="w-4 h-4"
            />
            Measurements
          </label>
          <label className="flex items-center gap-2 cursor-pointer">
            <input
              type="checkbox"
              checked={showFill}
              onChange={(e) => setShowFill(e.target.checked)}
              className="w-4 h-4"
            />
            Fill Shapes
          </label>
        </div>

        <div className="h-8 w-px bg-gray-300"></div>

        <div className="flex items-center gap-2">
          <label className="text-sm font-medium">Grid Size:</label>
          <input
            type="number"
            min="5"
            max="100"
            step="5"
            value={gridIncrement}
            onChange={(e) => setGridIncrement(Math.max(5, parseInt(e.target.value) || 20))}
            className="w-16 px-2 py-1 border rounded"
          />
          <span className="text-sm text-gray-600">px</span>
        </div>

        <div className="h-8 w-px bg-gray-300"></div>

        <button
          onClick={() => setView3D(!view3D)}
          className={`px-4 py-2 rounded ${
            view3D ? 'bg-green-500 text-white hover:bg-green-600' : 'bg-gray-200 hover:bg-gray-300'
          }`}
        >
          {view3D ? '📐 2D View' : '🎮 3D View'}
        </button>

        {view3D && (
          <select
            value={view3DMode}
            onChange={(e) => setView3DMode(e.target.value)}
            className="px-4 py-2 rounded bg-gray-200 hover:bg-gray-300"
          >
            <option value="perspective">Perspective</option>
            <option value="top">Top View</option>
            <option value="side">Side View</option>
            <option value="front">Front View</option>
          </select>
        )}

        <div className="h-8 w-px bg-gray-300"></div>

        <button
          onClick={() => {
            setShapes([]);
            setSelectedShape(null);
            setEditingMeasurement(null);
          }}
          className="px-4 py-2 rounded bg-red-500 text-white hover:bg-red-600"
        >
          🗑️ Clear All
        </button>
      </div>

      {/* Main Content */}
      <div className="flex flex-1 overflow-hidden">
        {/* Canvas */}
        <div className="flex-1 relative">
          {!view3D ? (
            <canvas
              ref={canvasRef}
              width={1200}
              height={800}
              className="border border-gray-300 bg-white"
              onMouseDown={handleMouseDown}
              onMouseMove={handleMouseMove}
              onMouseUp={handleMouseUp}
              onMouseLeave={handleMouseUp}
            />
          ) : (
            <canvas
              ref={canvas3DRef}
              width={1200}
              height={800}
              className="border border-gray-300 bg-white"
              onMouseDown={handle3DMouseDown}
              onMouseMove={handle3DMouseMove}
              onMouseUp={handle3DMouseUp}
              onMouseLeave={handle3DMouseUp}
              onWheel={handleWheel3D}
              style={{ cursor: view3DMode === 'perspective' ? 'grab' : 'default' }}
            />
          )}
          
          {/* Floating measurement input */}
          {editingMeasurement && (
            <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 bg-white p-4 rounded-lg shadow-xl border-2 border-blue-500 z-50">
              <div className="text-sm font-medium mb-2">
                Enter {editingMeasurement.type} ({getUnitLabel()}):
              </div>
              <input
                ref={measurementInputRef}
                type="number"
                step="0.01"
                value={measurementInput}
                onChange={handleMeasurementInputChange}
                onKeyDown={handleMeasurementKeyDown}
                onBlur={handleMeasurementInputSubmit}
                className="w-32 px-3 py-2 border-2 border-blue-500 rounded focus:outline-none text-center"
              />
              <div className="text-xs text-gray-500 mt-2">
                Press Enter to apply, Esc to cancel
              </div>
            </div>
          )}
        </div>

        {/* Properties Panel */}
        {selectedShape && (
          <div className="w-64 bg-white shadow-lg p-4 overflow-y-auto">
            <h3 className="text-lg font-bold mb-4">Properties</h3>
            
            <div className="space-y-3">
              <div>
                <label className="block text-sm font-medium mb-1">Type</label>
                <div className="text-sm text-gray-600 capitalize">{selectedShape.type}</div>
              </div>

              <div>
                <label className="block text-sm font-medium mb-1">X Position (px)</label>
                <input
                  type="number"
                  value={Math.round(selectedShape.x)}
                  onChange={(e) => {
                    const updatedShape = { ...selectedShape, x: parseInt(e.target.value) || 0 };
                    setShapes(shapes.map(s => s.id === selectedShape.id ? updatedShape : s));
                    setSelectedShape(updatedShape);
                  }}
                  className="w-full px-2 py-1 border rounded"
                />
              </div>

              <div>
                <label className="block text-sm font-medium mb-1">Y Position (px)</label>
                <input
                  type="number"
                  value={Math.round(selectedShape.y)}
                  onChange={(e) => {
                    const updatedShape = { ...selectedShape, y: parseInt(e.target.value) || 0 };
                    setShapes(shapes.map(s => s.id === selectedShape.id ? updatedShape : s));
                    setSelectedShape(updatedShape);
                  }}
                  className="w-full px-2 py-1 border rounded"
                />
              </div>

              {selectedShape.type !== 'circle' && (
                <>
                  <div>
                    <label className="block text-sm font-medium mb-1">Width (px)</label>
                    <input
                      type="number"
                      value={Math.round(selectedShape.width)}
                      onChange={(e) => {
                        const updatedShape = { ...selectedShape, width: Math.max(20, parseInt(e.target.value) || 20) };
                        setShapes(shapes.map(s => s.id === selectedShape.id ? updatedShape : s));
                        setSelectedShape(updatedShape);
                      }}
                      className="w-full px-2 py-1 border rounded"
                    />
                    <div className="text-xs text-gray-500 mt-1">
                      {convertToDisplayUnit(selectedShape.width)} {getUnitLabel()}
                    </div>
                  </div>

                  <div>
                    <label className="block text-sm font-medium mb-1">Height (px)</label>
                    <input
                      type="number"
                      value={Math.round(selectedShape.height)}
                      onChange={(e) => {
                        const updatedShape = { ...selectedShape, height: Math.max(20, parseInt(e.target.value) || 20) };
                        setShapes(shapes.map(s => s.id === selectedShape.id ? updatedShape : s));
                        setSelectedShape(updatedShape);
                      }}
                      className="w-full px-2 py-1 border rounded"
                    />
                    <div className="text-xs text-gray-500 mt-1">
                      {convertToDisplayUnit(selectedShape.height)} {getUnitLabel()}
                    </div>
                  </div>
                </>
              )}

              {selectedShape.type === 'circle' && (
                <div>
                  <label className="block text-sm font-medium mb-1">Radius (px)</label>
                  <input
                    type="number"
                    value={Math.round(selectedShape.radius)}
                    onChange={(e) => {
                      const newRadius = Math.max(20, parseInt(e.target.value) || 20);
                      const centerX = selectedShape.x + selectedShape.radius;
                      const centerY = selectedShape.y + selectedShape.radius;
                      const updatedShape = {
                        ...selectedShape,
                        radius: newRadius,
                        x: centerX - newRadius,
                        y: centerY - newRadius
                      };
                      setShapes(shapes.map(s => s.id === selectedShape.id ? updatedShape : s));
                      setSelectedShape(updatedShape);
                    }}
                    className="w-full px-2 py-1 border rounded"
                  />
                  <div className="text-xs text-gray-500 mt-1">
                    Diameter: {convertToDisplayUnit(selectedShape.radius * 2)} {getUnitLabel()}
                  </div>
                </div>
              )}

              <div>
                <label className="block text-sm font-medium mb-1">3D Height ({getUnitLabel()})</label>
                <input
                  type="number"
                  step="0.1"
                  value={(selectedShape.height3D || 1).toFixed(1)}
                  onChange={(e) => {
                    const updatedShape = { ...selectedShape, height3D: Math.max(0.1, parseFloat(e.target.value) || 1) };
                    setShapes(shapes.map(s => s.id === selectedShape.id ? updatedShape : s));
                    setSelectedShape(updatedShape);
                  }}
                  className="w-full px-2 py-1 border rounded"
                />
              </div>

              <div>
                <label className="block text-sm font-medium mb-1">Color</label>
                <input
                  type="color"
                  value={selectedShape.color || '#3b82f6'}
                  onChange={(e) => {
                    const updatedShape = { ...selectedShape, color: e.target.value };
                    setShapes(shapes.map(s => s.id === selectedShape.id ? updatedShape : s));
                    setSelectedShape(updatedShape);
                  }}
                  className="w-full h-10 border rounded cursor-pointer"
                />
              </div>

              <button
                onClick={() => {
                  setShapes(shapes.filter(s => s.id !== selectedShape.id));
                  setSelectedShape(null);
                }}
                className="w-full px-4 py-2 bg-red-500 text-white rounded hover:bg-red-600 mt-4"
              >
                Delete Shape
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Instructions */}
      <div className="bg-white border-t p-3 text-sm text-gray-600">
        <strong>💡 Tips:</strong> 
        {!view3D ? (
          <span> Select a shape and drag to create it. <strong>Click measurements</strong> to edit precisely. <strong>Drag handles</strong> on edges/corners to resize. Adjust grid size for different precision levels.</span>
        ) : (
          <span> {view3DMode === 'perspective' ? 'Drag to rotate the view. Scroll to zoom in/out.' : 'Viewing from fixed camera angle. Switch to Perspective for interactive controls.'}</span>
        )}
      </div>
    </div>
  );
};

export default FurnitureDesigner;