import type { Entitlement } from '../types';

/**
 * Apple-only in-app purchase layer.
 *
 * App Store rule 3.1.1 requires digital feature unlocks to be sold through
 * Apple In-App Purchase. This module is the single place that talks to the
 * native StoreKit 2 bridge; the web preview keeps an on-device entitlement
 * record so the gating logic can be reviewed before the iOS/iPadOS shell
 * exists. Apple is the merchant of record for real purchases — the app never
 * charges a card, never asks for a receipt and never unlocks with a license key.
 */

export type ProductPeriod = 'monthly' | 'annual' | 'lifetime';
export interface StoreProduct {
  id: string;
  plan: 'portfolio';
  period: ProductPeriod;
  displayName: string;
  description: string;
  price: number;
  /** What the user gets, in plain words, shown before purchase. */
  includes: string[];
  badge?: string;
  savings?: string;
}

export const FREE_PROPERTY_LIMIT = 1;

export const PRODUCTS: StoreProduct[] = [
  {
    id: 'com.homeevidence.portfolio.monthly',
    plan: 'portfolio',
    period: 'monthly',
    displayName: 'Portfolio · Monthly',
    description: 'One subscription, every property you own or manage.',
    price: 4.99,
    includes: [
      'Unlimited properties and units, each with its own isolated workspace',
      'Portfolio dashboard, cross-property readiness and bulk export',
      'Portfolio-wide ZIP for tax season, insurance review and a sale',
      'The full evidence library, inventory, meter readings and contract vault stay included',
    ],
  },
  {
    id: 'com.homeevidence.portfolio.annual',
    plan: 'portfolio',
    period: 'annual',
    displayName: 'Portfolio · Annual',
    description: 'The plan most small landlords keep after the first turnover.',
    price: 39.99,
    badge: 'MOST POPULAR',
    savings: 'Save 33% vs monthly',
    includes: [
      'Everything in Portfolio Monthly',
      'Two months free versus paying monthly',
      'Portfolio-wide ZIP archive for tax season and insurance review',
    ],
  },
  {
    id: 'com.homeevidence.portfolio.lifetime',
    plan: 'portfolio',
    period: 'lifetime',
    displayName: 'Portfolio · Lifetime',
    description: 'One purchase. No renewal, no reminder email, no price change.',
    price: 99.99,
    badge: 'ONE-TIME',
    includes: [
      'Everything in Portfolio Annual, permanently',
      'No auto-renewal and nothing to cancel',
      'Transfers with your Apple Account on a new device',
    ],
  },
];

export const productById = (id?: string) => PRODUCTS.find(p => p.id === id);

const startOf = () => new Date().toISOString();
const addMonths = (months: number) => {
  const d = new Date();
  d.setMonth(d.getMonth() + months);
  return d.toISOString();
};

export function entitlementForProduct(id: string): Entitlement {
  const product = productById(id);
  if (!product) throw new Error('Unknown product');
  return {
    plan: 'portfolio',
    productId: product.id,
    source: storeKitAvailable() ? 'app-store' : 'preview',
    purchasedAt: startOf(),
    expiresAt:
      product.period === 'monthly'
        ? addMonths(1)
        : product.period === 'annual'
          ? addMonths(12)
          : undefined,
  };
}

export const freeEntitlement = (): Entitlement => ({ plan: 'free', source: 'preview' });

/** Native StoreKit 2 bridge is injected by the iOS/iPadOS shell. */
type StoreBridge = {
  purchase: (productId: string) => void;
  restore: () => void;
  manage: () => void;
};
declare global {
  interface Window {
    webkit?: { messageHandlers?: Record<string, { postMessage: (payload: unknown) => void }> };
    __homeEvidenceStore?: {
      resolve: (payload: { status: 'success' | 'cancelled' | 'failed'; productId?: string; expiresAt?: string; message?: string }) => void;
      bridge: StoreBridge;
    };
  }
}

export const storeKitAvailable = () =>
  typeof window !== 'undefined' && !!window.webkit?.messageHandlers?.homeEvidenceStore;

const post = (action: string, productId?: string) =>
  window.webkit?.messageHandlers?.homeEvidenceStore?.postMessage({ action, productId });

/** Resolves with the StoreKit transaction result, or null when no native shell exists. */
function awaitStoreResult(action: 'purchase' | 'restore', productId?: string, timeoutMs = 120000): Promise<Entitlement | null> {
  return new Promise(resolve => {
    if (!storeKitAvailable()) { resolve(null); return; }
    let settled = false;
    const finish = (payload: Parameters<NonNullable<Window['__homeEvidenceStore']>['resolve']>[0]) => {
      if (settled) return;
      settled = true;
      clearTimeout(timer);
      if (payload.status === 'success') {
        resolve({
          plan: 'portfolio',
          productId: payload.productId || productId || 'com.homeevidence.portfolio.annual',
          source: 'app-store',
          purchasedAt: startOf(),
          expiresAt: payload.expiresAt,
        });
      } else {
        resolve(null);
      }
    };
    const timer = setTimeout(() => finish({ status: 'failed', message: 'Store timed out' }), timeoutMs);
    window.__homeEvidenceStore = { resolve: finish, bridge: { purchase: id => post('purchase', id), restore: () => post('restore'), manage: () => post('manage') } };
    post(action, productId);
  });
}

export type PurchaseOutcome = { status: 'purchased' | 'cancelled' | 'unavailable'; entitlement?: Entitlement };

export async function purchaseProduct(productId: string): Promise<PurchaseOutcome> {
  const native = await awaitStoreResult('purchase', productId);
  if (native) return { status: 'purchased', entitlement: native };
  if (storeKitAvailable()) return { status: 'unavailable' };
  // Preview shell: no payment is taken. The entitlement is local and reversible.
  return { status: 'purchased', entitlement: entitlementForProduct(productId) };
}

export async function restorePurchases(): Promise<Entitlement | null> {
  if (!storeKitAvailable()) return null;
  return awaitStoreResult('restore');
}

export const manageSubscription = () => { if (storeKitAvailable()) post('manage'); };

export function isEntitled(entitlement: Entitlement | undefined): boolean {
  if (!entitlement || entitlement.plan === 'free') return false;
  if (!entitlement.expiresAt) return true;
  return new Date(entitlement.expiresAt).getTime() > Date.now();
}

export const daysLeft = (entitlement: Entitlement) => {
  if (!entitlement.expiresAt) return Infinity;
  return Math.max(0, Math.ceil((new Date(entitlement.expiresAt).getTime() - Date.now()) / 86400000));
};
