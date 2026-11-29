import type { AppState, Asset, ContractRecord, EvidenceItem, MeterReading, PortfolioEntry, Property, SupplementalRecord } from '../types';
import { createFloorplan } from './floorplan';
import { freeEntitlement } from './iap';

const detailFor = (title: string, accent: string) => {
  if (title.includes('Entry')) return `<rect x="620" y="85" width="190" height="335" rx="5" fill="#eee9df" stroke="${accent}" stroke-width="8"/><circle cx="765" cy="265" r="12" fill="#c6aa70"/><rect x="720" y="220" width="45" height="30" rx="5" fill="#334b43"/><path d="M665 115h100" stroke="${accent}" stroke-width="3"/>`;
  if (title.includes('Kitchen') || title.includes('Counters')) return `<path d="M410 170h400v230H410z" fill="#ece8df" stroke="${accent}" stroke-width="6"/><path d="M410 250h400M520 170v230M650 170v230" stroke="${accent}" stroke-width="5"/><rect x="535" y="280" width="95" height="100" rx="4" fill="#4c5652"/><circle cx="558" cy="305" r="9" fill="#c8d1ca"/><circle cx="605" cy="305" r="9" fill="#c8d1ca"/>`;
  if (title.includes('Refrigerator')) return `<rect x="510" y="70" width="175" height="355" rx="12" fill="#d9dedb" stroke="${accent}" stroke-width="7"/><path d="M510 220h175M650 110v75M650 250v95" stroke="${accent}" stroke-width="6"/><rect x="710" y="140" width="105" height="260" rx="8" fill="#b9c5c1" stroke="${accent}" stroke-width="6"/><path d="M720 205h85M720 270h85M720 335h85" stroke="${accent}" stroke-width="4"/>`;
  if (title.includes('Bathroom')) return `<rect x="520" y="115" width="295" height="230" rx="10" fill="#edf2ef" stroke="${accent}" stroke-width="7"/><path d="M520 220h295M610 115v230" stroke="${accent}" stroke-width="4"/><ellipse cx="685" cy="390" rx="95" ry="50" fill="#f4f5f0" stroke="${accent}" stroke-width="6"/><path d="M600 390v55h170v-55" fill="#e7ece8" stroke="${accent}" stroke-width="5"/>`;
  if (title.includes('Bedroom')) return `<rect x="475" y="285" width="340" height="150" rx="15" fill="#f2eee7" stroke="${accent}" stroke-width="7"/><rect x="500" y="250" width="135" height="70" rx="15" fill="#e9e3d8"/><path d="M490 435v65M800 435v65" stroke="${accent}" stroke-width="10"/>`;
  if (title.includes('Carpet')) return `<path d="M410 390L810 330v210H410z" fill="#a89782"/><path d="M430 410L790 355M430 450L790 395M430 490L790 435" stroke="#d8cbbb" stroke-width="5"/><path d="M610 360v180" stroke="#76695a" stroke-width="5" stroke-dasharray="12 8"/>`;
  if (title.includes('Walls')) return `<rect x="465" y="100" width="350" height="310" fill="#eae4dc" stroke="${accent}" stroke-width="5"/><path d="M560 210q30-35 58 8t65 0" stroke="#9b806e" stroke-width="7" fill="none"/><circle cx="710" cy="315" r="18" fill="#a88e79" opacity=".65"/>`;
  if (title.includes('Windows')) return `<rect x="480" y="75" width="315" height="310" fill="#e8f0eb" stroke="${accent}" stroke-width="9"/><path d="M637 75v310M480 230h315" stroke="${accent}" stroke-width="6"/><path d="M495 90l285 280M780 90L495 370" stroke="#94a9a0" stroke-width="2" opacity=".45"/>`;
  if (title.includes('Meters')) return `<circle cx="570" cy="210" r="105" fill="#edf0e9" stroke="${accent}" stroke-width="9"/><path d="M570 210l55-55" stroke="#a25f4d" stroke-width="8"/><text x="570" y="275" text-anchor="middle" font-family="Arial" font-size="30" fill="${accent}">03842.6</text><rect x="710" y="110" width="110" height="110" rx="55" fill="#f0f1ea" stroke="${accent}" stroke-width="8"/><circle cx="765" cy="165" r="17" fill="#89958c"/>`;
  if (title.includes('Keys')) return `<circle cx="570" cy="190" r="58" fill="none" stroke="#b4955e" stroke-width="18"/><path d="M610 235l125 125 35-35 28 28 35-35-100-100" fill="none" stroke="#b4955e" stroke-width="22"/><rect x="690" y="100" width="120" height="80" rx="12" fill="#364c44"/><circle cx="750" cy="140" r="16" fill="#c9d7ce"/>`;
  return `<rect x="490" y="270" width="315" height="135" rx="20" fill="#ece9df"/><path d="M510 405v85M785 405v85" stroke="${accent}" stroke-width="12"/><rect x="525" y="240" width="110" height="55" rx="12" fill="#f5f1e8"/>`;
};
const scene = (title: string, room: string, variant: 'before' | 'after' = 'before') => {
  const palettes: Record<string, [string, string, string]> = { Entry:['#d9d2c6','#b7a58e','#736557'], Living:['#d4ddd6','#a9b8aa','#5d7162'], Kitchen:['#ddd8cd','#b5ab99','#7c6e5b'], Bath:['#d5dfe0','#a9bdc0','#668084'], Bedroom:['#ded7d0','#baaaa0','#806e64'], Utility:['#d7d9d4','#b1b5ac','#747a70'] };
  const [wall,floor,accent]=palettes[room]||palettes.Living;
  const safeTitle=title.replace(/&/g,'&amp;');
  const svg=`<svg xmlns="http://www.w3.org/2000/svg" width="900" height="600"><rect width="900" height="600" fill="${wall}"/><path d="M0 390L450 290 900 390V600H0Z" fill="${floor}"/><path d="M0 0H900V390L450 290 0 390Z" fill="${wall}"/><rect x="70" y="90" width="250" height="235" rx="4" fill="#eef3ef" stroke="${accent}" stroke-width="8"/><path d="M195 90V325M70 207H320" stroke="${accent}" stroke-width="5"/>${detailFor(title,accent)}${variant==='after'?`<path d="M710 410l45 28-25 18-45-30z" fill="#8c5e4a" opacity=".8"/><path d="M325 520q70-35 120 5" stroke="#7c695c" stroke-width="8" fill="none" opacity=".65"/>`:''}<rect x="24" y="24" width="185" height="42" rx="21" fill="#173e35"/><text x="116" y="52" text-anchor="middle" fill="white" font-family="Arial" font-size="18">2D DEMO · ${variant==='before'?'BASELINE':'MOVE-OUT'}</text><text x="450" y="570" text-anchor="middle" fill="#263d35" font-family="Arial" font-size="22">${safeTitle}</text></svg>`;
  return `data:image/svg+xml;charset=UTF-8,${encodeURIComponent(svg)}`;
};
const definitions:Array<[string,string,string]>=[
  ['Entry & smart lock','Entry','Wide doorway, lock close-up, keys, scuffs and threshold.'],
  ['Living room overview','Living','Two opposite wide angles, ceiling, walls, outlets and floor.'],
  ['Bedroom overview','Bedroom','Every wall, closet interior, window, outlet and flooring.'],
  ['Kitchen overview','Kitchen','Cabinets, backsplash, floor, ceiling, sink and appliances.'],
  ['Counters & appliances','Kitchen','Cooktop, counters, cabinet fronts, model labels and stains.'],
  ['Refrigerator & dishwasher','Kitchen','Interior racks, seals, serial labels and under-sink plumbing.'],
  ['Bathroom & drainage','Bath','Tub, grout, fixtures, vanity, toilet and drainage close-ups.'],
  ['Carpet & floor seams','Living','Thresholds, seams, worn patches and same-angle close-ups.'],
  ['Walls & existing marks','Bedroom','Wide reference and close-up with a common-size object.'],
  ['Windows & screens','Bedroom','Glass, tracks, locks, screens, blinds and cracks.'],
  ['Meters & smoke alarms','Utility','Readable meter values, serials, alarm status and location.'],
  ['Keys & handover list','Entry','Every key, fob, access card, mailbox key and signed form.']
];
export const blankEvidence=(bedrooms=1,bathrooms=1,includeOutdoor=false):EvidenceItem[]=>{
  if(bedrooms===1&&bathrooms===1&&!includeOutdoor)return definitions.map(([name,room,instruction],i)=>({id:`ev-${i+1}`,name,room,instruction,locationNote:`${room} · reference angle A`}));
  const base=definitions.filter(([,room])=>room!=='Bedroom'&&room!=='Bath').map(([name,room,instruction],i)=>({id:`ev-base-${i+1}`,name,room,instruction,locationNote:`${room} · reference angle A`}));
  const bedroomRecords=Array.from({length:bedrooms},(_,n)=>[2,8,9].map((index,j)=>{const [,room,instruction]=definitions[index];const label=['overview','walls & existing marks','windows & screens'][j];return{id:`ev-bedroom-${n+1}-${j+1}`,name:`Bedroom ${n+1} · ${label}`,room:`Bedroom ${n+1}`,instruction,locationNote:`Bedroom ${n+1} · reference angle A`};})).flat();
  const bathroomRecords=Array.from({length:bathrooms},(_,n)=>{const instruction=definitions[6][2];return{id:`ev-bathroom-${n+1}`,name:`Bathroom ${n+1} · fixtures & drainage`,room:`Bathroom ${n+1}`,instruction,locationNote:`Bathroom ${n+1} · reference angle A`};});
  const outdoorScenes:Array<[string,string,string]>=[
    ['Front setback & address','Front yard & facade','Photograph the street frontage, visible address, lawn, trees and trip hazards from the curb.'],
    ['Facade, porch & steps','Front yard & facade','Capture siding, porch, handrails, steps, lighting, doorbell and visible exterior damage.'],
    ['Roof covering & gutters','Roof & exterior walls','From a safe ground position, record roof edges, gutters, downspouts and visible displaced materials.'],
    ['Siding, foundation & vents','Roof & exterior walls','Walk each accessible elevation; record cracks, staining, vents, windows and utility penetrations.'],
    ['Rear grading & drainage','Backyard & drainage','Record soil slope, standing water, drains, downspout discharge and erosion without guessing hidden conditions.'],
    ['Yard, trees & visible hazards','Backyard & drainage','Capture lawn, visible tree damage, exposed roots, holes and boundary conditions.'],
    ['Driveway & walkways','Driveway & garage','Record pavement, cracks, slopes, trip edges, parking area and exterior lighting.'],
    ['Garage door & opener','Driveway & garage','Capture door panels, tracks, safety sensors, opener model and remotes; test only when safe.'],
    ['Deck, patio & railings','Deck, fence & gates','Record walking surfaces, stairs, guards, connections and visible movement or deterioration.'],
    ['Fence, gates & retaining walls','Deck, fence & gates','Capture both sides where accessible, gate hardware, wall leaning and damaged sections.'],
    ['Exterior HVAC & utility meters','Outdoor systems','Record condenser, visible service labels, shutoffs, meter numbers and clearances without opening equipment.'],
    ['Outdoor faucets & irrigation','Outdoor systems','Capture hose bibs, controller, visible valves, sprinkler overspray and active leaks.']
  ];
  const outdoorRecords=includeOutdoor?outdoorScenes.map(([name,room,instruction],i)=>({id:`ev-outdoor-${i+1}`,name,room,instruction,locationNote:`${room} · exterior reference angle`})):[];
  return [...base,...bedroomRecords,...bathroomRecords,...outdoorRecords];
};
const demoMoveIn=new Set([0,1,2,3,4,5,6,7]); const demoMoveOut=new Set([0,1,3,7]);
export const evidence:EvidenceItem[]=blankEvidence().map((e,i)=>({...e,
  ...(demoMoveIn.has(i)?{moveInImage:scene(e.name,e.room),capturedAt:'2026-08-15T10:30:00.000Z',capturedBy:'Alex Morgan',capturedByEmail:'alex@example.com',moveInSource:'Demo illustration' as const,moveInFileName:`DEMO-${e.id}-move-in.svg`,moveInMime:'image/svg+xml',damageNote:i===7?'Small worn patch documented near the doorway.':''}:{}),
  ...(demoMoveOut.has(i)?{moveOutImage:scene(e.name,e.room,'after'),moveOutAt:'2026-11-28T15:20:00.000Z',moveOutBy:'Alex Morgan',moveOutByEmail:'alex@example.com',moveOutSource:'Demo illustration' as const,moveOutFileName:`DEMO-${e.id}-move-out.svg`,moveOutMime:'image/svg+xml'}:{})
}));
export const blankSupportingRecords=():SupplementalRecord[]=>[
  {id:'sr-lease',category:'Agreement',title:'Signed lease & all addenda',description:'Complete lease, deposit terms, pet, cleaning, repair and early-termination clauses. Renewals are new versions, never overwrites.',required:true,tier:'fixed'},
  {id:'sr-handover',category:'Condition',title:'Signed condition / handover report',description:'Landlord checklist, tenant corrections, signatures and delivery confirmation.',required:true,tier:'fixed'},
  {id:'sr-payments',category:'Financial',title:'Deposit, rent & fee receipts',description:'Proof of deposit, rent ledger, utility payments and all non-refundable fees.',required:true,tier:'fixed'},
  {id:'sr-repairs',category:'Maintenance',title:'Repair requests & service invoices',description:'Dated requests, response times, contractor reports, invoices and before/after records.',required:false,tier:'conditional'},
  {id:'sr-messages',category:'Communication',title:'Messages, emails & formal notices',description:'Export complete threads with sender, date and attachments; preserve notices and delivery proof.',required:true,tier:'fixed'},
  {id:'sr-statement',category:'Move-out',title:'Deduction statement & actual receipts',description:'Itemized charges, invoices, estimates, inspection record and proof of refund or balance.',required:true,tier:'fixed'},
  {id:'sr-insurance',category:'Coverage',title:'Insurance & warranty documents',description:'Policy, declarations, exclusions, claim number, denial letter and appeal history.',required:false,tier:'conditional'},
  {id:'sr-property-tax',category:'Government & tax',title:'Property tax assessment & payment proof',description:'County / city assessment, parcel number, tax year, bill, payment receipt, delinquency notice and appeal record.',required:false,tier:'conditional'},
  {id:'sr-income-tax',category:'Government & tax',title:'Rental income tax workpapers',description:'Schedule E support, rental ledger, 1099 forms, receipts, depreciation and improvement records; separate each property.',required:false,tier:'optional'},
  {id:'sr-license',category:'Government & compliance',title:'Rental license, registration & inspection',description:'Local rental license, business registration, housing inspection, certificate of occupancy, payment and renewal proof.',required:false,tier:'conditional'},
  {id:'sr-transfer-fees',category:'Government & tax',title:'Transfer, recording & acquisition fees',description:'Deed, settlement statement, transfer / documentary tax, recording fee and official payment evidence where applicable.',required:false,tier:'conditional'},
  {id:'sr-special-tax',category:'Government & tax',title:'Short-term lodging & special local taxes',description:'Only where applicable: occupancy / lodging / sales tax registration, returns, receipts, exemptions and remittance proof.',required:false,tier:'conditional'},
  {id:'sr-notices',category:'Notice & delivery',title:'Notices with proof of delivery',description:'Entry notices, cure or pay-or-quit notices, termination and non-renewal letters, plus certified-mail receipt, tracking page or hand delivery signature.',required:true,tier:'fixed'},
  {id:'sr-identity',category:'Authority',title:'Ownership, identity & signing authority',description:'Deed or title, entity documents, operating agreement, power of attorney, or manager authorization. Needed when the signer is not the recorded owner.',required:false,tier:'conditional'},
  {id:'sr-safety',category:'Safety',title:'Safety systems, alarms & service log',description:'Smoke and CO alarm test dates, GFCI and AFCI tests, water-heater T&P valve, fire extinguisher tag, radon or mold readings and professional service reports.',required:false,tier:'conditional'},
  {id:'sr-hoa',category:'HOA & permits',title:'HOA, condo rules & work permits',description:'HOA rules and architectural approvals, condo bylaws, fines, city permits, inspection cards and contractor license evidence for permitted work.',required:false,tier:'conditional'},
  {id:'sr-keys',category:'Access',title:'Keys, access & smart-lock log',description:'Every key, fob, mailbox and storage key, plus smart-lock codes, vendor access windows, lock changes and returned-key confirmation.',required:true,tier:'fixed'},
  {id:'sr-utility-bills',category:'Utilities',title:'Utility bills & final statements',description:'Opening and closing bills per utility, account transfer or disconnect confirmation, and any unpaid balance or lien notice. Pair with the meter readings in Utilities.',required:true,tier:'fixed'},
  {id:'sr-pet',category:'Incident',title:'Pet, incident & neighbor records',description:'Pet addendum and vaccination records, incident reports, photos of damage, noise or nuisance complaints and witness statements.',required:false,tier:'optional'},
  {id:'sr-other',category:'Supplemental',title:'Video, audio & third-party reports',description:'Only where lawfully recorded; keep originals and note consent requirements and source.',required:false,tier:'optional'}
];
const demoRecords=blankSupportingRecords().map(r=>r.id==='sr-lease'?{...r,fileName:'DEMO-lease-summary.txt',mimeType:'text/plain',fileSize:86,data:`data:text/plain;charset=UTF-8,${encodeURIComponent('DEMO ONLY — Sample lease summary. Replace with the complete signed lease and all addenda.')}`,uploadedAt:'2026-08-15T11:00:00.000Z',uploadedBy:'Alex Morgan',uploaderEmail:'alex@example.com'}:r);

