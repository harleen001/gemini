import { create } from "zustand"
import { persist } from "zustand/middleware"
import { useChatStore } from "./chat-store"
import { useMessageStore } from "./message-store"

export interface User {
  id: string
  phone: string
  countryCode: string
  isAuthenticated: boolean
}

interface AuthState {
  user: User | null
  isLoading: boolean
  setUser: (user: User | null) => void
  setLoading: (loading: boolean) => void
  logout: () => void
  clearAllData: () => void
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set, get) => ({
      user: null,
      isLoading: false,

      setUser: (user) => set({ user }),

      setLoading: (isLoading) => set({ isLoading }),

      logout: () => {
        const { clearAllData: clearChatData } = useChatStore.getState()
        const { clearAllData: clearMessageData } = useMessageStore.getState()

        clearChatData()
        clearMessageData()
        set({ user: null })
      },

      clearAllData: () => {
        set({ user: null, isLoading: false })
      },
    }),
    {
      name: "auth-storage",
      version: 1,
      migrate: (persistedState: any, version: number) => {
        if (version === 0) {
          return {
            ...persistedState,
            isLoading: false,
          }
        }
        return persistedState
      },
    },
  ),
)
