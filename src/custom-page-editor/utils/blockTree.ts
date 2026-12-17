import { BlockLockSettings, EditorBlock } from '../types/customPageEditor.types';

export const createBlockId = (): string => {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID();
  }
  return `blk-${Date.now()}-${Math.random().toString(36).slice(2, 9)}`;
};

export const cloneBlockWithFreshIds = (block: EditorBlock): EditorBlock => ({
  ...block,
  id: createBlockId(),
  content: structuredClone(block.content || {}),
  styles: structuredClone(block.styles || {}),
  layout: block.layout ? structuredClone(block.layout) : undefined,
  children: block.children ? block.children.map(cloneBlockWithFreshIds) : undefined,
});

export const findBlockById = (blocks: EditorBlock[], id: string | null): EditorBlock | null => {
  if (!id) return null;
  for (const block of blocks) {
    if (block.id === id) return block;
    if (block.children?.length) {
      const found = findBlockById(block.children, id);
      if (found) return found;
    }
  }
  return null;
};

export const findParentChain = (blocks: EditorBlock[], id: string): EditorBlock[] => {
  for (const block of blocks) {
    if (block.id === id) return [block];
    if (block.children?.length) {
      const chain = findParentChain(block.children, id);
      if (chain.length > 0) return [block, ...chain];
    }
  }
  return [];
};

export const updateBlockById = (
  blocks: EditorBlock[],
  id: string,
  updater: (block: EditorBlock) => EditorBlock
): EditorBlock[] => {
  return blocks.map((block) => {
    if (block.id === id) {
      return updater(block);
    }
    if (block.children?.length) {
      return {
        ...block,
        children: updateBlockById(block.children, id, updater),
      };
    }
    return block;
  });
};

export const removeBlockById = (blocks: EditorBlock[], id: string): EditorBlock[] => {
  return blocks
    .filter((b) => b.id !== id)
    .map((block) =>
      block.children?.length
        ? { ...block, children: removeBlockById(block.children, id) }
        : block
    );
};

export const replaceBlockWithManyById = (
  blocks: EditorBlock[],
  targetId: string,
  replacements: EditorBlock[]
): EditorBlock[] => {
  const result: EditorBlock[] = [];
  for (const block of blocks) {
    if (block.id === targetId) {
      result.push(...replacements);
    } else if (block.children?.length) {
      result.push({
        ...block,
        children: replaceBlockWithManyById(block.children, targetId, replacements),
      });
    } else {
      result.push(block);
    }
  }
  return result;
};

export const insertBlockAt = (
  blocks: EditorBlock[],
  newBlock: EditorBlock,
  options?: { parentId?: string | null; index?: number }
): EditorBlock[] => {
  const parentId = options?.parentId;
  if (!parentId) {
    const next = [...blocks];
    const idx =
      options?.index !== undefined && options.index >= 0 && options.index <= next.length
        ? options.index
        : next.length;
    next.splice(idx, 0, newBlock);
    return next;
  }

  return blocks.map((block) => {
    if (block.id === parentId) {
      const currentChildren = [...(block.children || [])];
      const idx =
        options?.index !== undefined && options.index >= 0 && options.index <= currentChildren.length
          ? options.index
          : currentChildren.length;
      currentChildren.splice(idx, 0, newBlock);
      return { ...block, children: currentChildren };
    }
    if (block.children?.length) {
      return {
        ...block,
        children: insertBlockAt(block.children, newBlock, options),
      };
    }
    return block;
  });
};

export const insertBlockRelative = (
  blocks: EditorBlock[],
  targetId: string,
  newBlock: EditorBlock,
  position: 'before' | 'after'
): EditorBlock[] => {
  const idx = blocks.findIndex((b) => b.id === targetId);
  if (idx !== -1) {
    const next = [...blocks];
    next.splice(position === 'before' ? idx : idx + 1, 0, newBlock);
    return next;
  }

  return blocks.map((block) =>
    block.children?.length
      ? { ...block, children: insertBlockRelative(block.children, targetId, newBlock, position) }
      : block
  );
};

export const moveBlockUpDown = (
  blocks: EditorBlock[],
  id: string,
  direction: 'up' | 'down'
): EditorBlock[] => {
  const idx = blocks.findIndex((b) => b.id === id);
  if (idx !== -1) {
    const targetIdx = direction === 'up' ? idx - 1 : idx + 1;
    if (targetIdx < 0 || targetIdx >= blocks.length) return blocks;
    const next = [...blocks];
    const [removed] = next.splice(idx, 1);
    next.splice(targetIdx, 0, removed);
    return next;
  }

  return blocks.map((block) =>
    block.children?.length
      ? { ...block, children: moveBlockUpDown(block.children, id, direction) }
      : block
  );
};

