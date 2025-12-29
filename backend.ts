
/**
 * Hybrid API Service
 * Attempts to connect to the Node.js Express + MongoDB backend.
 * Falls back to LocalStorage if the server is unreachable.
 */

// Use 127.0.0.1 to ensure it maps correctly to the backend process
const BASE_URL = 'http://127.0.0.1:5000/api'; 
const TIMEOUT = 2000;

const getLocalDB = () => {
  const data = localStorage.getItem('village_connect_db');
  return data ? JSON.parse(data) : {
    users: {},
    mandi: [],
    bookings: []
  };
};

const saveLocalDB = (db: any) => {
  localStorage.setItem('village_connect_db', JSON.stringify(db));
};

async function request(endpoint: string, options: any = {}) {
  const controller = new AbortController();
  const id = setTimeout(() => controller.abort(), TIMEOUT);

  try {
    const response = await fetch(`${BASE_URL}${endpoint}`, {
      ...options,
      headers: {
        'Content-Type': 'application/json',
        ...options.headers,
      },
      signal: controller.signal,
    });
    clearTimeout(id);

    if (!response.ok) {
        const errorBody = await response.json().catch(() => ({}));
        throw new Error(errorBody.error || `API Error: ${response.status}`);
    }
    return await response.json();
  } catch (err: any) {
    clearTimeout(id);
    throw err;
  }
}

