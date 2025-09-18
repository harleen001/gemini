import { create } from "zustand"
import { persist } from "zustand/middleware"

export interface Chatroom {
  id: string
  title: string
  createdAt: Date
  lastMessage?: string
  lastMessageAt?: Date
}

interface ChatState {
  chatrooms: Chatroom[]
  activeChatroomId: string | null
  searchQuery: string
  createChatroom: (title: string) => string
  deleteChatroom: (id: string) => void
  setActiveChatroom: (id: string | null) => void
  setSearchQuery: (query: string) => void
  updateChatroomLastMessage: (id: string, message: string) => void
  getFilteredChatrooms: () => Chatroom[]
  clearAllData: () => void
}

export const useChatStore = create<ChatState>()(
  persist(
    (set, get) => ({
      chatrooms: [],
      activeChatroomId: null,
      searchQuery: "",

      createChatroom: (title: string) => {
        const newChatroom: Chatroom = {
          id: `chatroom_${Date.now()}`,
          title: title.trim() || `Chat ${get().chatrooms.length + 1}`,
          createdAt: new Date(),
        }

        set((state) => ({
          chatrooms: [newChatroom, ...state.chatrooms],
          activeChatroomId: newChatroom.id,
        }))

        return newChatroom.id
      },

      deleteChatroom: (id: string) => {
        set((state) => ({
          chatrooms: state.chatrooms.filter((room) => room.id !== id),
          activeChatroomId: state.activeChatroomId === id ? null : state.activeChatroomId,
        }))
      },

      setActiveChatroom: (id: string | null) => {
        set({ activeChatroomId: id })
      },

      setSearchQuery: (query: string) => {
        set({ searchQuery: query })
      },

      updateChatroomLastMessage: (id: string, message: string) => {
        set((state) => ({
          chatrooms: state.chatrooms.map((room) =>
            room.id === id
              ? {
                  ...room,
                  lastMessage: message,
                  lastMessageAt: new Date(),
                }
              : room,
          ),
        }))
      },

      getFilteredChatrooms: () => {
        const { chatrooms, searchQuery } = get()
        if (!searchQuery.trim()) return chatrooms

        return chatrooms.filter((room) => room.title.toLowerCase().includes(searchQuery.toLowerCase()))
      },

      clearAllData: () => {
        set({
          chatrooms: [],
          activeChatroomId: null,
          searchQuery: "",
        })
      },
    }),
    {
      name: "chat-storage",
      version: 1,
      migrate: (persistedState: any, version: number) => {
        if (version === 0) {
          // Migration from version 0 to 1
          return {
            ...persistedState,
            searchQuery: "",
          }
        }
        return persistedState
      },
    },
  ),
)
