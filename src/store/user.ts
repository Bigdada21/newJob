import { create } from 'zustand'
import { persist, createJSONStorage } from 'zustand/middleware'

interface UserState {
  name: string
  setName: (name: string) => void
}

export const useUserStore = create<UserState>()(
  persist(
    (set) => ({
      name: '访客',
      setName: (name) => set({ name }),
    }),
    {
      name: 'user-store',
      storage: createJSONStorage(() => localStorage),
    },
  ),
)
