
import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { Language, UserProfile, MandiItem, WalletTransaction, WeatherData } from './types';
import { api } from './backend';

export interface AppUserProfile extends UserProfile {
  avatar?: string;
  village?: string;
}

export interface Provider {
  id: string;
  name: string;
  category: string;
  rating: number;
  ratingCount: number;
  experience: number;
  jobsCompleted: number;
  bio?: string;
  distance: string;
  price: string;
  priceValue: number;
  phone: string;
  vehicleType?: 'tractor' | 'pickup' | 'truck' | 'auto' | 'bike' | 'car' | 'tempo' | 'shared';
  workerType?: 'farm' | 'electrician' | 'plumber' | 'carpenter' | 'mason' | 'mechanic' | 'cleaner' | 'general';
  medicalType?: 'hospital' | 'clinic' | 'pharmacy' | 'doctor' | 'health_worker';
  isAvailable: boolean;
  verified: boolean;
  coordinates: { lat: number; lng: number };
  capacity?: string;
  isRealHub?: boolean;
  uri?: string;
  address?: string;
}

export interface ServiceBooking {
  id: string;
  customerId: string;
  customerName?: string;
  customerPhone?: string;
  providerId: string;
  providerName: string;
  providerPhone?: string;
  category: string;
  date: string;
  status: 'Pending' | 'Accepted' | 'In Progress' | 'Completed' | 'Cancelled';
  amount: number;
  pickup?: string;
  drop?: string;
  paymentMethod?: 'wallet' | 'cash';
  providerLocation?: { lat: number; lng: number };
  destinationLocation?: { lat: number; lng: number };
}

export interface PopupMessage {
  type: 'success' | 'error' | 'info';
  title: string;
  message: string;
}

export interface MandiListing {
  id: string;
  sellerId: string;
  sellerName: string;
  cropName: string;
  category: 'Grains' | 'Fruits' | 'Vegetables' | 'Other';
  price: number;
  quantity: string;
  image: string;
  location: string;
  status: 'active' | 'sold';
  type: 'fixed' | 'auction';
  endTime?: string;
  bidsCount?: number;
  bidHistory?: { id: string; bidderName: string; amount: number; timestamp: string; isUser: boolean }[];
}

export interface MandiHistoryEntry {
  id: string;
  type: 'buy' | 'sell';
  cropName: string;
  price: number;
  quantity: string;
  status: string;
  timestamp: string;
}

export interface ChatMessage {
  id: string;
  senderId: string;
  senderName: string;
  text: string;
  timestamp: string;
  role: 'user' | 'ai';
}

export interface ChatThread {
  id: string;
  title: string;
  type: 'ai' | 'community' | 'direct';
  lastMessage?: string;
  unreadCount: number;
  avatar?: string;
  messages: ChatMessage[];
}

export interface EmergencyRequest {
  id: string;
  type: 'ambulance' | 'police' | 'fire';
  status: 'Pending' | 'Dispatched' | 'Arriving' | 'Resolved';
  lat: number;
  lng: number;
  timestamp: string;
  responderName?: string;
}

export interface Notification {
  id: string;
  type: 'mandi' | 'service' | 'reward' | 'emergency' | 'info';
  title: string;
  message: string;
  timestamp: string;
  isRead: boolean;
  actionPath?: string;
}

interface AppState {
  language: Language;
  setLanguage: (lang: Language) => void;
  user: AppUserProfile | null;
  currentMode: 'consumer' | 'provider';
  setMode: (mode: 'consumer' | 'provider') => void;
  isLoading: boolean;
  hasHydrated: boolean;
  apiStatus: 'online' | 'offline';
  checkApiStatus: () => Promise<void>;
  setUser: (user: AppUserProfile | null) => void;
  setKycStatus: (status: UserProfile['kycStatus']) => void;
  setHasHydrated: (status: boolean) => void;
  login: (phone: string) => Promise<boolean>;
  logout: () => void;
  updateProfile: (updates: Partial<AppUserProfile>) => Promise<void>;
  updateUserProfile: (updates: Partial<AppUserProfile>) => Promise<void>;
  walletBalance: number;
  transactions: WalletTransaction[];
  addTransaction: (tx: Omit<WalletTransaction, 'id' | 'date'>) => Promise<void>;
  mandiItems: MandiItem[];
  mandiListings: MandiListing[];
  fetchMandiListings: () => Promise<void>;
  addMandiListing: (listing: MandiListing) => Promise<void>;
  mandiHistory: MandiHistoryEntry[];
  addMandiHistoryEntry: (entry: Omit<MandiHistoryEntry, 'id' | 'timestamp'>) => void;
  placeBid: (listingId: string, amount: number, bidderName: string, isUser: boolean) => void;
  serviceBookings: ServiceBooking[];
  fetchBookings: () => Promise<void>;
  addServiceBooking: (booking: any) => Promise<void>;
  cancelBooking: (id: string) => void;
  updateBookingStatus: (id: string, status: ServiceBooking['status']) => void;
  updateBookingLocation: (id: string, location: { lat: number, lng: number }) => void;
  notifications: Notification[];
  addNotification: (n: Omit<Notification, 'id' | 'timestamp' | 'isRead'>) => void;
  markNotificationAsRead: (id: string) => void;
  clearAllNotifications: () => void;
  popup: PopupMessage | null;
  showPopup: (popup: PopupMessage | null) => void;
  isOffline: boolean;
  setOffline: (status: boolean) => void;
  currentVillage: string;
  providers: Provider[];
  weather: WeatherData | null;
  setWeather: (weather: WeatherData) => void;
  activeEmergency: EmergencyRequest | null;
  triggerEmergency: (type: EmergencyRequest['type'], lat: number, lng: number) => void;
  cancelEmergency: () => void;
  updateEmergencyStatus: (status: EmergencyRequest['status']) => void;
  threads: ChatThread[];
  addMessage: (threadId: string, message: Omit<ChatMessage, 'id' | 'timestamp'>) => void;
  createDirectThread: (providerId: string, providerName: string) => void;
}

