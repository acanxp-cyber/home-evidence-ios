export type Page = 'overview' | 'portfolio' | 'evidence' | 'compare' | 'case' | 'documents' | 'archive';
export type AccountRole = 'Tenant' | 'Landlord' | 'Property manager';
export interface Account { name: string; email: string; phone: string; company: string; role: AccountRole; language: string; }
export interface Property { name: string; address: string; state: string; leaseStart: string; moveOut: string; deposit: number; landlord: string; unit?: string; status?: 'Occupied' | 'Notice' | 'Vacant' | 'Archived'; tenantName?: string; tenantEmail?: string; monthlyRent?: number; propertyType?: 'Single-family house' | 'Apartment / condo' | 'Townhouse / villa' | 'Multi-unit building'; hasExterior?: boolean; }
export interface EvidenceItem {
  id: string; name: string; room: string; instruction: string;
  moveInImage?: string; moveOutImage?: string; capturedAt?: string; moveOutAt?: string;
  damageNote?: string; comparisonNote?: string; locationNote?: string;
  capturedBy?: string; capturedByEmail?: string; moveOutBy?: string; moveOutByEmail?: string;
  moveInSource?: 'Demo illustration' | 'Photo library' | 'Camera' | 'Files import'; moveOutSource?: 'Demo illustration' | 'Photo library' | 'Camera' | 'Files import';
  moveInFileName?: string; moveOutFileName?: string; moveInMime?: string; moveOutMime?: string;
  moveInFileSize?: number; moveOutFileSize?: number; moveInSha256?: string; moveOutSha256?: string;
}
export interface SupplementalRecord { id: string; category: string; title: string; description: string; required: boolean; tier?: 'fixed' | 'conditional' | 'optional'; fileName?: string; mimeType?: string; fileSize?: number; data?: string; uploadedAt?: string; uploadedBy?: string; uploaderEmail?: string; sha256?: string; notes?: string; }
export interface Deduction { id: string; item: string; amount: number; reason: string; evidenceIds: string[]; }
export type AssetCategory = 'Appliance' | 'Furniture' | 'System' | 'Fixture' | 'Safety' | 'Electronics';
export interface Asset { id: string; name: string; room: string; model: string; warranty: string; category?: AssetCategory; brand?: string; serial?: string; installedYear?: string; ownedBy?: 'Owner' | 'Tenant'; replacementValue?: number; conditionIn?: string; conditionOut?: string; photo?: string; receiptName?: string; }
export type UtilityKind = 'Electric' | 'Water' | 'Gas' | 'Sewer' | 'Trash' | 'Internet';
export interface MeterReading { id: string; kind: UtilityKind; provider: string; accountNumber: string; meterNumber?: string; unit: string; readingIn: string; readingOut?: string; readingInAt?: string; readingOutAt?: string; photoIn?: string; photoOut?: string; billName?: string; billData?: string; notes?: string; }
export type ContractKind = 'Residential lease' | 'Purchase & sale' | 'Closing disclosure' | 'Deed & title' | 'Property management' | 'Contractor / repair' | 'HOA / condo' | 'Guarantor' | 'Other';
export interface ContractRecord { id: string; kind: ContractKind; title: string; version: number; effectiveDate: string; parties: string; signed?: boolean; fileName?: string; mimeType?: string; fileSize?: number; data?: string; sha256?: string; note?: string; }
export interface Entitlement { plan: 'free' | 'portfolio'; productId?: string; source: 'app-store' | 'preview'; purchasedAt?: string; expiresAt?: string; }
export interface FloorRoom { id: string; type: 'Living' | 'Kitchen' | 'Bedroom' | 'Bathroom' | 'Utility' | 'Entry' | 'Outdoor'; label: string; x: number; y: number; w: number; h: number; }
export interface FloorplanLayout { bedrooms: number; bathrooms: number; gridSize: number; sortMode?: 'walkthrough' | 'roomType' | 'missingFirst'; rooms: FloorRoom[]; updatedAt: string; }
export interface PortfolioEntry { id: string; property: Property; evidence: EvidenceItem[]; deductions: Deduction[]; assets: Asset[]; supportingRecords: SupplementalRecord[]; meters: MeterReading[]; contracts: ContractRecord[]; floorplan: FloorplanLayout; }
export interface AppState { account: Account; activePropertyId: string; portfolio: PortfolioEntry[]; property: Property; evidence: EvidenceItem[]; deductions: Deduction[]; assets: Asset[]; supportingRecords: SupplementalRecord[]; meters: MeterReading[]; contracts: ContractRecord[]; floorplan: FloorplanLayout; entitlement: Entitlement; isDemo: boolean; updatedAt: string; }
export type DocumentKind = 'response' | 'index' | 'complaint';
