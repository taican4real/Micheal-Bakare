export const WORK_CATEGORIES = [
  'Compositions',
  'Productions',
  'Arrangements',
  'Music Direction',
  'Piano Works',
  'Scores',
  'Manuscripts',
  'Publications',
  'Recordings',
  'Performances',
  'Collaborations',
  'Scholarly Works'
];

export interface WorkLink {
  title: string;
  url: string;
}

export interface PortfolioWork {
  id?: string;
  title: string;
  description: string;
  year: string;
  category: string;
  role: string;
  collaborators: string;
  coverImageUrl: string;
  gallery: string[];
  videoUrl: string;
  audioMetadata: string;
  audioStreamUrl?: string;
  externalLinks: WorkLink[];
  relatedWorks: string[];
  seoTitle: string;
  seoDescription: string;
  status: 'published' | 'draft';
  createdAt?: any;
  updatedAt?: any;
}

export const QUOTE_STATUSES = [
  'NEW',
  'REVIEWING',
  'CONTACTED',
  'QUOTED',
  'ACCEPTED',
  'DECLINED',
  'COMPLETED',
  'CANCELLED'
] as const;

export type QuoteStatus = typeof QUOTE_STATUSES[number];

export const BUDGET_RANGES = [
  'Under $5,000',
  '$5,000 - $15,000',
  '$15,000 - $50,000',
  '$50,000 - $100,000',
  '$100,000+'
];

export interface Service {
  id?: string;
  title: string;
  description: string;
  category: string;
  coverImageUrl: string;
  deliverables: string[];
  requirements: string[];
  faqs: { question: string; answer: string }[];
  seoTitle: string;
  seoDescription: string;
  status: 'active' | 'inactive';
  createdAt?: any;
  updatedAt?: any;
}

export interface QuoteRequest {
  id?: string;
  name: string;
  email: string;
  phone: string;
  organisation: string;
  service: string;
  projectDescription: string;
  preferredDate: string;
  budgetRange: string;
  location: string;
  fileUploadUrl?: string;
  additionalRequirements: string;
  status: QuoteStatus;
  createdAt?: any;
  updatedAt?: any;
}

export const PRODUCT_CATEGORIES = [
  'Choral Scores',
  'Sheet Music',
  'Books & Monographs',
  'Education Guides',
  'Audio Recordings',
  'Manuscripts',
  'Digital Resources',
];

export type FulfillmentType = 'digital' | 'physical';
export type PaymentStatus = 'UNPAID' | 'PAID' | 'FAILED' | 'REFUNDED';
export type SupportedCurrency = 'NGN' | 'USD' | 'GBP' | 'EUR';

export interface Product {
  id?: string;
  title: string;
  description: string;
  price: number;
  currency: SupportedCurrency | string;
  category: string;
  coverImageUrl: string;
  features: string[];
  fulfillmentType?: FulfillmentType;
  sku?: string;
  stock?: number;
  previewUrl?: string;
  downloadUrl?: string;
  selarPaymentUrl?: string;
  storagePath?: string;
  metadata?: Record<string, string>;
  status: 'active' | 'draft';
  createdAt?: any;
  updatedAt?: any;
}

export interface CartItem {
  product: Product;
  quantity: number;
}

export type OrderStatus = 'PENDING' | 'PAID' | 'COMPLETED' | 'CANCELLED';

export interface Order {
  id?: string;
  customerName: string;
  customerEmail: string;
  customerPhone?: string;
  shippingAddress?: string;
  items: CartItem[];
  totalAmount: number;
  currency: string;
  status: OrderStatus;
  paymentProvider?: 'paystack' | 'manual';
  paymentReference?: string;
  paymentStatus?: PaymentStatus;
  paymentChannel?: string;
  paidAt?: string;
  accessKey?: string;
  createdAt?: any;
  updatedAt?: any;
}