/**
 * Inventory template: categories are fixed so reports and exports stay
 * comparable; individual items are suggestions, not mandatory checkboxes.
 * A serial-plate photo plus model number is the single most reusable record
 * for repairs, warranty claims and insurance.
 */
export const blankInventory=(propertyType:Property['propertyType']='Apartment / condo'):Asset[]=>{
  const base:Array<Partial<Asset>&{name:string;room:string;category:Asset['category']}>=[
    {name:'Refrigerator',room:'Kitchen',category:'Appliance'},
    {name:'Range / oven',room:'Kitchen',category:'Appliance'},
    {name:'Dishwasher',room:'Kitchen',category:'Appliance'},
    {name:'Microwave / hood',room:'Kitchen',category:'Appliance'},
    {name:'Washer',room:'Utility',category:'Appliance'},
    {name:'Dryer',room:'Utility',category:'Appliance'},
    {name:'HVAC air handler / furnace',room:'Utility',category:'System'},
    {name:'Water heater',room:'Utility',category:'System'},
    {name:'Smoke & CO alarms',room:'Utility',category:'Safety'},
    {name:'Smart lock / thermostat',room:'Entry',category:'Electronics'},
    {name:'Sofa / seating',room:'Living',category:'Furniture'},
    {name:'Mattress & bed frame',room:'Bedroom 1',category:'Furniture'},
    {name:'Dining table & chairs',room:'Kitchen',category:'Furniture'}
  ];
  if(propertyType==='Single-family house'||propertyType==='Townhouse / villa'){
    base.push({name:'A/C condenser',room:'Outdoor systems',category:'System'},{name:'Garage door opener',room:'Driveway & garage',category:'System'},{name:'Irrigation controller',room:'Outdoor systems',category:'System'});
  }
  return base.map((item,i)=>({id:`asset-template-${i+1}`,name:item.name,room:item.room,category:item.category,model:'',brand:'',serial:'',warranty:'',installedYear:'',ownedBy:'Owner',replacementValue:undefined,conditionIn:'',conditionOut:''}));
};
const demoAssets:Asset[]=[
  {id:'a1',name:'Refrigerator',room:'Kitchen',category:'Appliance',brand:'Samsung',model:'RF28T5001SR',serial:'0B3D-4471',warranty:'2027-08-15',installedYear:'2024',ownedBy:'Owner',replacementValue:2100},
  {id:'a2',name:'HVAC system',room:'Utility',category:'System',brand:'Trane',model:'4TWR4036G1',serial:'TR-99201',warranty:'2028-01-20',installedYear:'2022',ownedBy:'Owner',replacementValue:8200},
  {id:'a3',name:'Water heater',room:'Utility',category:'System',brand:'Rheem',model:'XE50T10HS',serial:'RH-55128',warranty:'2029-03-01',installedYear:'2023',ownedBy:'Owner',replacementValue:1450},
  {id:'a4',name:'Smoke & CO alarms',room:'Utility',category:'Safety',brand:'Kidde',model:'P3010B / KN-COB',serial:'',warranty:'2033-08-01',installedYear:'2023',ownedBy:'Owner',replacementValue:180},
  {id:'a5',name:'Sofa / seating',room:'Living',category:'Furniture',brand:'',model:'3-seat fabric',serial:'',warranty:'',installedYear:'2024',ownedBy:'Tenant',replacementValue:900},
  {id:'a6',name:'Mattress & bed frame',room:'Bedroom 1',category:'Furniture',brand:'',model:'Queen',serial:'',warranty:'',installedYear:'2024',ownedBy:'Tenant',replacementValue:800}
];
export const demoMeters=():MeterReading[]=>[
  {id:'m-electric',kind:'Electric',provider:'Austin Energy',accountNumber:'AE-4471-22',meterNumber:'M-884201',unit:'kWh',readingIn:'18432',readingOut:'21097',readingInAt:'2026-08-15T10:20:00.000Z',readingOutAt:'2026-11-28T15:00:00.000Z',notes:'Meter photo taken at handover with the tenant present.'},
  {id:'m-water',kind:'Water',provider:'City of Austin Water',accountNumber:'WA-1180-04',meterNumber:'W-55120',unit:'gal',readingIn:'128400',readingOut:'131260',readingInAt:'2026-08-15T10:25:00.000Z',readingOutAt:'2026-11-28T15:05:00.000Z'},
  {id:'m-gas',kind:'Gas',provider:'Texas Gas Service',accountNumber:'TXG-8821',meterNumber:'G-33910',unit:'ft³',readingIn:'4820',readingOut:'5231',readingInAt:'2026-08-15T10:30:00.000Z',readingOutAt:'2026-11-28T15:10:00.000Z'}
];
export const defaultContracts=(property:Property):ContractRecord[]=>[
  {id:'ct-lease',kind:'Residential lease',title:'Residential lease & addenda',version:1,effectiveDate:property.leaseStart,parties:`${property.tenantName||'Tenant'} / ${property.landlord||'Owner'}`,signed:true,note:'Demo summary attached. Replace with the complete signed lease, disclosures and every addendum.'},
  {id:'ct-purchase',kind:'Purchase & sale',title:'Purchase & sale agreement',version:1,effectiveDate:'2026-07-01',parties:'Buyer / seller',signed:false,note:'Only needed when this property was bought or sold. Keep the fully executed agreement and all counteroffers.'},
  {id:'ct-closing',kind:'Closing disclosure',title:'Closing disclosure & settlement statement',version:1,effectiveDate:'2026-07-28',parties:'Buyer / lender',signed:false,note:'Line-by-line closing costs, escrow, prepaid tax and credits. Also useful evidence for acquisition cost basis.'},
  {id:'ct-deed',kind:'Deed & title',title:'Deed, title policy & recorded instruments',version:1,effectiveDate:'2026-07-30',parties:'County recorder',signed:false,note:'Proves ownership and legal description; needed for tax, insurance, HOA and sale evidence.'},
  {id:'ct-hoa',kind:'HOA / condo',title:'HOA / condo rules & architectural approvals',version:1,effectiveDate:'2026-08-01',parties:'Association',signed:false,note:'Only for HOA or condo property. Include dues statements, fines and approved work.'}
];
const primaryProperty:Property={name:'Maple Court · Apt 4B',address:'820 Maple Court, Austin, TX',state:'Texas',leaseStart:'2026-08-15',moveOut:'2026-11-28',deposit:1800,landlord:'Maple Court Management',unit:'4B',status:'Notice',tenantName:'Alex Morgan',tenantEmail:'alex@example.com',monthlyRent:1800,propertyType:'Apartment / condo',hasExterior:false};
const primaryDeductions=[{id:'d1',item:'Living room carpet repair',amount:450,reason:'Damage beyond normal wear',evidenceIds:['ev-2','ev-8']},{id:'d2',item:'General cleaning',amount:220,reason:'Cleaning required after move-out',evidenceIds:['ev-4','ev-5']},{id:'d3',item:'Wall touch-up',amount:180,reason:'Unreported wall marks',evidenceIds:[]}];
export const createPortfolioEntry=(id:string,property:Property,bedrooms=1,bathrooms=1,includeOutdoor=false):PortfolioEntry=>({id,property:{...property,hasExterior:includeOutdoor},evidence:blankEvidence(bedrooms,bathrooms,includeOutdoor),deductions:[],assets:blankInventory(property.propertyType),supportingRecords:blankSupportingRecords(),meters:[],contracts:defaultContracts(property),floorplan:createFloorplan(bedrooms,bathrooms,includeOutdoor)});
const secondary=createPortfolioEntry('property-2',{name:'Cedar House · Unit 2',address:'144 Cedar Street, Austin, TX',state:'Texas',leaseStart:'2026-05-01',moveOut:'',deposit:2200,landlord:'Alex Morgan',unit:'2',status:'Occupied',tenantName:'Jordan Lee',tenantEmail:'jordan@example.com',monthlyRent:2200});
secondary.evidence=secondary.evidence.map((e,i)=>i<6?{...e,moveInImage:scene(e.name,e.room),capturedAt:'2026-05-01T14:00:00.000Z',capturedBy:'Jordan Lee',capturedByEmail:'jordan@example.com',moveInSource:'Demo illustration',moveInFileName:`DEMO-${e.id}-move-in.svg`,moveInMime:'image/svg+xml'}:e);
const third=createPortfolioEntry('property-3',{name:'Willow Loft · 8A',address:'77 Willow Avenue, Austin, TX',state:'Texas',leaseStart:'2026-10-01',moveOut:'',deposit:1500,landlord:'Alex Morgan',unit:'8A',status:'Occupied',tenantName:'Sam Rivera',tenantEmail:'sam@example.com',monthlyRent:1500});
third.evidence=third.evidence.map((e,i)=>i<3?{...e,moveInImage:scene(e.name,e.room),capturedAt:'2026-10-01T09:00:00.000Z',capturedBy:'Sam Rivera',capturedByEmail:'sam@example.com',moveInSource:'Demo illustration',moveInFileName:`DEMO-${e.id}-move-in.svg`,moveInMime:'image/svg+xml'}:e);
const primary:PortfolioEntry={id:'property-1',property:primaryProperty,evidence,deductions:primaryDeductions,assets:demoAssets,supportingRecords:demoRecords,meters:demoMeters(),contracts:defaultContracts(primaryProperty),floorplan:createFloorplan(1,1)};
export const initialState:AppState={account:{name:'Alex Morgan',email:'alex@example.com',phone:'+1 512 555 0142',company:'Maple Court Portfolio',role:'Landlord',language:'en'},activePropertyId:'property-1',portfolio:[primary,secondary,third],property:primary.property,evidence:primary.evidence,deductions:primary.deductions,assets:primary.assets,supportingRecords:primary.supportingRecords,meters:primary.meters,contracts:primary.contracts,floorplan:primary.floorplan,entitlement:freeEntitlement(),isDemo:true,updatedAt:new Date().toISOString()};
export const freshState=():AppState=>{const blank=createPortfolioEntry('property-1',{name:'My home',address:'',state:'Texas',leaseStart:new Date().toISOString().slice(0,10),moveOut:'',deposit:0,landlord:'',unit:'',status:'Occupied',tenantName:'Alex Morgan',tenantEmail:'alex@example.com',monthlyRent:0});return{...initialState,activePropertyId:'property-1',portfolio:[blank],property:blank.property,evidence:blank.evidence,deductions:blank.deductions,assets:blank.assets,supportingRecords:blank.supportingRecords,meters:blank.meters,contracts:blank.contracts,floorplan:blank.floorplan,entitlement:freeEntitlement(),isDemo:false,updatedAt:new Date().toISOString()};};
export {scene};
