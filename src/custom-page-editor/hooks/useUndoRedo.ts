import { useState, useCallback } from 'react';
import {
  CustomFieldEntry,
  CustomPageSeoMeta,
  CustomPageSettings,
  EditorBlock,
} from '../types/customPageEditor.types';

export interface EditorDocumentSnapshot {
  title: string;
  slug: string;
  excerpt: string;
  featuredImageUrl: string;
  templateId: string | null;
  showHeaderFooter: boolean;
  overrideLegacyPage: boolean;
  blocks: EditorBlock[];
  pageSettings: CustomPageSettings;
  seoMeta: CustomPageSeoMeta;
  customFields: CustomFieldEntry[];
  customCss: string;
}

const MAX_HISTORY_ENTRIES = 50;

interface UndoRedoState {
  history: EditorDocumentSnapshot[];
  pointer: number;
}

const appendSnapshot = (
  prev: UndoRedoState,
  nextSnapshot: EditorDocumentSnapshot
): UndoRedoState => {
  const sliced = prev.history.slice(0, prev.pointer + 1);
  const appended = [...sliced, structuredClone(nextSnapshot)];
  if (appended.length > MAX_HISTORY_ENTRIES) {
    const overflow = appended.length - MAX_HISTORY_ENTRIES;
    return {
      history: appended.slice(overflow),
      pointer: appended.length - overflow - 1,
    };
  }
  return { history: appended, pointer: appended.length - 1 };
};

export const useUndoRedo = (initialSnapshot: EditorDocumentSnapshot) => {
  const [state, setState] = useState<UndoRedoState>({
    history: [initialSnapshot],
    pointer: 0,
  });

  const history = state.history;
  const pointer = state.pointer;
  const current = history[pointer] ?? initialSnapshot;
  const canUndo = pointer > 0;
  const canRedo = pointer < history.length - 1;

  const pushSnapshot = useCallback((nextSnapshot: EditorDocumentSnapshot) => {
    setState((prev) => appendSnapshot(prev, nextSnapshot));
  }, []);

  // Apply a change to the latest snapshot in one atomic state update.
  // This avoids stale state when two changes fire in the same render.
  const applyChange = useCallback(
    (updater: (current: EditorDocumentSnapshot) => EditorDocumentSnapshot) => {
      setState((prev) => {
        const currentSnapshot = prev.history[prev.pointer] ?? initialSnapshot;
        const nextSnapshot = updater(currentSnapshot);
        if (nextSnapshot === currentSnapshot) return prev;
        return appendSnapshot(prev, nextSnapshot);
      });
    },
    [initialSnapshot]
  );

  const undo = useCallback((): EditorDocumentSnapshot | null => {
    if (pointer <= 0) return null;
    const nextIdx = pointer - 1;
    setState((prev) => (prev.pointer > 0 ? { ...prev, pointer: prev.pointer - 1 } : prev));
    return history[nextIdx] ?? null;
  }, [history, pointer]);

  const redo = useCallback((): EditorDocumentSnapshot | null => {
    if (pointer >= history.length - 1) return null;
    const nextIdx = pointer + 1;
    setState((prev) =>
      prev.pointer < prev.history.length - 1 ? { ...prev, pointer: prev.pointer + 1 } : prev
    );
    return history[nextIdx] ?? null;
  }, [history, pointer]);

  const resetHistory = useCallback((snapshot: EditorDocumentSnapshot) => {
    setState({ history: [structuredClone(snapshot)], pointer: 0 });
  }, []);

  return {
    current,
    canUndo,
    canRedo,
    pushSnapshot,
    applyChange,
    undo,
    redo,
    resetHistory,
  };
};
