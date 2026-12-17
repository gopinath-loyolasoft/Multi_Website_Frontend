import { useEffect } from 'react';

interface EditorShortcutsConfig {
  onSaveDraft: () => void;
  onUndo: () => void;
  onRedo: () => void;
  onToggleCommandPalette: () => void;
  onToggleZoomOut: () => void;
  onToggleListView: () => void;
  onToggleCodeView?: () => void;
  onToggleSettingsSidebar?: () => void;
  onToggleDistractionFree?: () => void;
  onToggleFullscreen?: () => void;
  onOpenShortcuts?: () => void;
  onDuplicateSelectedBlock?: () => void;
  onGroupSelectedBlock?: () => void;
  onMoveSelectedUp?: () => void;
  onMoveSelectedDown?: () => void;
  onInsertBeforeSelected?: () => void;
  onInsertAfterSelected?: () => void;
  onClearSelection?: () => void;
  onDeleteSelectedBlock?: () => void;
}

const isEditableElement = (target: EventTarget | null): boolean => {
  if (!(target instanceof HTMLElement)) return false;
  const tag = target.tagName.toLowerCase();
  return tag === 'input' || tag === 'textarea' || tag === 'select' || target.isContentEditable;
};

export const useEditorShortcuts = ({
  onSaveDraft,
  onUndo,
  onRedo,
  onToggleCommandPalette,
  onToggleZoomOut,
  onToggleListView,
  onToggleCodeView,
  onToggleSettingsSidebar,
  onToggleDistractionFree,
  onToggleFullscreen,
  onOpenShortcuts,
  onDuplicateSelectedBlock,
  onGroupSelectedBlock,
  onMoveSelectedUp,
  onMoveSelectedDown,
  onInsertBeforeSelected,
  onInsertAfterSelected,
  onClearSelection,
  onDeleteSelectedBlock,
}: EditorShortcutsConfig) => {
  useEffect(() => {
    let lastEscapeAt = 0;

    const handleKeyDown = (e: KeyboardEvent) => {
      const mod = e.ctrlKey || e.metaKey;
      const lower = e.key.toLowerCase();

      if (mod && !e.shiftKey && !e.altKey && lower === 'k') {
        e.preventDefault();
        onToggleCommandPalette();
        return;
      }

      if (mod && !e.shiftKey && !e.altKey && lower === 's') {
        e.preventDefault();
        onSaveDraft();
        return;
      }

      if (mod && e.shiftKey && e.altKey && lower === 'm' && onToggleCodeView) {
        e.preventDefault();
        onToggleCodeView();
        return;
      }

      if (mod && e.shiftKey && e.altKey && lower === 'f' && onToggleFullscreen) {
        e.preventDefault();
        onToggleFullscreen();
        return;
      }

      if (!mod && e.shiftKey && e.altKey && lower === 'z' && onDeleteSelectedBlock) {
        e.preventDefault();
        onDeleteSelectedBlock();
        return;
      }

      if (mod && e.shiftKey && e.altKey && lower === 't' && onMoveSelectedUp) {
        e.preventDefault();
        onMoveSelectedUp();
        return;
      }

      if (mod && e.shiftKey && e.altKey && lower === 'y' && onMoveSelectedDown) {
        e.preventDefault();
        onMoveSelectedDown();
        return;
      }

      if (e.altKey && !mod && !e.shiftKey && e.key === 'F10') {
        const toolbarEl = document.querySelector<HTMLElement>('[data-cpe-toolbar="true"]');
        if (toolbarEl) {
          e.preventDefault();
          toolbarEl.focus();
        }
        return;
      }

      if (e.key === 'Escape' && onClearSelection) {
        const now = Date.now();
        if (now - lastEscapeAt < 450) {
          lastEscapeAt = 0;
          onClearSelection();
          return;
        }
        lastEscapeAt = now;
      }

      if (mod && e.shiftKey && (e.code === 'Backslash' || e.key === '\\' || e.key === '|') && onToggleDistractionFree) {
        e.preventDefault();
        onToggleDistractionFree();
        return;
      }

      if (mod && e.shiftKey && (e.code === 'Comma' || e.key === ',' || e.key === '<') && onToggleSettingsSidebar) {
        e.preventDefault();
        onToggleSettingsSidebar();
        return;
      }

      if (!mod && e.shiftKey && e.altKey && lower === 'h' && onOpenShortcuts) {
        e.preventDefault();
        onOpenShortcuts();
        return;
      }

      if (mod && e.shiftKey && (e.key === '0' || e.code === 'Digit0')) {
        e.preventDefault();
        onToggleZoomOut();
        return;
      }

      if (e.altKey && e.shiftKey && lower === 'o') {
        e.preventDefault();
        onToggleListView();
        return;
      }

      if (mod && !e.altKey && lower === 'z' && !isEditableElement(e.target)) {
        e.preventDefault();
        if (e.shiftKey) onRedo();
        else onUndo();
        return;
      }

      if (mod && !e.shiftKey && !e.altKey && lower === 'y' && !isEditableElement(e.target)) {
        e.preventDefault();
        onRedo();
        return;
      }

      if (mod && e.shiftKey && lower === 'd' && !isEditableElement(e.target) && onDuplicateSelectedBlock) {
        e.preventDefault();
        onDuplicateSelectedBlock();
        return;
      }

      if (mod && !e.shiftKey && !e.altKey && lower === 'g' && !isEditableElement(e.target) && onGroupSelectedBlock) {
        e.preventDefault();
        onGroupSelectedBlock();
        return;
      }

      if (mod && e.altKey && lower === 't' && !isEditableElement(e.target) && onInsertBeforeSelected) {
        e.preventDefault();
        onInsertBeforeSelected();
        return;
      }

      if (mod && e.altKey && lower === 'y' && !isEditableElement(e.target) && onInsertAfterSelected) {
        e.preventDefault();
        onInsertAfterSelected();
        return;
      }

      if ((e.key === 'Delete' || e.key === 'Backspace') && !isEditableElement(e.target) && onDeleteSelectedBlock) {
        e.preventDefault();
        onDeleteSelectedBlock();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [
    onSaveDraft,
    onUndo,
    onRedo,
    onToggleCommandPalette,
    onToggleZoomOut,
    onToggleListView,
    onToggleCodeView,
    onToggleSettingsSidebar,
    onToggleDistractionFree,
    onToggleFullscreen,
    onOpenShortcuts,
    onDuplicateSelectedBlock,
    onGroupSelectedBlock,
    onMoveSelectedUp,
    onMoveSelectedDown,
    onInsertBeforeSelected,
    onInsertAfterSelected,
    onClearSelection,
    onDeleteSelectedBlock,
  ]);
};
