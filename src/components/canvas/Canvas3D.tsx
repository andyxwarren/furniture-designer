import { Canvas } from '@react-three/fiber';
import { OrbitControls, Grid, PerspectiveCamera } from '@react-three/drei';
import { useDesignerStore } from '@/store/useDesignerStore';
import type { Shape, CircleShape, RectangleShape } from '@/types/shapes';
import { PIXELS_PER_METER } from '@/utils/measurements';

function Shape3D({ shape }: { shape: Shape }) {
  if (shape.type === 'circle') {
    const circleShape = shape as CircleShape;
    const radius = circleShape.radius / PIXELS_PER_METER;
    const height = shape.height3D || 1;
    const posX = (circleShape.x + circleShape.radius) / PIXELS_PER_METER - 5;
    const posZ = (circleShape.y + circleShape.radius) / PIXELS_PER_METER - 5;

    return (
      <mesh position={[posX, height / 2, posZ]}>
        <cylinderGeometry args={[radius, radius, height, 32]} />
        <meshStandardMaterial
          color={shape.color || '#3b82f6'}
          transparent
          opacity={0.8}
        />
      </mesh>
    );
  } else {
    const rectShape = shape as RectangleShape;
    const scaleX = rectShape.width / PIXELS_PER_METER;
    const scaleZ = rectShape.height / PIXELS_PER_METER;
    const height = shape.height3D || 1;
    const posX = (rectShape.x + rectShape.width / 2) / PIXELS_PER_METER - 5;
    const posZ = (rectShape.y + rectShape.height / 2) / PIXELS_PER_METER - 5;

    return (
      <mesh position={[posX, height / 2, posZ]} rotation={[0, ((shape.rotation || 0) * Math.PI) / 180, 0]}>
        <boxGeometry args={[scaleX, height, scaleZ]} />
        <meshStandardMaterial
          color={shape.color || '#3b82f6'}
          transparent
          opacity={0.8}
        />
      </mesh>
    );
  }
}

export function Canvas3D() {
  const { shapes, view3DSettings, layers } = useDesignerStore();

  const visibleShapes = shapes.filter((shape) => {
    const layer = layers.find((l) => l.shapeIds.includes(shape.id));
    return !layer || layer.visible;
  });

  return (
    <div className="flex-1 bg-gray-100">
      <Canvas
        shadows={view3DSettings.showShadows}
        style={{ width: '100%', height: '100%' }}
      >
        {/* Camera */}
        <PerspectiveCamera
          makeDefault
          position={
            view3DSettings.mode === 'top'
              ? [0, 15, 0]
              : view3DSettings.mode === 'side'
              ? [15, 5, 0]
              : view3DSettings.mode === 'front'
              ? [0, 5, 15]
              : [10, 10, 10]
          }
        />

        {/* Controls */}
        {view3DSettings.mode === 'perspective' && (
          <OrbitControls
            enablePan={true}
            enableZoom={true}
            enableRotate={true}
            minDistance={5}
            maxDistance={30}
          />
        )}

        {/* Lights */}
        <ambientLight intensity={0.6} />
        <directionalLight
          position={[10, 20, 10]}
          intensity={0.8}
          castShadow={view3DSettings.showShadows}
        />

        {/* Grid */}
        <Grid
          args={[20, 20]}
          cellSize={1}
          cellThickness={0.5}
          cellColor="#888888"
          sectionSize={5}
          sectionThickness={1}
          sectionColor="#444444"
          fadeDistance={30}
          fadeStrength={1}
        />

        {/* Axes */}
        {view3DSettings.showAxes && <axesHelper args={[5]} />}

        {/* Shapes */}
        {visibleShapes.map((shape) => (
          <Shape3D key={shape.id} shape={shape} />
        ))}
      </Canvas>
    </div>
  );
}
