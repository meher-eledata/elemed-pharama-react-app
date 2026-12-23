import { BrandIcon, ComplianceIcon, MasterIcon, ReceiptIcon, ReceiveIcon, StockIcon } from '../components/icons/brand';

// Client-side module registry. Mirrors the backend `config/modules.js`.
// An org enables a subset of these; the UI is gated by `state.org.activeModules`.
export type ModuleKey = 'pharmacy' | 'compliance' | 'inpatient';

// A side rail entry (SideBar.tsx renders these as they are). `icon` is drawn
// in ink at rest and in its iris two-tone on the current page.
export interface SidebarItem {
  id: string;
  icon: BrandIcon;
  label: string;
  route?: string;
}

export interface ModuleDefinition {
  key: ModuleKey;
  label: string;
  description: string;
  sidebarItems: SidebarItem[];
}

export const MODULES: Record<ModuleKey, ModuleDefinition> = {
  pharmacy: {
    key: 'pharmacy',
    label: 'Pharmacy',
    description: 'Pharmacy management: sales, inventory, order receive and master data.',
    sidebarItems: [
      { id: 'dollar', icon: ReceiptIcon, label: 'Sales', route: '/sales' },
      { id: 'box', icon: StockIcon, label: 'Inventory', route: '/inventory' },
      { id: 'mail', icon: ReceiveIcon, label: 'Receive Stock', route: '/receive' },
      { id: 'master', icon: MasterIcon, label: 'Master', route: '/master' },
    ],
  },
  // Mirrors backend config/modules.js — `compliance` is in DEFAULT_MODULES, so
  // every org (existing, via migration 030, and new) has it enabled.
  compliance: {
    key: 'compliance',
    label: 'Compliance',
    description: 'Licences, renewals and expiry reminders',
    sidebarItems: [
      { id: 'compliance', icon: ComplianceIcon, label: 'Compliance', route: '/compliance' },
    ],
  },
  inpatient: {
    key: 'inpatient',
    label: 'Inpatient',
    description: 'Inpatient module (no pages yet).',
    sidebarItems: [],
  },
};

// Registry order — used to render module sidebar items deterministically.
export const ALL_MODULE_KEYS: ModuleKey[] = ['pharmacy', 'compliance', 'inpatient'];
