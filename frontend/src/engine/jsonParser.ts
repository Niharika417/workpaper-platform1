import { RawNode, ParsedNode, WorkpaperSchema } from '../types';

// ============================================================
// JSON PARSER — engine/jsonParser.ts
// Walks nested data[], normalizes hierarchy, extracts fields
// ============================================================

export function parseNode(raw: RawNode, depth = 0): ParsedNode | null {
  if (!raw || typeof raw !== 'object') return null;

  return {
    id: raw._id || '',
    type: raw.type || 'unknown',
    label: raw.label || '',
    value: raw.value ?? null,
    cellmap: raw.cellmap || null,
    metadata: raw.metadata || null,
    defaultRowCount: raw.default_row_count || 3,
    columns: raw.columns || [],
    children: Array.isArray(raw.data)
      ? (raw.data
          .map((child) => parseNode(child, depth + 1))
          .filter(Boolean) as ParsedNode[])
      : [],
  };
}

export function parseWorkpaper(raw: RawNode): WorkpaperSchema | null {
  if (!raw) return null;

  return {
    id: raw._id || '',
    type: raw.type || 'object',
    label: raw.label || '',
    metadata: raw.metadata || null,
    children: Array.isArray(raw.data)
      ? (raw.data.map((n) => parseNode(n)).filter(Boolean) as ParsedNode[])
      : [],
  };
}