export const duplicateBlockInTree = (blocks: EditorBlock[], id: string): EditorBlock[] => {
  const idx = blocks.findIndex((b) => b.id === id);
  if (idx !== -1) {
    const copy = cloneBlockWithFreshIds(blocks[idx]);
    const next = [...blocks];
    next.splice(idx + 1, 0, copy);
    return next;
  }

  return blocks.map((block) =>
    block.children?.length
      ? { ...block, children: duplicateBlockInTree(block.children, id) }
      : block
  );
};

export const countTotalBlocks = (blocks: EditorBlock[]): number => {
  return blocks.reduce((acc, b) => acc + 1 + (b.children?.length ? countTotalBlocks(b.children) : 0), 0);
};

export const wrapBlockInGroupInTree = (
  blocks: EditorBlock[],
  targetId: string
): { nextBlocks: EditorBlock[]; newGroupId: string | null } => {
  let newGroupId: string | null = null;

  const mapList = (list: EditorBlock[]): EditorBlock[] =>
    list.map((block) => {
      if (block.id === targetId) {
        const groupId = createBlockId();
        newGroupId = groupId;
        return {
          id: groupId,
          type: 'GROUP',
          content: {},
          layout: { type: 'constrained', contentSize: '1120px' },
          styles: {
            dimensions: {
              padding: { top: '12px', right: '16px', bottom: '12px', left: '16px' },
              blockGap: '12px',
            },
          },
          children: [block],
        };
      }
      if (block.children?.length) {
        return { ...block, children: mapList(block.children) };
      }
      return block;
    });

  return { nextBlocks: mapList(blocks), newGroupId };
};

const containsBlockId = (block: EditorBlock, needleId: string): boolean => {
  if (block.id === needleId) return true;
  return Boolean(block.children?.some((c) => containsBlockId(c, needleId)));
};

export const moveBlockToTargetIndex = (
  blocks: EditorBlock[],
  sourceId: string,
  targetParentId: string | null,
  targetIndex: number
): EditorBlock[] => {
  const sourceBlock = findBlockById(blocks, sourceId);
  if (!sourceBlock) return blocks;
  if (targetParentId && containsBlockId(sourceBlock, targetParentId)) {
    return blocks;
  }

  let adjustedIndex = targetIndex;
  if (!targetParentId) {
    const oldRootIdx = blocks.findIndex((b) => b.id === sourceId);
    if (oldRootIdx !== -1 && oldRootIdx < targetIndex) {
      adjustedIndex = Math.max(0, targetIndex - 1);
    }
  } else {
    const targetParent = findBlockById(blocks, targetParentId);
    const oldChildIdx = targetParent?.children?.findIndex((b) => b.id === sourceId) ?? -1;
    if (oldChildIdx !== -1 && oldChildIdx < targetIndex) {
      adjustedIndex = Math.max(0, targetIndex - 1);
    }
  }

  const withoutSource = removeBlockById(blocks, sourceId);
  return insertBlockAt(withoutSource, sourceBlock, {
    parentId: targetParentId,
    index: adjustedIndex,
  });
};

export const wrapMultipleBlocksInGroupInTree = (
  blocks: EditorBlock[],
  targetIds: string[]
): { nextBlocks: EditorBlock[]; newGroupId: string | null } => {
  if (targetIds.length < 2) {
    return targetIds.length === 1 ? wrapBlockInGroupInTree(blocks, targetIds[0]) : { nextBlocks: blocks, newGroupId: null };
  }
  const targetSet = new Set(targetIds);
  let newGroupId: string | null = null;

  const wrapInList = (list: EditorBlock[]): EditorBlock[] => {
    const matched = list.filter((b) => targetSet.has(b.id));
    if (matched.length >= 2) {
      const firstIdx = list.findIndex((b) => targetSet.has(b.id));
      const groupId = createBlockId();
      newGroupId = groupId;
      const groupBlock: EditorBlock = {
        id: groupId,
        type: 'GROUP',
        content: {},
        layout: { type: 'constrained', contentSize: '1120px' },
        styles: {
          dimensions: {
            padding: { top: '12px', right: '16px', bottom: '12px', left: '16px' },
            blockGap: '12px',
          },
        },
        children: matched,
      };
      const remaining = list.filter((b) => !targetSet.has(b.id));
      remaining.splice(firstIdx, 0, groupBlock);
      return remaining;
    }

    return list.map((b) =>
      b.children?.length ? { ...b, children: wrapInList(b.children) } : b
    );
  };

  return { nextBlocks: wrapInList(blocks), newGroupId };
};

