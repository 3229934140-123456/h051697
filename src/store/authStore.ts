import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { AuthState, Landlord, Tenant, UserRole } from '../types';
import { generateAllSeedData } from '../utils/seedData';

interface AuthStore extends AuthState {
  login: (role: UserRole, account: string, password: string) => boolean;
  logout: () => void;
  switchRole: (role: UserRole, userId: string) => void;
  quickLogin: (role: UserRole) => void;
  getLandlordById: (id: string) => Landlord | undefined;
  getTenantById: (id: string) => Tenant | undefined;
  getAllLandlords: () => Landlord[];
  getAllTenants: () => Tenant[];
  _seeded?: boolean;
}

const initSeed = () => {
  const seeded = localStorage.getItem('rental_data_seeded');
  if (!seeded) {
    const seed = generateAllSeedData();
    localStorage.setItem('rental_landlords', JSON.stringify(seed.landlords));
    localStorage.setItem('rental_tenants', JSON.stringify(seed.tenants));
    localStorage.setItem('rental_data_seeded', 'true');
  }
};

export const useAuthStore = create<AuthStore>()(
  persist(
    (set, get) => {
      initSeed();
      return {
        isLoggedIn: false,
        role: null,
        user: null,
        userId: null,

        login: (role, account, password) => {
          const landlords = JSON.parse(localStorage.getItem('rental_landlords') || '[]');
          const tenants = JSON.parse(localStorage.getItem('rental_tenants') || '[]');

          if (role === 'landlord') {
            const found = landlords.find(
              (l: Landlord) => (l.name === account || l.phone === account) && l.password === password
            );
            if (found) {
              set({ isLoggedIn: true, role, user: found, userId: found.id });
              return true;
            }
          } else {
            const found = tenants.find(
              (t: Tenant) => (t.name === account || t.phone === account) && t.password === password
            );
            if (found) {
              set({ isLoggedIn: true, role, user: found, userId: found.id });
              return true;
            }
          }
          return false;
        },

        logout: () => {
          set({ isLoggedIn: false, role: null, user: null, userId: null });
        },

        switchRole: (role, userId) => {
          const landlords = JSON.parse(localStorage.getItem('rental_landlords') || '[]');
          const tenants = JSON.parse(localStorage.getItem('rental_tenants') || '[]');

          if (role === 'landlord') {
            const found = landlords.find((l: Landlord) => l.id === userId);
            if (found) {
              set({ isLoggedIn: true, role, user: found, userId: found.id });
            }
          } else {
            const found = tenants.find((t: Tenant) => t.id === userId);
            if (found) {
              set({ isLoggedIn: true, role, user: found, userId: found.id });
            }
          }
        },

        quickLogin: (role) => {
          const landlords = JSON.parse(localStorage.getItem('rental_landlords') || '[]');
          const tenants = JSON.parse(localStorage.getItem('rental_tenants') || '[]');

          if (role === 'landlord') {
            const found = landlords[0];
            if (found) {
              set({ isLoggedIn: true, role, user: found, userId: found.id });
            }
          } else {
            const found = tenants[0];
            if (found) {
              set({ isLoggedIn: true, role, user: found, userId: found.id });
            }
          }
        },

        getLandlordById: (id) => {
          const landlords = JSON.parse(localStorage.getItem('rental_landlords') || '[]');
          return landlords.find((l: Landlord) => l.id === id);
        },

        getTenantById: (id) => {
          const tenants = JSON.parse(localStorage.getItem('rental_tenants') || '[]');
          return tenants.find((t: Tenant) => t.id === id);
        },

        getAllLandlords: () => {
          return JSON.parse(localStorage.getItem('rental_landlords') || '[]');
        },

        getAllTenants: () => {
          return JSON.parse(localStorage.getItem('rental_tenants') || '[]');
        },
      };
    },
    {
      name: 'rental_auth_store',
    }
  )
);
