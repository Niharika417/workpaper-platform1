// ============================================================
// Core Workpaper Types
// ============================================================

export type NodeType =
  | 'float'
  | 'string'
  | 'table'
  | 'object'
  | 'balanceCard'
  | 'manualJournal'
  | 'container';

export interface ColumnDef {
  key: string;
  title: string;
  dataType: 'string' | 'float';
  width?: number;
  align?: 'left' | 'right' | 'center';
}

export interface RawNode {
  _id: string;
  type: string;
  label: string;
  value?: any;
  cellmap?: string;
  default_row_count?: number;
  columns?: ColumnDef[];
  data?: RawNode[];
  metadata?: Record<string, string>;
}

export interface ParsedNode {
  id: string;
  type: string;
  label: string;
  value: any;
  cellmap: string | null;
  defaultRowCount: number;
  columns: ColumnDef[];
  metadata: Record<string, string> | null;
  children: ParsedNode[];
}

export interface WorkpaperSchema {
  id: string;
  type: string;
  label: string;
  metadata: Record<string, string> | null;
  children: ParsedNode[];
}

export interface ValidationError {
  id: string;
  msg: string;
  severity: 'error' | 'warning';
}

export interface CompiledSchema {
  parsed: WorkpaperSchema | null;
  errors: ValidationError[];
}

export interface WorkpaperListItem {
  id: string;
  label: string;
  metadata: Record<string, string>;
}

export interface SaveChange {
  id: string;
  value: any;
}

export interface SavePayload {
  workpaperId: string;
  changes: SaveChange[];
}
