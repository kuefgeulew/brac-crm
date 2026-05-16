import { create } from 'zustand';

type Role = 'RM' | 'RISK_OFFICER' | 'RISK_HEAD';

interface AuthState {
  role: Role;
  userName: string;
  setRole: (role: Role) => void;
}

export const useAuthStore = create<AuthState>((set) => ({
  role: 'RISK_OFFICER',
  userName: 'Farhana Islam',
  setRole: (role) => {
    let userName = 'Farhana Islam';
    if (role === 'RM') userName = 'Karim A.';
    else if (role === 'RISK_HEAD') userName = 'Mohammed Rahman';
    set({ role, userName });
  },
}));