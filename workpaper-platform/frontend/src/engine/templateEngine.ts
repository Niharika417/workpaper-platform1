import type { ComponentType } from 'react';
import EditableTable from '../components/renderers/EditableTable';
import FloatRenderer from '../components/renderers/FloatRenderer';
import StringRenderer from '../components/renderers/StringRenderer';
import BalanceCard from '../components/renderers/BalanceCard';
import ManualJournalAccordion from '../components/renderers/ManualJournalAccordion';

// ============================================================
// TEMPLATE ENGINE — registry pattern: type → Component
// No country logic. No workpaper-specific logic.
// ============================================================

type RendererComponent = ComponentType<any>;

const registry: Record<string, RendererComponent> = {
  table: EditableTable,
  float: FloatRenderer,
  string: StringRenderer,
  balanceCard: BalanceCard,
  manualJournal: ManualJournalAccordion,
};

export function getRenderer(type: string): RendererComponent | null {
  return registry[type] ?? null;
}

export function isRegistered(type: string): boolean {
  return type in registry;
}

export function registerRenderer(type: string, component: RendererComponent): void {
  registry[type] = component;
}

export default registry;
