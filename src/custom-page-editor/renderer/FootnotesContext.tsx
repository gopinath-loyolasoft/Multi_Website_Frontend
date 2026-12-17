import React, { createContext, useContext, useMemo } from 'react';
import { FootnoteRef } from '../utils/richTextEnhance';

interface FootnotesContextValue {
  refs: FootnoteRef[];
  numbers: Map<string, number>;
}

const FootnotesContext = createContext<FootnotesContextValue>({
  refs: [],
  numbers: new Map(),
});

export const FootnotesProvider: React.FC<{
  refs: FootnoteRef[];
  children: React.ReactNode;
}> = ({ refs, children }) => {
  const value = useMemo(() => {
    const numbers = new Map<string, number>();
    refs.forEach((ref, idx) => numbers.set(ref.id, idx + 1));
    return { refs, numbers };
  }, [refs]);
  return <FootnotesContext.Provider value={value}>{children}</FootnotesContext.Provider>;
};

export const useFootnotes = () => useContext(FootnotesContext);
