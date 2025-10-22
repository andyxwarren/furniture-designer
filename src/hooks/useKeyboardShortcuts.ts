import { useEffect } from 'react';
import { useHotkeys } from 'react-hotkeys-hook';
import { useDesignerStore } from '@/store/useDesignerStore';

export function useKeyboardShortcuts() {
  const {
    setTool,
    undo,
    redo,
    deleteSelectedShapes,
    copy,
    paste,
    duplicate,
    deselectAll,
    updateView3DSettings,
    view3DSettings,
    selectedShapeIds,
  } = useDesignerStore();

  // Tool shortcuts
  useHotkeys('v', () => setTool('select'), []);
  useHotkeys('r', () => setTool('room'), []);
  useHotkeys('e', () => setTool('rectangle'), []);
  useHotkeys('c', () => setTool('circle'), []);
  useHotkeys('l', () => setTool('lshape'), []);
  useHotkeys('m', () => setTool('measure'), []);

  // Edit shortcuts
  useHotkeys('ctrl+z', (e) => {
    e.preventDefault();
    undo();
  }, [undo]);

  useHotkeys('ctrl+y', (e) => {
    e.preventDefault();
    redo();
  }, [redo]);

  useHotkeys('ctrl+shift+z', (e) => {
    e.preventDefault();
    redo();
  }, [redo]);

  // Delete
  useHotkeys('delete', () => {
    if (selectedShapeIds.length > 0) {
      deleteSelectedShapes();
    }
  }, [selectedShapeIds, deleteSelectedShapes]);

  useHotkeys('backspace', () => {
    if (selectedShapeIds.length > 0) {
      deleteSelectedShapes();
    }
  }, [selectedShapeIds, deleteSelectedShapes]);

  // Copy/Paste/Duplicate
  useHotkeys('ctrl+c', (e) => {
    e.preventDefault();
    copy();
  }, [copy]);

  useHotkeys('ctrl+v', (e) => {
    e.preventDefault();
    paste();
  }, [paste]);

  useHotkeys('ctrl+d', (e) => {
    e.preventDefault();
    duplicate();
  }, [duplicate]);

  // Deselect
  useHotkeys('escape', () => deselectAll(), [deselectAll]);

  // Toggle 3D view
  useHotkeys('3', () => {
    updateView3DSettings({ enabled: !view3DSettings.enabled });
  }, [view3DSettings.enabled, updateView3DSettings]);
}
