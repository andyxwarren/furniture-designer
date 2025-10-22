# Furniture Designer

A modern, web-based furniture design application built with React, TypeScript, and cutting-edge 3D visualization technologies.

## Features Implemented (Phase 1 & 2)

### Core Functionality
- **2D Design Canvas** - Interactive canvas using react-konva for precise furniture placement
- **3D Visualization** - Real-time 3D preview using React Three Fiber
- **Multiple Shape Types** - Rectangles, circles, L-shapes, and room layouts
- **Precise Measurements** - Metric and imperial unit support with real-time conversion
- **Grid & Snapping** - Smart grid snapping and edge-to-edge alignment

### UI/UX Improvements
- **Modern Toolbar** - Organized, grouped tools with tooltips using shadcn/ui
- **Keyboard Shortcuts** - Full keyboard navigation support
  - `V` - Select tool
  - `R` - Room tool
  - `E` - Rectangle tool
  - `C` - Circle tool
  - `L` - L-Shape tool
  - `M` - Measure tool
  - `Ctrl+Z` - Undo
  - `Ctrl+Y` / `Ctrl+Shift+Z` - Redo
  - `Delete` / `Backspace` - Delete selected shapes
  - `Ctrl+C` / `Ctrl+V` - Copy/Paste
  - `Ctrl+D` - Duplicate
  - `Esc` - Deselect
  - `3` - Toggle 3D view

### State Management
- **Zustand Store** - Lightweight state management with middleware
- **Undo/Redo System** - Full history tracking with 50-state limit
- **Persistence** - View settings saved to browser storage
- **Clipboard Operations** - Copy, paste, and duplicate shapes

### Panels
- **Properties Panel** - Edit shape properties, dimensions, colors, rotation
- **Layers Panel** - Organize shapes with visibility and lock controls
- **Collapsible UI** - Maximize canvas space when needed

### 3D Features
- **OrbitControls** - Intuitive camera controls in 3D view
- **Multiple Camera Modes** - Perspective, top, side, and front views
- **Grid Helper** - Visual reference grid in 3D space
- **Shadows & Lighting** - Realistic ambient and directional lighting

## Tech Stack

### Core Framework
- **React 18** - Modern React with hooks
- **TypeScript** - Type-safe development
- **Vite** - Fast build tool and dev server

### UI & Styling
- **Tailwind CSS** - Utility-first CSS framework
- **shadcn/ui** - High-quality React components
- **Radix UI** - Accessible component primitives
- **lucide-react** - Beautiful icon library

### 2D Canvas
- **react-konva** - React wrapper for Konva.js
- **Konva** - High-performance 2D canvas library

### 3D Rendering
- **Three.js** - 3D graphics library
- **React Three Fiber** - React renderer for Three.js
- **@react-three/drei** - Useful helpers for R3F

### State & Storage
- **Zustand** - Lightweight state management
- **Immer** - Immutable state updates
- **localforage** - Enhanced local storage

### Utilities
- **react-hotkeys-hook** - Keyboard shortcuts
- **class-variance-authority** - Type-safe class composition
- **clsx** & **tailwind-merge** - Dynamic class handling

## Project Structure

```
src/
├── components/
│   ├── canvas/
│   │   ├── Canvas2D.tsx       # 2D Konva canvas
│   │   └── Canvas3D.tsx       # 3D React Three Fiber canvas
│   ├── panels/
│   │   ├── Toolbar.tsx        # Main toolbar
│   │   ├── PropertiesPanel.tsx # Shape properties editor
│   │   └── LayersPanel.tsx    # Layer management
│   └── ui/                    # shadcn/ui components
├── hooks/
│   └── useKeyboardShortcuts.ts # Keyboard shortcuts
├── store/
│   └── useDesignerStore.ts    # Zustand state management
├── types/
│   └── shapes.ts              # TypeScript interfaces
├── utils/
│   ├── measurements.ts        # Unit conversion utilities
│   └── shapeHelpers.ts        # Shape manipulation helpers
├── App.tsx                     # Main application
└── main.tsx                    # Entry point
```

## Getting Started

### Prerequisites
- Node.js 16+ and npm/pnpm/yarn

### Installation

```bash
# Install dependencies
npm install

# Start development server
npm run dev

# Build for production
npm run build

# Preview production build
npm run preview
```

The application will be available at http://localhost:5173/

## Upcoming Features (Phase 3-6)

### Phase 3: Enhanced 2D Features
- [ ] Context menu system (right-click operations)
- [ ] Advanced shape rotation controls
- [ ] Shape grouping/ungrouping
- [ ] Permanent dimension annotations
- [ ] Visual alignment guides with smart snapping

### Phase 4: Advanced 3D
- [ ] Material and texture system
- [ ] Advanced lighting controls
- [ ] Shadow quality settings
- [ ] Walk-through mode

### Phase 5: Save/Export System
- [ ] Auto-save with localforage
- [ ] Project list manager
- [ ] Export to PNG, PDF, SVG
- [ ] JSON project file format
- [ ] Import/load saved projects

### Phase 6: Polish & Templates
- [ ] Furniture template library
- [ ] Pre-made shape presets
- [ ] URL sharing (hash-based)
- [ ] Print-optimized layouts
- [ ] Performance optimizations
- [ ] Mobile responsiveness

## Design Decisions

### Why Konva over Canvas API?
- Better performance with layer-based rendering
- Built-in drag/drop and transformations
- Easier event handling
- Shape caching for optimization

### Why React Three Fiber over raw Three.js?
- Better React integration
- Declarative 3D scene composition
- Automatic cleanup and disposal
- Rich ecosystem (drei, postprocessing)

### Why Zustand over Redux?
- Much simpler API
- Less boilerplate
- Built-in middleware for persistence and devtools
- Perfect for medium-complexity state

### Why shadcn/ui?
- Fully customizable (copy to your codebase)
- Built on Radix UI (accessible)
- Tailwind-based styling
- No bundle size overhead

## Contributing

This is a personal project, but suggestions and feedback are welcome!

## License

MIT License - feel free to use this project as a starting point for your own furniture design tool.
