import React, { createContext, useContext, useEffect, useMemo, useState } from 'react';
import {
  CartItem,
  MenuItem,
  NotificationItem,
  Order,
  OrderStatus,
  PaymentMethod,
  PickupCounter,
  Review,
  Role,
  StaffMember,
  StudentSummary,
  Suggestion,
  SuggestionCategory,
  User,
} from '../types';
import {
  DEMO_USERS,
  PROMO_CODES,
  SEED_COUNTERS,
  SEED_MENU,
  SEED_ORDERS,
  SEED_STAFF,
  SEED_STUDENTS,
} from '../data/seed';

const STORAGE_KEY = 'queuebit_state_v6';

interface PersistedState {
  user: User | null;
  menu: MenuItem[];
  orders: Order[];
  counters: PickupCounter[];
  cart: CartItem[];
  favourites: string[];
  notifications: NotificationItem[];
  staff: StaffMember[];
  students: StudentSummary[];
  reviews: Review[];
  suggestions: Suggestion[];
  rewardPoints: number;
  claimedChallenges: string[];
  redeemedRewards: { id: string; title: string; code: string; cost: number; redeemedAt: string }[];
  tokenSeq: number;
  promoCode: string;
}

const DEFAULT_NOTIFICATIONS: NotificationItem[] = [
  {
    id: 'n1',
    title: 'Token QB-103 is Preparing',
    message: 'Your Signature Cold Coffee & Samosa are being prepared at Brew & Chill 03.',
    type: 'order',
    read: false,
    createdAt: new Date(Date.now() - 3 * 60 * 1000).toISOString(),
  },
  {
    id: 'n2',
    title: 'Flash Offer: CAMPUS20',
    message: 'Enjoy 20% off on orders above ₹120 between 2 PM – 5 PM today.',
    type: 'promo',
    read: false,
    createdAt: new Date(Date.now() - 40 * 60 * 1000).toISOString(),
  },
  {
    id: 'n3',
    title: 'Express Counter Fast Lane',
    message: 'Counter C-01 has under 6 mins wait time right now.',
    type: 'queue',
    read: true,
    createdAt: new Date(Date.now() - 95 * 60 * 1000).toISOString(),
  },
];

function loadInitialState(): PersistedState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      return {
        user: parsed.user ?? null,
        menu: Array.isArray(parsed.menu) && parsed.menu.length ? parsed.menu : SEED_MENU,
        orders: Array.isArray(parsed.orders) && parsed.orders.length ? parsed.orders : SEED_ORDERS,
        counters:
          Array.isArray(parsed.counters) && parsed.counters.length ? parsed.counters : SEED_COUNTERS,
        cart: Array.isArray(parsed.cart) ? parsed.cart : [],
        favourites: Array.isArray(parsed.favourites) ? parsed.favourites : ['m1', 'm7', 'm15'],
        notifications: Array.isArray(parsed.notifications)
          ? parsed.notifications
          : DEFAULT_NOTIFICATIONS,
        staff: Array.isArray(parsed.staff) ? parsed.staff : SEED_STAFF,
        students: Array.isArray(parsed.students) ? parsed.students : SEED_STUDENTS,
        reviews: Array.isArray(parsed.reviews) ? parsed.reviews : [],
        suggestions: Array.isArray(parsed.suggestions) ? parsed.suggestions : [],
        rewardPoints: typeof parsed.rewardPoints === 'number' ? parsed.rewardPoints : 180,
        claimedChallenges: Array.isArray(parsed.claimedChallenges) ? parsed.claimedChallenges : [],
        redeemedRewards: Array.isArray(parsed.redeemedRewards) ? parsed.redeemedRewards : [],
        tokenSeq: typeof parsed.tokenSeq === 'number' ? parsed.tokenSeq : 114,
        promoCode: typeof parsed.promoCode === 'string' ? parsed.promoCode : '',
      };
    }
  } catch {
    // ignore storage errors
  }
  return {
    user: DEMO_USERS[0], // Pre-signed in as demo student so every dashboard feels alive immediately
    menu: SEED_MENU,
    orders: SEED_ORDERS,
    counters: SEED_COUNTERS,
    cart: [],
    favourites: ['m1', 'm7', 'm15'],
    notifications: DEFAULT_NOTIFICATIONS,
    staff: SEED_STAFF,
    students: SEED_STUDENTS,
    reviews: [],
    suggestions: [],
    rewardPoints: 180,
    claimedChallenges: [],
    redeemedRewards: [],
    tokenSeq: 114,
    promoCode: '',
  };
}

