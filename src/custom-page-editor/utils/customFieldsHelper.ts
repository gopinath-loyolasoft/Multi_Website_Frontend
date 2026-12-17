import { CustomFieldEntry } from '../types/customPageEditor.types';

/**
 * Resolves WordPress-style dynamic tokens and custom field shortcodes such as
 * `[site_name]`, `[current_year]`, `[custom_field key="..."]`, and `[meta key="..."]`.
 */
export const resolveShortcodeTokens = (
  rawTemplate: string,
  siteName: string,
  customFields: CustomFieldEntry[] = []
): string => {
  let output = String(rawTemplate || '')
    .replace(/\[site_name\]/gi, siteName)
    .replace(/\[current_year\]/gi, String(new Date().getFullYear()));

  output = output.replace(/\[(?:custom_field|meta)\s+key\s*=\s*"([^"]+)"\s*\]/gi, (_m, keyName: string) => {
    const cleanKey = keyName.trim().toLowerCase();
    const matches = customFields
      .filter((f) => f.key.trim().toLowerCase() === cleanKey)
      .map((f) => f.value)
      .filter(Boolean);
    return matches.length > 0 ? matches.join(', ') : '';
  });

  return output;
};

/**
 * Filters a page's custom fields array according to block options
 * (`mode: 'all' | 'key'`, `keyFilter`, `excludeHiddenKeys`).
 */
export const filterCustomFields = (
  customFields: CustomFieldEntry[] = [],
  options?: { mode?: 'all' | 'key'; keyFilter?: string; excludeHiddenKeys?: boolean }
): CustomFieldEntry[] => {
  const excludeHidden = options?.excludeHiddenKeys !== false;
  let list = (customFields || []).filter((f) => Boolean(f?.key?.trim()));
  if (excludeHidden) {
    list = list.filter((f) => !f.key.trim().startsWith('_'));
  }
  if (options?.mode === 'key' && options?.keyFilter?.trim()) {
    const target = options.keyFilter.trim().toLowerCase();
    list = list.filter((f) => f.key.trim().toLowerCase() === target);
  }
  return list;
};