const applyLockRecursive = (
  block: EditorBlock,
  locked: boolean,
  lockSettings?: BlockLockSettings
): EditorBlock => ({
  ...block,
  isLocked: locked,
  lock: locked ? lockSettings || { move: true, remove: true } : undefined,
  children: block.children
    ? block.children.map((c) => applyLockRecursive(c, locked, lockSettings))
    : undefined,
});

export const setBlockLockInTree = (
  blocks: EditorBlock[],
  targetId: string,
  locked: boolean,
  applyToChildren: boolean,
  lockSettings?: BlockLockSettings
): EditorBlock[] =>
  updateBlockById(blocks, targetId, (block) =>
    applyToChildren
      ? applyLockRecursive(block, locked, lockSettings)
      : {
          ...block,
          isLocked: locked,
          lock: locked ? lockSettings || { move: true, remove: true } : undefined,
        }
  );

export const NESTABLE_BLOCK_TYPES = new Set([
  'GROUP',
  'ROW',
  'STACK',
  'GRID',
  'COLUMNS',
  'COLUMN',
  'BUTTONS',
  'COVER',
  'MEDIA_TEXT',
  'ACCORDION',
  'ACCORDION_ITEM',
  'DETAILS',
]);

export const containsBlockType = (blocks: EditorBlock[], type: EditorBlock['type']): boolean => {
  for (const block of blocks) {
    if (block.type === type) return true;
    if (block.children?.length && containsBlockType(block.children, type)) return true;
  }
  return false;
};

export const findFirstBlockOfType = (
  blocks: EditorBlock[],
  type: EditorBlock['type']
): EditorBlock | null => {
  for (const block of blocks) {
    if (block.type === type) return block;
    if (block.children?.length) {
      const found = findFirstBlockOfType(block.children, type);
      if (found) return found;
    }
  }
  return null;
};

export const findSiblingPosition = (
  blocks: EditorBlock[],
  targetId: string,
  parentId: string | null = null
): { parentId: string | null; index: number } | null => {
  const idx = blocks.findIndex((b) => b.id === targetId);
  if (idx !== -1) return { parentId, index: idx };
  for (const b of blocks) {
    if (b.children?.length) {
      const found = findSiblingPosition(b.children, targetId, b.id);
      if (found) return found;
    }
  }
  return null;
};

export const moveMultipleBlocksToTargetIndex = (
  blocks: EditorBlock[],
  sourceIds: string[],
  targetParentId: string | null,
  targetIndex: number
): EditorBlock[] => {
  const uniqueIds = Array.from(new Set(sourceIds)).filter(Boolean);
  if (uniqueIds.length <= 1) {
    return uniqueIds.length === 1
      ? moveBlockToTargetIndex(blocks, uniqueIds[0], targetParentId, targetIndex)
      : blocks;
  }

  const movingBlocks: EditorBlock[] = [];
  for (const id of uniqueIds) {
    const blk = findBlockById(blocks, id);
    if (!blk) continue;
    if (targetParentId && containsBlockId(blk, targetParentId)) return blocks;
    movingBlocks.push(blk);
  }
  if (movingBlocks.length === 0) return blocks;

  const movingSet = new Set(movingBlocks.map((b) => b.id));
  const targetSiblings = targetParentId
    ? findBlockById(blocks, targetParentId)?.children || []
    : blocks;

  let precedingRemoved = 0;
  for (let i = 0; i < Math.min(targetIndex, targetSiblings.length); i++) {
    if (movingSet.has(targetSiblings[i].id)) precedingRemoved++;
  }
  const adjustedIndex = Math.max(0, targetIndex - precedingRemoved);

  const stripIds = (list: EditorBlock[]): EditorBlock[] =>
    list
      .filter((b) => !movingSet.has(b.id))
      .map((b) => (b.children?.length ? { ...b, children: stripIds(b.children) } : b));

  let result = stripIds(blocks);
  let curIdx = adjustedIndex;
  for (const blk of movingBlocks) {
    result = insertBlockAt(result, blk, { parentId: targetParentId, index: curIdx });
    curIdx += 1;
  }
  return result;
};