export interface ToastMessage {
  id: string;
  message: string;
  type: 'success' | 'info' | 'warning';
}

interface StoreContextValue {
  user: User | null;
  menu: MenuItem[];
  orders: Order[];
  counters: PickupCounter[];
  cart: CartItem[];
  favourites: string[];
  notifications: NotificationItem[];
  staff: StaffMember[];
  students: StudentSummary[];
  reviews: Review[];
  suggestions: Suggestion[];
  rewardPoints: number;
  claimedChallenges: string[];
  redeemedRewards: { id: string; title: string; code: string; cost: number; redeemedAt: string }[];
  promoCode: string;
  cartDrawerOpen: boolean;
  setCartDrawerOpen: (open: boolean) => void;
  toasts: ToastMessage[];
  dismissToast: (id: string) => void;
  showToast: (message: string, type?: ToastMessage['type']) => void;

  // Auth
  loginDemo: (email: string, role?: Role) => { ok: boolean; user?: User; error?: string };
  registerDemo: (data: {
    name: string;
    email: string;
    studentId: string;
    department: string;
    phone?: string;
  }) => { ok: boolean; user: User };
  logout: () => void;
  updateProfile: (patch: Partial<User>) => void;

  // Menu & Favs
  toggleFavourite: (itemId: string) => void;
  toggleItemAvailability: (itemId: string) => void;
  updateItemStock: (itemId: string, stock: number) => void;
  addMenuItem: (item: Omit<MenuItem, 'id' | 'rating' | 'reviewCount'>) => void;
  deleteMenuItem: (itemId: string) => void;

  // Cart
  addToCart: (itemId: string, quantity?: number, note?: string) => void;
  updateCartQuantity: (itemId: string, quantity: number) => void;
  removeFromCart: (itemId: string) => void;
  clearCart: () => void;
  applyPromoCode: (code: string) => { ok: boolean; message: string };
  removePromoCode: () => void;
  cartSummary: {
    count: number;
    subtotal: number;
    discount: number;
    gst: number;
    total: number;
    appliedPromo: (typeof PROMO_CODES)[number] | null;
    estPrepTime: number;
  };

  // Orders & Queue
  placeOrder: (params: {
    studentName: string;
    studentId: string;
    counterId: string;
    paymentMethod: PaymentMethod;
    notes?: string;
  }) => Order;
  reorder: (orderId: string) => void;
  updateOrderStatus: (orderId: string, status: OrderStatus) => void;
  advanceOrderStatus: (orderId: string) => void;
  setCounterStatus: (counterId: string, status: PickupCounter['status']) => void;
  advanceCounterServing: (counterId: string) => void;
  getQueueMetrics: (orderId?: string) => {
    totalPending: number;
    currentServingToken: string;
    peopleAhead: number;
    estimatedWaitMinutes: number;
    avgCampusWait: number;
  };

  // Notifications
  markAllNotificationsRead: () => void;
  markNotificationRead: (id: string) => void;

  // Staff Admin
  addStaffMember: (member: Omit<StaffMember, 'id' | 'ordersHandled'>) => void;
  removeStaffMember: (id: string) => void;
  toggleStaffStatus: (id: string) => void;

  // Real Reviews & Suggestions
  addReview: (params: { itemId?: string; authorName: string; rating: number; comment: string }) => void;
  addSuggestion: (params: {
    authorName: string;
    category: SuggestionCategory;
    title: string;
    details: string;
  }) => void;
  toggleSuggestionVote: (id: string) => void;

