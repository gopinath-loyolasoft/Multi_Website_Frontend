import { useEffect, useRef } from 'react';

interface UseAutoSaveDraftOptions {
  enabled: boolean;
  isDirty: boolean;
  isSaving: boolean;
  delayMs?: number;
  onAutoSave: () => Promise<void>;
}

export const useAutoSaveDraft = ({
  enabled,
  isDirty,
  isSaving,
  delayMs = 2500,
  onAutoSave,
}: UseAutoSaveDraftOptions) => {
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    if (!enabled || !isDirty || isSaving) {
      return;
    }

    if (timerRef.current) {
      clearTimeout(timerRef.current);
    }

    timerRef.current = setTimeout(() => {
      onAutoSave().catch(() => {
        // Error surfaced cleanly via editor error toast/state
      });
    }, delayMs);

    return () => {
      if (timerRef.current) {
        clearTimeout(timerRef.current);
      }
    };
  }, [enabled, isDirty, isSaving, delayMs, onAutoSave]);
};
