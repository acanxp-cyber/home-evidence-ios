import localforage from 'localforage';
import type { AppState, PortfolioEntry } from '../types';
import { defaultContracts } from './data';
import { freeEntitlement } from './iap';
localforage.config({ name: 'home-evidence', storeName: 'preview_data', description: 'Local-only Home Evidence data' });
const KEY = 'app-state-v6';
const LEGACY_KEY = 'app-state-v5';

const fillEntry = (entry: PortfolioEntry): PortfolioEntry => ({
  ...entry,
  assets: (entry.assets || []).map(a => ({ category: 'Appliance', ...a })),
  meters: entry.meters || [],
  contracts: entry.contracts?.length ? entry.contracts : defaultContracts(entry.property),
  supportingRecords: (entry.supportingRecords || []).map(r => ({ tier: r.required ? 'fixed' : 'conditional', ...r })),
});

const migrate = (state: AppState): AppState => ({
  ...state,
  entitlement: state.entitlement || freeEntitlement(),
  meters: state.meters || [],
  contracts: state.contracts?.length ? state.contracts : defaultContracts(state.property),
  portfolio: (state.portfolio || []).map(fillEntry),
});

export const loadState = async () => {
  const current = await localforage.getItem<AppState>(KEY);
  if (current) return current;
  const legacy = await localforage.getItem<AppState>(LEGACY_KEY);
  return legacy ? migrate(legacy) : null;
};
export const saveState = (state: AppState) => localforage.setItem(KEY, state);
export const clearState = async () => {
  await localforage.removeItem(KEY);
  await localforage.removeItem(LEGACY_KEY);
};
