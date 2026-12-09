export interface BrandPricing {
  currency: string;
  monthlyFrom?: number | null;
  quarterlyFrom?: number | null;
  yearlyFrom?: number | null;
  billingCycles: string[];
  notes?: string;
}

export interface BrandSource {
  label: string;
  url: string;
  verifiedAt: string;
}

export interface ServiceBrand {
  id: string;
  slug: string;
  rank: number;
  isFeatured?: boolean;
  name: string;
  englishBadge: string;
  officialUrl: string;
  affiliateUrl: string;
  inviteCode: string;
  promoCode: string | null;
  startingPrice: number;
  priceDisplay: string;
  pricing: BrandPricing;
  lineTypes: string[];
  lineCategory: 'IEPL' | 'IPLC' | '混合专线' | '待核验';
  protocols: string[];
  deviceLimit: string;
  planNotes: string;
  summary: string;
  highlights: string[];
  precautions: string[];
  reviewSummary: string;
  reviewUrl: string;
  updatedAt: string;
  sources: BrandSource[];
  affiliateDisclosure: string;
  status: 'verified' | 'pending' | 'archived';
}

export type BrandEntry = ServiceBrand;

export interface ServicesDataset {
  version: string;
  lastUpdated: string;
  rankingPolicy: string;
  brands: ServiceBrand[];
}

export interface BrandsDataset {
  version: string;
  lastUpdated: string;
  policy: string;
  fieldsSpec: Record<string, string>;
  brands: BrandEntry[];
}

export interface CategoryItem {
  id: string;
  slug: string;
  name: string;
  shortName: string;
  description: string;
  href: string;
  icon: string;
  group: 'core' | 'guides' | 'clients' | 'tech' | 'about';
  order: number;
  featuredModules?: number[];
}

export interface NavItem {
  label: string;
  href: string;
  icon: string;
  description?: string;
  matchPrefix?: string;
}

export interface SidebarGroup {
  id: string;
  title: string;
  items: NavItem[];
}

export interface NavigationData {
  mainNav: NavItem[];
  sidebarGroups: SidebarGroup[];
  footerColumns: {
    title: string;
    links: { label: string; href: string }[];
  }[];
}