export const useStore = create<AppState>()(
  persist(
    (set, get) => ({
      language: 'en',
      setLanguage: (language) => set({ language }),
      user: null,
      currentMode: 'consumer',
      setMode: (currentMode) => {
        set({ currentMode });
        get().fetchBookings();
      },
      isLoading: false,
      hasHydrated: false,
      apiStatus: 'offline',
      setHasHydrated: (hasHydrated) => set({ hasHydrated }),
      currentVillage: 'Khedi Kalan',

      checkApiStatus: async () => {
        const isOnline = await api.ping();
        set({ apiStatus: isOnline ? 'online' : 'offline' });
      },

      setUser: (user) => set({ user }),
      setKycStatus: (kycStatus) => set((state) => ({ user: state.user ? { ...state.user, kycStatus } : null })),

      login: async (phone: string) => {
        set({ isLoading: true });
        try {
          const userData = await api.login(phone);
          if (userData) {
            set({ user: userData, walletBalance: userData.balance });
            await get().checkApiStatus();
            await get().fetchMandiListings();
            await get().fetchBookings();
            return true;
          }
          return false;
        } finally {
          set({ isLoading: false });
        }
      },

      logout: () => set({ user: null, walletBalance: 250, transactions: [], serviceBookings: [], notifications: [], mandiListings: [], currentMode: 'consumer' }),

      updateProfile: async (updates) => {
        const { user } = get();
        if (!user) return;
        set({ isLoading: true });
        try {
          const updatedUser = await api.updateProfile(user.phone, updates);
          set({ user: updatedUser });
        } finally {
          set({ isLoading: false });
        }
      },

      updateUserProfile: async (updates) => get().updateProfile(updates),
      
      walletBalance: 250,
      transactions: [],
      addTransaction: async (tx) => {
        const { user } = get();
        if (!user) return;
        set({ isLoading: true });
        try {
          const newBalance = await api.processTransaction(user.phone, tx.amount, tx.type, tx.description);
          const newTx = { ...tx, id: Math.random().toString(36).substr(2, 9), date: new Date().toISOString() };
          set((state) => ({ 
            transactions: [newTx as WalletTransaction, ...state.transactions],
            walletBalance: newBalance 
          }));
        } finally {
          set({ isLoading: false });
        }
      },
      
      mandiItems: [
        { id: '1', name: 'Wheat (कनक)', price: 2125, unit: 'Quintal', trend: 'up', lastUpdated: new Date().toISOString() },
        { id: '2', name: 'Mustard (सरसों)', price: 5450, unit: 'Quintal', trend: 'down', lastUpdated: new Date().toISOString() },
      ],
      mandiListings: [],
      fetchMandiListings: async () => {
        set({ isLoading: true });
        try {
          const listings = await api.fetchMandi();
          set({ mandiListings: listings });
        } finally {
          set({ isLoading: false });
        }
      },
      addMandiListing: async (listing) => {
        set({ isLoading: true });
        try {
          const saved = await api.createListing(listing);
          set((state) => ({ mandiListings: [saved, ...state.mandiListings] }));
        } finally {
          set({ isLoading: false });
        }
      },
      mandiHistory: [],
      addMandiHistoryEntry: (entry) => set((state) => ({
        mandiHistory: [{ ...entry, id: Math.random().toString(36).substr(2, 9), timestamp: new Date().toISOString() } as MandiHistoryEntry, ...state.mandiHistory]
      })),
      placeBid: (listingId, amount, bidderName, isUser) => set((state) => ({
        mandiListings: state.mandiListings.map(l => l.id === listingId ? {
          ...l,
          price: amount,
          bidsCount: (l.bidsCount || 0) + 1,
          bidHistory: [{ id: Math.random().toString(), bidderName, amount, timestamp: new Date().toISOString(), isUser }, ...(l.bidHistory || [])]
        } : l)
      })),

      serviceBookings: [],
      fetchBookings: async () => {
        const { user, currentMode } = get();
        if (!user) return;
        try {
          const bookings = await api.fetchBookings(user.phone, currentMode === 'provider');
          set({ serviceBookings: bookings });
        } catch (e) {
          console.error("Booking fetch failed", e);
        }
      },
      addServiceBooking: async (booking) => {
        const { user } = get();
        if (!user) return;
        set({ isLoading: true });
        try {
          const bookingData = { 
            ...booking, 
            customerId: user.phone, 
            customerName: user.name || 'Village Member',
            customerPhone: user.phone
          };
          const newBooking = await api.createBooking(bookingData);
          set((state) => ({ serviceBookings: [newBooking, ...state.serviceBookings] }));
        } finally {
          set({ isLoading: false });
        }
      },
      cancelBooking: (id) => get().updateBookingStatus(id, 'Cancelled'),
      updateBookingStatus: async (id, status) => {
        try {
          await api.updateBookingStatus(id, status);
          set((state) => ({
            serviceBookings: state.serviceBookings.map(b => b.id === id ? { ...b, status } : b)
          }));
        } catch (e) {
          console.error("Status update failed", e);
        }
      },
      updateBookingLocation: (id, location) => set((state) => ({
        serviceBookings: state.serviceBookings.map(b => b.id === id ? { ...b, providerLocation: location } : b)
      })),

      notifications: [],
      addNotification: (n) => set((state) => ({
        notifications: [{ ...n, id: Math.random().toString(36).substr(2, 9), timestamp: new Date().toISOString(), isRead: false } as Notification, ...state.notifications]
      })),
      markNotificationAsRead: (id) => set((state) => ({
        notifications: state.notifications.map(n => n.id === id ? { ...n, isRead: true } : n)
      })),
      clearAllNotifications: () => set({ notifications: [] }),

      popup: null,
      showPopup: (popup) => set({ popup }),
      isOffline: !navigator.onLine,
      setOffline: (isOffline) => set({ isOffline }),

      providers: [
        {
          id: 't1',
          name: 'Rajesh Kumar',
          category: 'transport',
          rating: 4.8,
          ratingCount: 124,
          experience: 8,
          jobsCompleted: 450,
          bio: 'Reliable pickup and drop service for crops and heavy goods.',
          distance: '1.2 km',
          price: '₹20/km',
          priceValue: 20,
          phone: '9876543210',
          vehicleType: 'pickup',
          capacity: '1.5 Tons',
          isAvailable: true,
          verified: true,
          coordinates: { lat: 28.6139, lng: 77.2090 }
        }
      ],
      weather: null,
      setWeather: (weather) => set({ weather }),

      activeEmergency: null,
      triggerEmergency: (type, lat, lng) => set({
        activeEmergency: {
          id: Math.random().toString(),
          type,
          status: 'Pending',
          lat,
          lng,
          timestamp: new Date().toISOString(),
          responderName: 'Village Unit 04'
        }
      }),
      cancelEmergency: () => set({ activeEmergency: null }),
      updateEmergencyStatus: (status) => set((state) => ({
        activeEmergency: state.activeEmergency ? { ...state.activeEmergency, status } : null
      })),

      threads: [
        { id: 'ai-gaon-sathi', title: 'Gaon Sathi', type: 'ai', avatar: '🤖', messages: [], unreadCount: 0 }
      ],
      addMessage: (threadId, message) => set((state) => ({
        threads: state.threads.map(t => t.id === threadId ? {
          ...t,
          messages: [...t.messages, { ...message, id: Math.random().toString(), timestamp: new Date().toISOString() } as ChatMessage],
          lastMessage: message.text
        } : t)
      })),
      createDirectThread: (providerId, providerName) => set((state) => {
        const id = `direct-${providerId}`;
        if (state.threads.find(t => t.id === id)) return state;
        return {
          threads: [...state.threads, {
            id,
            title: providerName,
            type: 'direct',
            avatar: `https://api.dicebear.com/7.x/avataaars/svg?seed=${providerId}`,
            messages: [],
            unreadCount: 0
          }]
        };
      })
    }),
    { 
      name: 'village-connect-storage',
      onRehydrateStorage: () => (state) => {
        state?.setHasHydrated(true);
        state?.checkApiStatus();
        state?.fetchMandiListings();
        state?.fetchBookings();
      },
      partialize: (state) => ({ language: state.language, user: state.user, currentMode: state.currentMode, serviceBookings: state.serviceBookings }) 
    }
  )
);
