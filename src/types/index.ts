export type Role = 'student' | 'staff' | 'admin';

export type FoodCategory =
  | 'Breakfast'
  | 'Snacks'
  | 'South Indian'
  | 'North Indian'
  | 'Fast Food'
  | 'Chinese'
  | 'Beverages'
  | 'Desserts';

export type OrderStatus =
  | 'Order Placed'
  | 'Confirmed'
  | 'Preparing'
  | 'Ready for Pickup'
  | 'Completed'
  | 'Rejected';

export type PaymentMethod = 'UPI (Demo)' | 'Cash at Counter (Demo)';

export interface UserNotificationPrefs {
  orderUpdates: boolean;
  promoAlerts: boolean;
  queueReminders: boolean;
}

export interface User {
  id: string;
  name: string;
  email: string;
  role: Role;
  studentId?: string;
  department?: string;
  phone?: string;
  avatarInitials: string;
  joinedAt: string;
  prefs: UserNotificationPrefs;
}

export interface MenuItem {
  id: string;
  name: string;
  description: string;
  category: FoodCategory;
  price: number;
  prepTime: number; // minutes
  isVeg: boolean;
  rating: number;
  reviewCount: number;
  available: boolean;
  image: string;
  featured?: boolean;
  popular?: boolean;
  calories?: number;
  stock: number;
  tags: string[];
  accentColor: string;
}

export interface CartItem {
  itemId: string;
  quantity: number;
  note?: string;
}

export interface OrderItem {
  itemId: string;
  name: string;
  price: number;
  quantity: number;
  prepTime: number;
  image: string;
  note?: string;
}

export interface Order {
  id: string;
  tokenNumber: string; // e.g., QB-101
  userId: string;
  studentName: string;
  studentId: string;
  items: OrderItem[];
  subtotal: number;
  discount: number;
  promoCode?: string;
  gst: number;
  total: number;
  status: OrderStatus;
  counterId: string;
  paymentMethod: PaymentMethod;
  createdAt: string; // ISO
  updatedAt: string; // ISO
  estimatedMinutes: number;
  notes?: string;
}

export interface PickupCounter {
  id: string;
  name: string;
  shortCode: string;
  specialty: string;
  status: 'Active' | 'Busy' | 'Paused';
  currentServingToken: string | null;
  color: string;
}

export interface NotificationItem {
  id: string;
  userId?: string; // undefined = global
  title: string;
  message: string;
  type: 'order' | 'promo' | 'queue' | 'system';
  read: boolean;
  createdAt: string;
}

export interface PromoCode {
  code: string;
  label: string;
  description: string;
  type: 'percent' | 'flat';
  value: number;
  minOrder: number;
}

export interface StaffMember {
  id: string;
  name: string;
  roleTitle: string;
  counterId: string;
  shift: string;
  status: 'On Duty' | 'Break' | 'Off Duty';
  ordersHandled: number;
}

export interface StudentSummary {
  id: string;
  name: string;
  studentId: string;
  department: string;
  totalOrders: number;
  totalSpent: number;
  lastActive: string;
}

export interface Testimonial {
  id: string;
  name: string;
  role: string;
  quote: string;
  rating: number;
  avatarInitials: string;
  accent: string;
}

export interface Review {
  id: string;
  itemId?: string; // undefined = general canteen review
  itemName?: string;
  authorName: string;
  rating: number; // 1–5
  comment: string;
  createdAt: string; // ISO
}

export type SuggestionCategory =
  | 'New Dish Request'
  | 'Service Speed'
  | 'Hygiene & Quality'
  | 'Pricing & Offers'
  | 'App Experience'
  | 'Other';

export interface Suggestion {
  id: string;
  authorName: string;
  category: SuggestionCategory;
  title: string;
  details: string;
  votes: number;
  votedByMe?: boolean;
  status: 'Submitted' | 'Under Review' | 'Planned';
  createdAt: string; // ISO
}
