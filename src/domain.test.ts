import { describe, expect, it } from 'vitest';
import { initialState, freshState, createPortfolioEntry, blankInventory, blankSupportingRecords } from './lib/data';
import { languages, translateText } from './lib/i18n';
import { money, prettyDate, responseLetter, totalDeductions, buildEvidencePackage } from './lib/export';
import { FREE_PROPERTY_LIMIT, PRODUCTS, isEntitled, productById, entitlementForProduct } from './lib/iap';
import { LEGAL_VERSION, legalSections, DISCLAIMER_SHORT, PURCHASE_DISCLOSURE } from './lib/legal';

describe('Home Evidence domain', () => {
  it('ships 12 move-in scenes', () => expect(initialState.evidence).toHaveLength(12));
  it('calculates itemized deductions', () => expect(totalDeductions(initialState)).toBe(850));
  it('formats currency and local calendar dates', () => {
    expect(money(1800)).toBe('$1,800.00');
    expect(prettyDate('2026-11-28')).toBe('Nov 28, 2026');
  });
  it('includes charges without promising a legal outcome', () => {
    const letter = responseLetter(initialState);
    expect(letter).toContain('Living room carpet repair: $450.00');
    expect(letter).toContain('request clarification and supporting documentation');
    expect(letter).not.toContain('guarantee');
  });
  it('starts a blank workspace without demo records', () => {
    const fresh = freshState();
    expect(fresh.deductions).toHaveLength(0);
    expect(fresh.evidence.every(e => !e.moveInImage && !e.moveOutImage)).toBe(true);
    expect(fresh.isDemo).toBe(false);
    expect(fresh.entitlement.plan).toBe('free');
  });
  it('keeps multi-property evidence isolated and attributable', () => {
    expect(initialState.portfolio).toHaveLength(3);
    expect(initialState.portfolio.every(p => p.evidence.length === 12)).toBe(true);
    expect(initialState.portfolio[0].property.name).not.toBe(initialState.portfolio[1].property.name);
    expect(initialState.portfolio[0].evidence[0].capturedByEmail).toBe('alex@example.com');
    expect(initialState.portfolio[1].evidence[0].capturedByEmail).toBe('jordan@example.com');
  });
  it('covers twenty supplemental categories including notices and utilities', () => {
    expect(initialState.supportingRecords).toHaveLength(20);
    expect(blankSupportingRecords()).toHaveLength(20);
    expect(initialState.supportingRecords.some(r=>r.id==='sr-property-tax')).toBe(true);
    expect(initialState.supportingRecords.some(r=>r.id==='sr-special-tax')).toBe(true);
    expect(initialState.supportingRecords.some(r=>r.id==='sr-notices')).toBe(true);
    expect(initialState.supportingRecords.some(r=>r.id==='sr-utility-bills')).toBe(true);
    expect(initialState.supportingRecords.filter(r=>r.tier==='fixed').length).toBeGreaterThan(5);
    expect(responseLetter(initialState)).toContain('Alex Morgan\nalex@example.com');
  });
  it('generates five separate bedroom modules and bedroom-specific evidence',()=>{
    const entry=createPortfolioEntry('five-bed',{...freshState().property,name:'Five bedroom test'},5,2);
    expect(entry.floorplan.rooms.filter(r=>r.type==='Bedroom')).toHaveLength(5);
    expect(entry.evidence.filter(e=>e.room.startsWith('Bedroom'))).toHaveLength(15);
    expect(entry.evidence.filter(e=>e.room.startsWith('Bathroom'))).toHaveLength(2);
    expect(entry.evidence).toHaveLength(25);
    expect(new Set(entry.evidence.map(e=>e.id)).size).toBe(entry.evidence.length);
  });
  it('ships thirty standard language options',()=>{
    expect(languages).toHaveLength(30);
    expect(new Set(languages.map(l=>l.code)).size).toBe(30);
    expect(languages.some(l=>l.code==='zh-CN')).toBe(true);
    expect(translateText('zh-CN','Evidence library')).toBe('证据资料库');
    expect(translateText('zh-CN','Bedroom 5')).toBe('卧室 5');
  });
  it('adds six exterior modules in a stable walkthrough order',()=>{
    const entry=createPortfolioEntry('house',{...freshState().property,name:'Single family'},3,2,true);
    expect(entry.floorplan.rooms.filter(r=>r.type==='Outdoor')).toHaveLength(6);
    expect(entry.evidence.filter(e=>e.id.startsWith('ev-outdoor'))).toHaveLength(12);
    expect(entry.evidence).toHaveLength(31);
    expect(entry.floorplan.rooms.slice(0,3).map(r=>r.type)).toEqual(['Entry','Living','Kitchen']);
    expect(entry.floorplan.sortMode).toBe('walkthrough');
  });
  it('builds a complete ZIP for sharing and email handoff',async()=>{
    const pack=await buildEvidencePackage(freshState(),'response');
    expect(pack.filename).toBe('home-evidence-response-package.zip');
    expect(pack.blob.size).toBeGreaterThan(1000);
    expect(pack.blob.type).toContain('zip');
  });
  it('gates portfolios behind one Apple in-app purchase with a free single-property plan',()=>{
    expect(FREE_PROPERTY_LIMIT).toBe(1);
    expect(PRODUCTS).toHaveLength(3);
    expect(PRODUCTS.map(p=>p.id)).toEqual([
      'com.homeevidence.portfolio.monthly',
      'com.homeevidence.portfolio.annual',
      'com.homeevidence.portfolio.lifetime'
    ]);
    expect(PRODUCTS.every(p=>p.plan==='portfolio')).toBe(true);
    expect(productById('com.homeevidence.portfolio.annual')?.price).toBe(39.99);
    expect(isEntitled({plan:'free',source:'preview'})).toBe(false);
    const monthly=entitlementForProduct('com.homeevidence.portfolio.monthly');
    expect(isEntitled(monthly)).toBe(true);
    expect(monthly.expiresAt).toBeTruthy();
    const lifetime=entitlementForProduct('com.homeevidence.portfolio.lifetime');
    expect(lifetime.expiresAt).toBeUndefined();
    expect(isEntitled({plan:'portfolio',source:'preview',expiresAt:'2020-01-01T00:00:00.000Z'})).toBe(false);
  });
  it('keeps inventory categories fixed and single-family systems optional',()=>{
    const condo=blankInventory('Apartment / condo');
    const house=blankInventory('Single-family house');
    expect(condo.length).toBe(13);
    expect(house.length).toBe(16);
    expect(house.some(a=>a.name==='A/C condenser')).toBe(true);
    expect(condo.some(a=>a.name==='A/C condenser')).toBe(false);
    expect(condo.every(a=>['Appliance','Furniture','System','Safety','Electronics'].includes(a.category!))).toBe(true);
    expect(initialState.assets.filter(a=>a.serial).length).toBeGreaterThan(0);
  });
  it('records utilities with both readings and versioned contracts',()=>{
    expect(initialState.meters).toHaveLength(3);
    const electric=initialState.meters.find(m=>m.kind==='Electric')!;
    expect(Number(electric.readingOut)-Number(electric.readingIn)).toBe(2665);
    expect(electric.accountNumber).toBe('AE-4471-22');
    expect(initialState.contracts.length).toBe(5);
    const lease=initialState.contracts.find(c=>c.kind==='Residential lease')!;
    expect(lease.version).toBe(1);
    expect(lease.signed).toBe(true);
    expect(initialState.contracts.some(c=>c.kind==='Deed & title')).toBe(true);
    expect(initialState.contracts.some(c=>c.kind==='Closing disclosure')).toBe(true);
  });
  it('ships disclaimers that separate integrity checks from legal proof',()=>{
    expect(legalSections.length).toBeGreaterThanOrEqual(9);
    expect(legalSections.map(s=>s.id)).toContain('purchases');
    expect(legalSections.map(s=>s.id)).toContain('integrity');
    expect(legalSections.find(s=>s.id==='integrity')!.body).toContain('does not prove when a photo was taken');
    expect(legalSections.find(s=>s.id==='purchases')!.body).toContain('Apple is the merchant of record');
    expect(DISCLAIMER_SHORT).toContain('Not legal');
    expect(PURCHASE_DISCLOSURE).toContain('Apple Account');
    expect(LEGAL_VERSION).toBe('2026-11-29');
  });
});
