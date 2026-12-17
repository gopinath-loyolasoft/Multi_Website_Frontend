import React, { createContext, useContext } from 'react';
import { ButtonPseudoState, EditorBlock } from '../../types/customPageEditor.types';

interface EditorPreviewContextValue {
  buttonPreview: Record<string, ButtonPseudoState | undefined>;
  setButtonPreview: (blockId: string, state: ButtonPseudoState | undefined) => void;
  documentBlocks: EditorBlock[];
  featuredImageUrl: string;
}

const EditorPreviewContext = createContext<EditorPreviewContextValue>({
  buttonPreview: {},
  setButtonPreview: () => {},
  documentBlocks: [],
  featuredImageUrl: '',
});

export const EditorPreviewProvider: React.FC<{
  value: EditorPreviewContextValue;
  children: React.ReactNode;
}> = ({ value, children }) => (
  <EditorPreviewContext.Provider value={value}>{children}</EditorPreviewContext.Provider>
);

export const useEditorPreview = () => useContext(EditorPreviewContext);
