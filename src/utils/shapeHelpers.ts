import type { Shape, CircleShape, RectangleShape, LShape } from '@/types/shapes';

export function generateShapeId(): string {
  return `shape-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
}

export function isPointInShape(point: { x: number; y: number }, shape: Shape): boolean {
  if (shape.type === 'circle') {
    const circleShape = shape as CircleShape;
    const dx = point.x - (circleShape.x + circleShape.radius);
    const dy = point.y - (circleShape.y + circleShape.radius);
    return Math.sqrt(dx * dx + dy * dy) <= circleShape.radius;
  } else if (shape.type === 'lshape') {
    const lShape = shape as LShape;
    const { x, y, width, height, cutWidth, cutHeight } = lShape;
    const inMainRect =
      point.x >= x && point.x <= x + width && point.y >= y && point.y <= y + height;
    const inCutout =
      point.x >= x + width - cutWidth &&
      point.x <= x + width &&
      point.y >= y &&
      point.y <= y + cutHeight;
    return inMainRect && !inCutout;
  } else {
    const rectShape = shape as RectangleShape;
    return (
      point.x >= rectShape.x &&
      point.x <= rectShape.x + rectShape.width &&
      point.y >= rectShape.y &&
      point.y <= rectShape.y + rectShape.height
    );
  }
}

export function getShapeBounds(shape: Shape): {
  x: number;
  y: number;
  width: number;
  height: number;
} {
  if (shape.type === 'circle') {
    const circleShape = shape as CircleShape;
    return {
      x: circleShape.x,
      y: circleShape.y,
      width: circleShape.radius * 2,
      height: circleShape.radius * 2,
    };
  } else if (shape.type === 'lshape' || shape.type === 'rectangle' || shape.type === 'room') {
    const rectShape = shape as RectangleShape;
    return {
      x: rectShape.x,
      y: rectShape.y,
      width: rectShape.width,
      height: rectShape.height,
    };
  }
  return { x: 0, y: 0, width: 0, height: 0 };
}
