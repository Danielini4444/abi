import { create } from 'zustand';
import type { UserResponse } from '@housefix/schema';

type AuthState = {
  access: string | null;
  user: UserResponse | null;
  pending2fa: string | null;
  setSession: (access: string, user: UserResponse) => void;
  setPending2FA: (pending: string) => void;
  clear: () => void;
};

export const useAuth = create<AuthState>((set) => ({
  access: null,
  user: null,
  pending2fa: null,
  setSession: (access, user) => set({ access, user, pending2fa: null }),
  setPending2FA: (pending2fa) => set({ pending2fa, access: null, user: null }),
  clear: () => set({ access: null, user: null, pending2fa: null }),
}));
