import { ParsedNode, WorkpaperSchema, ValidationError, CompiledSchema } from '../types';
import { parseWorkpaper } from './jsonParser';

// ============================================================
// SCHEMA VALIDATOR
// ============================================================

const ID_REGEX = /^[A-Z]+(\.\w+)+$/;
const CELL_REGEX = /^[A-Z]+[0-9]+$/;
const LEAF_TYPES = ['float', 'string'];
const REGISTRY_TYPES = ['float', 'string', 'table', 'object', 'balanceCard', 'manualJournal', 'container'];

function validateNode(
  node: ParsedNode,
  errors: ValidationError[],
  seen: Set<string>,
  depth: number
): void {
  // Performance limit
  if (depth > 20) {
    errors.push({ id: node.id, msg: 'Max depth (20) exceeded', severity: 'error' });
    return;
  }

  // Datatype mandatory
  if (!node.type) {
    errors.push({ id: node.id, msg: 'Datatype missing', severity: 'error' });
  }

  // _id mandatory
  if (!node.id) {
    errors.push({ id: node.id, msg: '_id mandatory', severity: 'error' });
  }

  // Hierarchy pattern
  if (node.id && depth > 0 && !ID_REGEX.test(node.id)) {
    errors.push({ id: node.id, msg: `Invalid ID pattern: ${node.id}`, severity: 'warning' });
  }

  // Duplicate IDs
  if (node.id && seen.has(node.id)) {
    errors.push({ id: node.id, msg: `Duplicate ID: ${node.id}`, severity: 'error' });
  }
  if (node.id) seen.add(node.id);

  // Type-value mismatch
  if (node.type === 'float' && typeof node.value === 'string' && node.value !== '') {
    errors.push({ id: node.id, msg: 'Float cannot store string value', severity: 'error' });
  }
  if (node.type === 'string' && typeof node.value === 'number') {
    errors.push({ id: node.id, msg: 'String cannot store float value', severity: 'error' });
  }

  // Table value must be array
  if (node.type === 'table' && node.value !== null && !Array.isArray(node.value)) {
    errors.push({ id: node.id, msg: 'Table value must be array', severity: 'error' });
  }

  // Leaf types cannot have children
  if (LEAF_TYPES.includes(node.type) && node.children.length > 0) {
    errors.push({ id: node.id, msg: `${node.type} cannot have children`, severity: 'error' });
  }

  // Object requires hierarchy
  if (node.type === 'object' && node.children.length === 0 && depth > 0) {
    errors.push({ id: node.id, msg: 'Object requires nested hierarchy', severity: 'warning' });
  }

  // Cellmap validation
  if (LEAF_TYPES.includes(node.type) && node.cellmap && !CELL_REGEX.test(node.cellmap)) {
    errors.push({ id: node.id, msg: `Invalid cellmap: ${node.cellmap}`, severity: 'error' });
  }

  // Unsupported type in registry
  if (node.type && !REGISTRY_TYPES.includes(node.type)) {
    errors.push({ id: node.id, msg: `Unsupported type: ${node.type}`, severity: 'error' });
  }

  // Recurse children
  node.children.forEach((child) => validateNode(child, errors, seen, depth + 1));
}

// ============================================================
// SCHEMA CACHE
// ============================================================

const schemaCache = new Map<string, CompiledSchema>();

export function clearCache(id?: string): void {
  if (id) schemaCache.delete(id);
  else schemaCache.clear();
}

// ============================================================
// SCHEMA COMPILER — compile once, cache, reuse
// ============================================================

export function compileSchema(id: string, rawData: any): CompiledSchema {
  if (schemaCache.has(id)) {
    return schemaCache.get(id)!;
  }

  const parsed = parseWorkpaper(rawData) as WorkpaperSchema;
  const errors: ValidationError[] = [];

  if (parsed) {
    const seen = new Set<string>();
    parsed.children.forEach((child) => validateNode(child, errors, seen, 1));
  }

  const result: CompiledSchema = { parsed, errors };
  schemaCache.set(id, result);
  return result;
}

export function getCachedIds(): string[] {
  return Array.from(schemaCache.keys());
}