export const api = {
  ping: async () => {
    try {
      const data = await request('/ping');
      if (data.database === 'connected') {
        console.log('🟢 Backend & MongoDB are syncronized.');
        return true;
      }
      console.warn('🟡 Backend is up but MongoDB is disconnected.');
      return false;
    } catch {
      console.warn(`🔴 Backend unreachable at ${BASE_URL}. Check terminal.`);
      return false;
    }
  },

  login: async (phone: string) => {
    try {
      return await request('/auth/login', {
        method: 'POST',
        body: JSON.stringify({ phone }),
      });
    } catch {
      const db = getLocalDB();
      if (!db.users[phone]) {
        db.users[phone] = { id: Math.random().toString(36).substr(2, 9), phone, kycStatus: 'none', balance: 250 };
        saveLocalDB(db);
      }
      return db.users[phone];
    }
  },

  updateProfile: async (phone: string, updates: any) => {
    try {
      return await request(`/user/${phone}`, {
        method: 'PATCH',
        body: JSON.stringify(updates),
      });
    } catch {
      const db = getLocalDB();
      db.users[phone] = { ...db.users[phone], ...updates };
      saveLocalDB(db);
      return db.users[phone];
    }
  },

  fetchMandi: async () => {
    try {
      return await request('/mandi');
    } catch {
      return getLocalDB().mandi;
    }
  },

  createListing: async (listing: any) => {
    try {
      return await request('/mandi/listing', {
        method: 'POST',
        body: JSON.stringify(listing),
      });
    } catch {
      const db = getLocalDB();
      db.mandi.unshift(listing);
      saveLocalDB(db);
      return listing;
    }
  },

  processTransaction: async (phone: string, amount: number, type: 'credit' | 'debit', description?: string) => {
    try {
      const data = await request(`/wallet/${phone}/transaction`, {
        method: 'POST',
        body: JSON.stringify({ amount, type, description }),
      });
      return data.newBalance;
    } catch (err: any) {
      if (err.message === 'Insufficient wallet balance') throw err;
      const db = getLocalDB();
      const user = db.users[phone];
      if (!user) throw new Error("User not found");
      if (type === 'debit' && user.balance < amount) throw new Error("Insufficient wallet balance");
      user.balance = type === 'credit' ? user.balance + amount : user.balance - amount;
      saveLocalDB(db);
      return user.balance;
    }
  },

  fetchBookings: async (phone: string, isProvider: boolean = false) => {
    try {
      const endpoint = isProvider ? `/bookings/provider/${phone}` : `/bookings/user/${phone}`;
      return await request(endpoint);
    } catch {
      const db = getLocalDB();
      return db.bookings.filter((b: any) => isProvider ? b.providerId === phone : b.customerId === phone);
    }
  },

  createBooking: async (bookingData: any) => {
    try {
      return await request('/bookings', {
        method: 'POST',
        body: JSON.stringify(bookingData),
      });
    } catch {
      const db = getLocalDB();
      const newBooking = { ...bookingData, id: Math.random().toString(36).substr(2, 9), date: new Date().toISOString() };
      db.bookings.unshift(newBooking);
      saveLocalDB(db);
      return newBooking;
    }
  },

  updateBookingStatus: async (bookingId: string, status: string) => {
    try {
      return await request(`/bookings/${bookingId}/status`, {
        method: 'PATCH',
        body: JSON.stringify({ status }),
      });
    } catch {
      const db = getLocalDB();
      db.bookings = db.bookings.map((b: any) => b.id === bookingId ? { ...b, status } : b);
      saveLocalDB(db);
      return { id: bookingId, status };
    }
  },

  // Provider Management
  registerProvider: async (providerData: any) => {
    try {
      return await request('/providers', {
        method: 'POST',
        body: JSON.stringify(providerData),
      });
    } catch {
      // Fallback: store locally (in production this would be server-only)
      console.warn('Provider registration requires backend connection');
      return null;
    }
  },

  fetchProviders: async (category?: string, lat?: number, lng?: number) => {
    try {
      const params = new URLSearchParams();
      if (category) params.append('category', category);
      if (lat && lng) {
        params.append('lat', lat.toString());
        params.append('lng', lng.toString());
      }
      return await request(`/providers?${params}`);
    } catch {
      // Return empty array for fallback
      return [];
    }
  },

  // Chat System
  sendMessage: async (messageData: any) => {
    try {
      return await request('/chat/messages', {
        method: 'POST',
        body: JSON.stringify(messageData),
      });
    } catch {
      // Fallback: store locally
      console.warn('Chat requires backend connection');
      return null;
    }
  },

  fetchMessages: async (threadId: string) => {
    try {
      return await request(`/chat/messages/${threadId}`);
    } catch {
      return [];
    }
  },

  // Notifications
  createNotification: async (notificationData: any) => {
    try {
      return await request('/notifications', {
        method: 'POST',
        body: JSON.stringify(notificationData),
      });
    } catch {
      return null;
    }
  },

  fetchNotifications: async (userId: string) => {
    try {
      return await request(`/notifications/${userId}`);
    } catch {
      return [];
    }
  },

  markNotificationRead: async (notificationId: string) => {
    try {
      return await request(`/notifications/${notificationId}/read`, {
        method: 'PATCH',
      });
    } catch {
      return null;
    }
  },

  // Emergency Services
  triggerEmergency: async (emergencyData: any) => {
    try {
      return await request('/emergency', {
        method: 'POST',
        body: JSON.stringify(emergencyData),
      });
    } catch {
      return null;
    }
  },

  fetchEmergency: async (emergencyId: string) => {
    try {
      return await request(`/emergency/${emergencyId}`);
    } catch {
      return null;
    }
  },

  updateEmergency: async (emergencyId: string, updates: any) => {
    try {
      return await request(`/emergency/${emergencyId}`, {
        method: 'PATCH',
        body: JSON.stringify(updates),
      });
    } catch {
      return null;
    }
  },

  fetchActiveEmergencies: async () => {
    try {
      return await request('/emergency/active');
    } catch {
      return [];
    }
  },

  // KYC Management
  submitKyc: async (kycData: any) => {
    try {
      return await request('/kyc', {
        method: 'POST',
        body: JSON.stringify(kycData),
      });
    } catch {
      return null;
    }
  },

  fetchKyc: async (userId: string) => {
    try {
      return await request(`/kyc/${userId}`);
    } catch {
      return null;
    }
  },

  // Educational Content
  fetchEducationContent: async (category?: string, difficulty?: string) => {
    try {
      const params = new URLSearchParams();
      if (category) params.append('category', category);
      if (difficulty) params.append('difficulty', difficulty);
      return await request(`/education?${params}`);
    } catch {
      return [];
    }
  },

  // Weather Caching
  cacheWeather: async (lat: number, lng: number, data: any) => {
    try {
      return await request('/weather', {
        method: 'POST',
        body: JSON.stringify({ lat, lng, data }),
      });
    } catch {
      return null;
    }
  }
};