  // Campus Food Rewards
  claimChallenge: (challengeId: string, points: number, title: string) => void;
  redeemReward: (rewardId: string, title: string, cost: number) => { ok: boolean; code?: string };
}

const StoreContext = createContext<StoreContextValue | null>(null);

const STATUS_FLOW: OrderStatus[] = [
  'Order Placed',
  'Confirmed',
  'Preparing',
  'Ready for Pickup',
  'Completed',
];

const AVATAR_GRADIENTS = [
  'from-[#FF7138] to-[#FF9D5C]',
  'from-[#9166FF] to-[#35D8FF]',
  'from-[#22C55E] to-[#35D8FF]',
  'from-[#FF4D6D] to-[#FF7138]',
  'from-[#3B82F6] to-[#9166FF]',
];

export function getInitials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return 'ST';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
}

export function getAvatarGradient(seed: string): string {
  let hash = 0;
  for (let i = 0; i < seed.length; i++) {
    hash = (hash * 31 + seed.charCodeAt(i)) >>> 0;
  }
  return AVATAR_GRADIENTS[hash % AVATAR_GRADIENTS.length];
}

export const StoreProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [state, setState] = useState<PersistedState>(loadInitialState);
  const [cartDrawerOpen, setCartDrawerOpen] = useState(false);
  const [toasts, setToasts] = useState<ToastMessage[]>([]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // ignore storage quota errors
    }
  }, [state]);

  const showToast = (message: string, type: ToastMessage['type'] = 'success') => {
    const id = `t-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
    setToasts((prev) => [...prev.slice(-3), { id, message, type }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 3400);
  };

  const dismissToast = (id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  };

  const pushNotification = (
    title: string,
    message: string,
    type: NotificationItem['type'] = 'order'
  ) => {
    const notif: NotificationItem = {
      id: `n-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`,
      title,
      message,
      type,
      read: false,
      createdAt: new Date().toISOString(),
    };
    setState((prev) => ({ ...prev, notifications: [notif, ...prev.notifications].slice(0, 25) }));
  };

  const loginDemo = (email: string, role?: Role) => {
    const normalized = email.trim().toLowerCase();
    let matched = DEMO_USERS.find((u) => u.email.toLowerCase() === normalized);
    if (!matched && role) {
      matched = DEMO_USERS.find((u) => u.role === role);
    }
    if (!matched) {
      const derivedName =
        normalized
          .split('@')[0]
          .replace(/[._-]/g, ' ')
          .replace(/\b\w/g, (c) => c.toUpperCase()) || 'Campus Student';
      matched = {
        id: `u-${Date.now()}`,
        name: derivedName,
        email: normalized,
        role: role || 'student',
        studentId: `QB2025-${Math.floor(100 + Math.random() * 899)}`,
        department: 'Computer Science',
        phone: '+91 98765 00000',
        avatarInitials: getInitials(derivedName),
        joinedAt: new Date().toISOString().slice(0, 10),
        prefs: { orderUpdates: true, promoAlerts: true, queueReminders: true },
      };
    }
    setState((prev) => ({ ...prev, user: matched! }));
    showToast(`Welcome back, ${matched.name}!`, 'success');
    return { ok: true, user: matched };
  };

  const registerDemo = (data: {
    name: string;
    email: string;
    studentId: string;
    department: string;
    phone?: string;
  }) => {
    const parts = data.name.trim().split(/\s+/);
    const initials = (parts[0]?.[0] || 'S') + (parts[1]?.[0] || parts[0]?.[1] || 'T');
    const newUser: User = {
      id: `u-${Date.now()}`,
      name: data.name.trim(),
      email: data.email.trim().toLowerCase(),
      role: 'student',
      studentId: data.studentId.trim() || `QB2025-${Math.floor(100 + Math.random() * 899)}`,
      department: data.department.trim() || 'Engineering',
      phone: data.phone || '',
      avatarInitials: initials.toUpperCase(),
      joinedAt: new Date().toISOString().slice(0, 10),
      prefs: { orderUpdates: true, promoAlerts: true, queueReminders: true },
    };
    setState((prev) => ({
      ...prev,
      user: newUser,
      students: [
        {
          id: newUser.id,
          name: newUser.name,
          studentId: newUser.studentId || 'NEW',
          department: newUser.department || 'General',
          totalOrders: 0,
          totalSpent: 0,
          lastActive: 'Just now',
        },
        ...prev.students,
      ],
    }));
    showToast(`Demo account created for ${newUser.name}!`, 'success');
    return { ok: true, user: newUser };
  };

  const logout = () => {
    setState((prev) => ({ ...prev, user: null }));
    showToast('Signed out successfully.', 'info');
  };

  const updateProfile = (patch: Partial<User>) => {
    setState((prev) => {
      if (!prev.user) return prev;
      const nextName = patch.name ?? prev.user.name;
      const updated = {
        ...prev.user,
        ...patch,
        avatarInitials: getInitials(nextName),
      };
      return { ...prev, user: updated };
    });
    showToast('Profile updated.', 'success');
  };

  const toggleFavourite = (itemId: string) => {
    setState((prev) => {
      const exists = prev.favourites.includes(itemId);
      const next = exists
        ? prev.favourites.filter((id) => id !== itemId)
        : [...prev.favourites, itemId];
      showToast(exists ? 'Removed from favourites' : 'Added to favourites', 'info');
      return { ...prev, favourites: next };
    });
  };

  const toggleItemAvailability = (itemId: string) => {
    setState((prev) => ({
      ...prev,
      menu: prev.menu.map((item) =>
        item.id === itemId
          ? { ...item, available: !item.available, stock: !item.available ? Math.max(item.stock, 20) : item.stock }
          : item
      ),
    }));
    showToast('Menu availability updated.', 'info');
  };

  const updateItemStock = (itemId: string, stock: number) => {
    const safeStock = Math.max(0, Math.round(stock));
    setState((prev) => ({
      ...prev,
      menu: prev.menu.map((item) =>
        item.id === itemId ? { ...item, stock: safeStock, available: safeStock > 0 } : item
      ),
    }));
  };

  const addMenuItem = (item: Omit<MenuItem, 'id' | 'rating' | 'reviewCount'>) => {
    const newItem: MenuItem = {
      ...item,
      id: `m-${Date.now()}`,
      rating: 0,
      reviewCount: 0,
    };
    setState((prev) => ({ ...prev, menu: [newItem, ...prev.menu] }));
    showToast(`${newItem.name} added to menu!`, 'success');
  };

  const deleteMenuItem = (itemId: string) => {
    setState((prev) => ({
      ...prev,
      menu: prev.menu.filter((m) => m.id !== itemId),
      cart: prev.cart.filter((c) => c.itemId !== itemId),
    }));
    showToast('Dish removed from menu.', 'info');
  };

  const addToCart = (itemId: string, quantity = 1, note?: string) => {
    const dish = state.menu.find((m) => m.id === itemId);
    if (!dish) return;
    if (!dish.available) {
      showToast(`${dish.name} is currently sold out.`, 'warning');
      return;
    }
    setState((prev) => {
      const existing = prev.cart.find((c) => c.itemId === itemId);
      const nextCart = existing
        ? prev.cart.map((c) =>
            c.itemId === itemId
              ? { ...c, quantity: c.quantity + quantity, note: note ?? c.note }
              : c
          )
        : [...prev.cart, { itemId, quantity, note }];
      return { ...prev, cart: nextCart };
    });
    showToast(`${dish.name} added to cart`, 'success');
  };

  const updateCartQuantity = (itemId: string, quantity: number) => {
    if (quantity <= 0) {
      removeFromCart(itemId);
      return;
    }
    setState((prev) => ({
      ...prev,
      cart: prev.cart.map((c) => (c.itemId === itemId ? { ...c, quantity } : c)),
    }));
  };

  const removeFromCart = (itemId: string) => {
    setState((prev) => ({
      ...prev,
      cart: prev.cart.filter((c) => c.itemId !== itemId),
    }));
  };

  const clearCart = () => {
    setState((prev) => ({ ...prev, cart: [], promoCode: '' }));
  };

  const cartSummary = useMemo(() => {
    let subtotal = 0;
    let count = 0;
    let estPrepTime = 0;
    for (const c of state.cart) {
      const item = state.menu.find((m) => m.id === c.itemId);
      if (!item) continue;
      subtotal += item.price * c.quantity;
      count += c.quantity;
      estPrepTime = Math.max(estPrepTime, item.prepTime + Math.floor((c.quantity - 1) * 1.5));
    }
    const appliedPromo =
      PROMO_CODES.find(
        (p) => p.code.toUpperCase() === state.promoCode.toUpperCase() && subtotal >= p.minOrder
      ) || null;
    let discount = 0;
    if (appliedPromo) {
      discount =
        appliedPromo.type === 'percent'
          ? Math.round(((subtotal * appliedPromo.value) / 100) * 100) / 100
          : Math.min(appliedPromo.value, subtotal);
    }
    const taxable = Math.max(0, subtotal - discount);
    const gst = Math.round(taxable * 0.05 * 100) / 100;
    const total = Math.round((taxable + gst) * 100) / 100;
    return { count, subtotal, discount, gst, total, appliedPromo, estPrepTime };
  }, [state.cart, state.menu, state.promoCode]);

  const applyPromoCode = (code: string) => {
    const clean = code.trim().toUpperCase();
    const promo = PROMO_CODES.find((p) => p.code === clean);
    if (!promo) return { ok: false, message: 'Invalid promo code. Try CAMPUS20, FIRST50, or QUEUEBIT10.' };
    if (cartSummary.subtotal < promo.minOrder) {
      return { ok: false, message: `Add ₹${promo.minOrder - cartSummary.subtotal} more to unlock ${promo.code}.` };
    }
    setState((prev) => ({ ...prev, promoCode: promo.code }));
    showToast(`Promo ${promo.code} applied!`, 'success');
    return { ok: true, message: `${promo.label} applied!` };
  };

  const removePromoCode = () => {
    setState((prev) => ({ ...prev, promoCode: '' }));
  };

  const placeOrder = ({
    studentName,
    studentId,
    counterId,
    paymentMethod,
    notes,
  }: {
    studentName: string;
    studentId: string;
    counterId: string;
    paymentMethod: PaymentMethod;
    notes?: string;
  }) => {
    const orderItems = state.cart
      .map((c) => {
        const m = state.menu.find((x) => x.id === c.itemId);
        if (!m) return null;
        return {
          itemId: m.id,
          name: m.name,
          price: m.price,
          quantity: c.quantity,
          prepTime: m.prepTime,
          image: m.image,
          note: c.note,
        };
      })
      .filter(Boolean) as Order['items'];

    const tokenNumber = `QB-${state.tokenSeq}`;
    const counterPending = state.orders.filter(
      (o) => o.counterId === counterId && o.status !== 'Completed' && o.status !== 'Rejected'
    ).length;
    const estimatedMinutes = Math.max(4, cartSummary.estPrepTime + counterPending * 2);

    const newOrder: Order = {
      id: `ord-${Date.now()}`,
      tokenNumber,
      userId: state.user?.id || 'guest',
      studentName: studentName.trim(),
      studentId: studentId.trim(),
      items: orderItems,
      subtotal: cartSummary.subtotal,
      discount: cartSummary.discount,
      promoCode: cartSummary.appliedPromo?.code,
      gst: cartSummary.gst,
      total: cartSummary.total,
      status: 'Order Placed',
      counterId,
      paymentMethod,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      estimatedMinutes,
      notes,
    };

    setState((prev) => ({
      ...prev,
      orders: [newOrder, ...prev.orders],
      cart: [],
      promoCode: '',
      tokenSeq: prev.tokenSeq + 1,
    }));

    const counterName = state.counters.find((c) => c.id === counterId)?.name || 'Pickup Counter';
    pushNotification(
      `Order Confirmed • ${tokenNumber}`,
      `Sent to ${counterName}. Estimated wait: ~${estimatedMinutes} mins.`,
      'order'
    );
    showToast(`Digital token ${tokenNumber} generated!`, 'success');
    return newOrder;
  };

  const reorder = (orderId: string) => {
    const order = state.orders.find((o) => o.id === orderId);
    if (!order) return;
    setState((prev) => {
      const nextCart = [...prev.cart];
      for (const item of order.items) {
        const exists = nextCart.find((c) => c.itemId === item.itemId);
        if (exists) exists.quantity += item.quantity;
        else nextCart.push({ itemId: item.itemId, quantity: item.quantity });
      }
      return { ...prev, cart: nextCart };
    });
    setCartDrawerOpen(true);
    showToast(`Reordered items from ${order.tokenNumber}!`, 'success');
  };

  const updateOrderStatus = (orderId: string, status: OrderStatus) => {
    let targetOrder: Order | undefined;
    setState((prev) => {
      const nextOrders = prev.orders.map((o) => {
        if (o.id !== orderId) return o;
        targetOrder = {
          ...o,
          status,
          updatedAt: new Date().toISOString(),
          estimatedMinutes:
            status === 'Ready for Pickup' || status === 'Completed' || status === 'Rejected'
              ? 0
              : Math.max(2, o.estimatedMinutes - 2),
        };
        return targetOrder;
      });
      const nextCounters = prev.counters.map((c) => {
        if (targetOrder && c.id === targetOrder.counterId && status === 'Ready for Pickup') {
          return { ...c, currentServingToken: targetOrder.tokenNumber };
        }
        return c;
      });
      return {
        ...prev,
        orders: nextOrders,
        counters: nextCounters,
        rewardPoints:
          status === 'Completed' && targetOrder
            ? prev.rewardPoints + Math.max(10, Math.round(targetOrder.total / 5))
            : prev.rewardPoints,
      };
    });
    if (targetOrder) {
      const earnedPts = Math.max(10, Math.round(targetOrder.total / 5));
      pushNotification(
        `${targetOrder.tokenNumber} → ${status}`,
        status === 'Ready for Pickup'
          ? `Head to your pickup counter now — your food is ready!`
          : status === 'Completed'
          ? `Order collected! You earned +${earnedPts} Campus Reward pts.`
          : `Order status updated to ${status}.`,
        'order'
      );
      showToast(
        status === 'Completed'
          ? `${targetOrder.tokenNumber} completed • +${earnedPts} reward pts!`
          : `${targetOrder.tokenNumber} marked as ${status}`,
        status === 'Completed' ? 'success' : 'info'
      );
    }
  };

  const advanceOrderStatus = (orderId: string) => {
    const order = state.orders.find((o) => o.id === orderId);
    if (!order) return;
    const idx = STATUS_FLOW.indexOf(order.status);
    if (idx === -1 || idx >= STATUS_FLOW.length - 1) return;
    updateOrderStatus(orderId, STATUS_FLOW[idx + 1]);
  };

  const setCounterStatus = (counterId: string, status: PickupCounter['status']) => {
    setState((prev) => ({
      ...prev,
      counters: prev.counters.map((c) => (c.id === counterId ? { ...c, status } : c)),
    }));
  };

  const advanceCounterServing = (counterId: string) => {
    const pendingForCounter = state.orders
      .filter((o) => o.counterId === counterId && o.status !== 'Completed' && o.status !== 'Rejected')
      .sort((a, b) => new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime());
    if (!pendingForCounter.length) {
      showToast('No pending orders at this counter.', 'info');
      return;
    }
    const next = pendingForCounter[0];
    setState((prev) => ({
      ...prev,
      counters: prev.counters.map((c) =>
        c.id === counterId ? { ...c, currentServingToken: next.tokenNumber } : c
      ),
    }));
    showToast(`Now serving ${next.tokenNumber}`, 'success');
  };

  const getQueueMetrics = (orderId?: string) => {
    const active = state.orders
      .filter((o) => o.status !== 'Completed' && o.status !== 'Rejected')
      .sort((a, b) => new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime());
    const serving =
      active.find((o) => o.status === 'Ready for Pickup') ||
      active.find((o) => o.status === 'Preparing') ||
      active[0];
    const target = orderId ? active.find((o) => o.id === orderId) : undefined;
    const peopleAhead = target
      ? Math.max(
          0,
          active.filter(
            (o) =>
              o.counterId === target.counterId &&
              new Date(o.createdAt).getTime() < new Date(target.createdAt).getTime()
          ).length
        )
      : Math.max(0, active.length - 1);
    const activeCounters = Math.max(1, state.counters.filter((c) => c.status !== 'Paused').length);
    const avgCampusWait = Math.max(3, Math.round((active.length * 4.5) / activeCounters));
    const estimatedWaitMinutes = target
      ? target.status === 'Ready for Pickup'
        ? 0
        : Math.max(2, target.estimatedMinutes)
      : avgCampusWait;

    return {
      totalPending: active.length,
      currentServingToken: serving?.tokenNumber || 'QB-101',
      peopleAhead,
      estimatedWaitMinutes,
      avgCampusWait,
    };
  };

  const markAllNotificationsRead = () => {
    setState((prev) => ({
      ...prev,
      notifications: prev.notifications.map((n) => ({ ...n, read: true })),
    }));
  };

  const markNotificationRead = (id: string) => {
    setState((prev) => ({
      ...prev,
      notifications: prev.notifications.map((n) => (n.id === id ? { ...n, read: true } : n)),
    }));
  };

  const addStaffMember = (member: Omit<StaffMember, 'id' | 'ordersHandled'>) => {
    setState((prev) => ({
      ...prev,
      staff: [{ ...member, id: `st-${Date.now()}`, ordersHandled: 0 }, ...prev.staff],
    }));
    showToast(`${member.name} added to staff roster.`, 'success');
  };

  const removeStaffMember = (id: string) => {
    setState((prev) => ({ ...prev, staff: prev.staff.filter((s) => s.id !== id) }));
    showToast('Staff member removed.', 'info');
  };

  const toggleStaffStatus = (id: string) => {
    const cycle: StaffMember['status'][] = ['On Duty', 'Break', 'Off Duty'];
    setState((prev) => ({
      ...prev,
      staff: prev.staff.map((s) => {
        if (s.id !== id) return s;
        const next = cycle[(cycle.indexOf(s.status) + 1) % cycle.length];
        return { ...s, status: next };
      }),
    }));
  };

  const addReview = ({
    itemId,
    authorName,
    rating,
    comment,
  }: {
    itemId?: string;
    authorName: string;
    rating: number;
    comment: string;
  }) => {
    const safeRating = Math.min(5, Math.max(1, Math.round(rating)));
    const dish = itemId ? state.menu.find((m) => m.id === itemId) : undefined;
    const review: Review = {
      id: `rev-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      itemId: dish?.id,
      itemName: dish?.name,
      authorName: authorName.trim() || 'Campus Student',
      rating: safeRating,
      comment: comment.trim(),
      createdAt: new Date().toISOString(),
    };
    setState((prev) => {
      const nextReviews = [review, ...prev.reviews];
      const nextMenu = prev.menu.map((m) => {
        if (m.id !== dish?.id) return m;
        const itemReviews = nextReviews.filter((r) => r.itemId === m.id);
        const avg =
          itemReviews.reduce((acc, r) => acc + r.rating, 0) / Math.max(1, itemReviews.length);
        return {
          ...m,
          rating: Math.round(avg * 10) / 10,
          reviewCount: itemReviews.length,
        };
      });
      return { ...prev, reviews: nextReviews, menu: nextMenu };
    });
    showToast('Thank you! Your review has been published.', 'success');
  };

  const addSuggestion = ({
    authorName,
    category,
    title,
    details,
  }: {
    authorName: string;
    category: SuggestionCategory;
    title: string;
    details: string;
  }) => {
    const suggestion: Suggestion = {
      id: `sug-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      authorName: authorName.trim() || 'Anonymous Student',
      category,
      title: title.trim(),
      details: details.trim(),
      votes: 1,
      votedByMe: true,
      status: 'Submitted',
      createdAt: new Date().toISOString(),
    };
    setState((prev) => ({ ...prev, suggestions: [suggestion, ...prev.suggestions] }));
    showToast('Suggestion submitted! Students can now upvote it.', 'success');
  };

  const toggleSuggestionVote = (id: string) => {
    setState((prev) => ({
      ...prev,
      suggestions: prev.suggestions.map((s) => {
        if (s.id !== id) return s;
        const voted = !s.votedByMe;
        return { ...s, votedByMe: voted, votes: Math.max(0, s.votes + (voted ? 1 : -1)) };
      }),
    }));
  };

  const claimChallenge = (challengeId: string, points: number, title: string) => {
    setState((prev) => {
      if (prev.claimedChallenges.includes(challengeId)) return prev;
      return {
        ...prev,
        rewardPoints: prev.rewardPoints + points,
        claimedChallenges: [...prev.claimedChallenges, challengeId],
      };
    });
    pushNotification('Challenge Completed!', `Claimed +${points} pts for "${title}".`, 'promo');
    showToast(`+${points} pts claimed!`, 'success');
  };

  const redeemReward = (rewardId: string, title: string, cost: number) => {
    if (state.rewardPoints < cost) {
      showToast(`Need ${cost - state.rewardPoints} more pts to redeem this.`, 'warning');
      return { ok: false };
    }
    const code = `QB-${rewardId.toUpperCase()}-${Math.floor(100 + Math.random() * 899)}`;
    setState((prev) => ({
      ...prev,
      rewardPoints: prev.rewardPoints - cost,
      redeemedRewards: [
        { id: `rw-${Date.now()}`, title, code, cost, redeemedAt: new Date().toISOString() },
        ...prev.redeemedRewards,
      ],
    }));
    pushNotification('Reward Redeemed!', `Voucher ${code} unlocked for ${title}.`, 'promo');
    showToast(`Redeemed ${title}! Code: ${code}`, 'success');
    return { ok: true, code };
  };

  return (
    <StoreContext.Provider
      value={{
        user: state.user,
        menu: state.menu,
        orders: state.orders,
        counters: state.counters,
        cart: state.cart,
        favourites: state.favourites,
        notifications: state.notifications,
        staff: state.staff,
        students: state.students,
        reviews: state.reviews,
        suggestions: state.suggestions,
        rewardPoints: state.rewardPoints,
        claimedChallenges: state.claimedChallenges,
        redeemedRewards: state.redeemedRewards,
        promoCode: state.promoCode,
        cartDrawerOpen,
        setCartDrawerOpen,
        toasts,
        dismissToast,
        showToast,
        loginDemo,
        registerDemo,
        logout,
        updateProfile,
        toggleFavourite,
        toggleItemAvailability,
        updateItemStock,
        addMenuItem,
        deleteMenuItem,
        addToCart,
        updateCartQuantity,
        removeFromCart,
        clearCart,
        applyPromoCode,
        removePromoCode,
        cartSummary,
        placeOrder,
        reorder,
        updateOrderStatus,
        advanceOrderStatus,
        setCounterStatus,
        advanceCounterServing,
        getQueueMetrics,
        markAllNotificationsRead,
        markNotificationRead,
        addStaffMember,
        removeStaffMember,
        toggleStaffStatus,
        addReview,
        addSuggestion,
        toggleSuggestionVote,
        claimChallenge,
        redeemReward,
      }}
    >
      {children}
    </StoreContext.Provider>
  );
};

export const useStore = () => {
  const ctx = useContext(StoreContext);
  if (!ctx) throw new Error('useStore must be used within StoreProvider');
  return ctx;
};
