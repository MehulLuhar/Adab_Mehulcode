
export enum UserRole {
  SUPER_ADMIN = 'Super Admin',
  ADMIN = 'Admin',
  MANAGER = 'Manager',
  SUPPORT = 'Support Executive',
  ANALYST = 'Analyst'
}

export interface User {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  avatar?: string;
}

export interface UserProfileData {
  firstName: string;
  lastName: string;
  avatar: string;
  email: string;
  phone: string;
  location: string;
  department: string;
  bio: string;
  role: string;
  gallery: string[];
  joinDate: string;
  twoFactorEnabled: boolean;
  preferences: {
    language: string;
    dateFormat: string;
    theme: 'Light' | 'Dark' | 'System';
  };
}

export interface ShopDocument {
  id: string;
  name: string;
  type: string;
  status: 'Verified' | 'Pending' | 'Rejected';
  url: string;
  expiryDate: string;
}

export interface DeliveryMetrics {
  avgTime: string;
  onTimeRate: number;
  failedRate: number;
}

export interface Shop {
  id: string;
  name: string;
  image?: string;
  owner: string;
  rating: number;
  status: 'Active' | 'Pending' | 'Suspended' | 'Compliance Hold';
  productsCount: number;
  revenue: number;
  joinedDate: string;
  healthScore?: number;
  documents?: ShopDocument[];
  deliveryMetrics?: DeliveryMetrics;
}

export interface DeliveryPerson {
  id: string;
  name: string;
  phone: string;
  status: 'Available' | 'On Delivery' | 'Offline';
  rating: number;
  joinedDate: string;
}

export interface Invoice {
  id: string;
  customerName: string;
  amount: number;
  date: string;
  status: 'Paid' | 'Unpaid' | 'Overdue';
}

export interface OrderItem {
  id: string;
  name: string;
  quantity: number;
  unitPrice: number;
  subtotal: number;
}

export interface TransactionOrder {
  id: string;
  ref: string;
  date: string;
  amount: number;
  itemsCount: number;
  items?: OrderItem[];
}

export interface FeedbackItem {
  id: string;
  customer: string;
  comment: string;
  stars: number;
  date: string;
}

export interface InventoryItem {
  id: string;
  name: string;
  category: 'Packed' | 'Unpacked';
  stock: number;
  price: number;
}

export interface Offer {
  id: string;
  name: string;
  discount: string;
  type: 'Percentage' | 'Fixed';
  startDate: string;
  endDate: string;
  usageCount: number;
}

export interface AuditLog {
  id: string;
  timestamp: string;
  user: string;
  action: string;
  module: string;
  status: 'Success' | 'Failed';
}

export interface Alert {
  id: string;
  type: 'critical' | 'warning' | 'info';
  title: string;
  message: string;
  timestamp: string;
}

export interface SavedView {
  id: string;
  name: string;
  filter: any;
}

export interface ActivityItem {
  id: string;
  user: string;
  action: string;
  timestamp: string;
  details: string;
  type?: string;
}

// --- Product Management Specific Types ---

export interface ProductDimension {
  unit: 'KG' | 'G' | 'LTR' | 'ML' | 'NUM' | 'PKT';
  value: number; // e.g., 250, 500, 1
  label: string; // e.g., "250 g", "1 kg"
  isEnabled: boolean;
  priceModifier?: number; // Override price for this specific size
}

export interface Category {
  id: string;
  name: string;
  image: string;
  description: string;
  itemCount: number;
}

export interface Subcategory {
  id: string;
  categoryId: string; // Parent ID
  name: string;
  description: string;
  itemCount: number;
}

export interface Product {
  id: string;
  sku: string;
  name: string;
  description: string;
  categoryId: string;
  subcategoryId: string;
  price: number; // Base Price
  image: string;
  type: 'Packed' | 'Unpacked';
  status: 'Active' | 'Draft' | 'Archived' | 'Out of Stock' | 'Inactive';
  stock: number;
  dimensions: ProductDimension[];
  lastUpdated: string;
  isDeleted?: boolean;
}

// --- Customer Management Specific Types ---

export interface CustomerReturn {
  id: string;
  orderRef: string;
  date: string;
  reason: string;
  status: 'Approved' | 'Pending' | 'Rejected';
  amount: number;
}

export interface RiskProfile {
  trustScore: number; // 0 to 100
  riskLevel: 'Low' | 'Medium' | 'High' | 'Critical';
  signals: {
    type: 'Positive' | 'Negative' | 'Neutral';
    message: string;
    detectedAt: string;
  }[];
  flaggedTransactions: number;
}

export interface CustomerFilter {
  status: string[];
  dateRange: { start: string; end: string };
  minOrders: number;
  minSpend: number;
}

export interface CustomerSegment {
  id: string;
  name: string;
  criteria: CustomerFilter;
  count: number;
}

export interface Customer {
  id: string;
  name: string;
  email: string;
  phone: string;
  avatar: string;
  status: 'Active' | 'Inactive' | 'Blocked';
  joinDate: string;
  location: string;
  isLive: boolean;
  totalOrders: number;
  totalSpent: number;
  description?: string;
  orders: TransactionOrder[];
  returns: CustomerReturn[];
  feedback: FeedbackItem[];
  riskProfile?: RiskProfile;
}
