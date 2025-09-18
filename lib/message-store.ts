import { create } from "zustand"
import { persist } from "zustand/middleware"
import { useChatStore } from "./chat-store"

export interface Message {
  id: string
  chatroomId: string
  content: string
  sender: "user" | "ai"
  timestamp: Date
  imageUrl?: string
  isLoading?: boolean
}

interface MessageState {
  messages: Message[]
  typingChatroomId: string | null
  addMessage: (message: Omit<Message, "id" | "timestamp">) => string
  updateMessage: (id: string, updates: Partial<Message>) => void
  deleteMessage: (id: string) => void
  deleteMessagesByChatroom: (chatroomId: string) => void
  getMessagesByChatroom: (chatroomId: string) => Message[]
  setTyping: (chatroomId: string | null) => void
  simulateAIResponse: (chatroomId: string, userMessage: string) => void
  clearAllData: () => void
}

const generateAIResponse = (userMessage: string): string => {
  const lowerMessage = userMessage.toLowerCase()

  // Context-aware responses
  if (lowerMessage.includes("hello") || lowerMessage.includes("hi")) {
    return "Hello! I'm Gemini, your AI assistant. How can I help you today?"
  }

  if (lowerMessage.includes("help")) {
    return "I'm here to help! I can assist with a wide range of topics including:\n\n• Answering questions and providing explanations\n• Creative writing and brainstorming\n• Problem-solving and analysis\n• Code assistance and technical topics\n• General conversation and advice\n\nWhat would you like to explore?"
  }

  if (lowerMessage.includes("code") || lowerMessage.includes("programming")) {
    return "I'd be happy to help with coding! I can assist with:\n\n• Writing and debugging code\n• Explaining programming concepts\n• Code reviews and optimization\n• Architecture and design patterns\n• Multiple programming languages\n\nWhat specific coding challenge are you working on?"
  }

  if (lowerMessage.includes("creative") || lowerMessage.includes("story") || lowerMessage.includes("write")) {
    return "I love creative projects! I can help you with:\n\n• Creative writing and storytelling\n• Brainstorming ideas\n• Character development\n• Plot structures\n• Poetry and prose\n\nWhat kind of creative project are you working on?"
  }

  // General responses
  const responses = [
    "That's a fascinating question! Let me share my thoughts on this topic.",
    "I find this really interesting. Here's how I see it:",
    "Great point! This reminds me of some important concepts I'd like to explore with you.",
    "That's worth diving into. Let me break this down for you:",
    "I appreciate you bringing this up. Here's my perspective:",
    "Excellent question! This touches on some key ideas I'd like to discuss:",
    "That's a thoughtful inquiry. Let me provide some insights:",
    "I see what you're getting at. Here's how I would approach this:",
  ]

  const followUps = [
    "What aspects of this would you like to explore further?",
    "Does this align with what you were thinking?",
    "What other questions do you have about this topic?",
    "How does this relate to your specific situation?",
    "Would you like me to elaborate on any particular point?",
    "What's your take on this approach?",
    "Is there a specific angle you'd like me to focus on?",
    "How can I help you apply this information?",
  ]

  const randomResponse = responses[Math.floor(Math.random() * responses.length)]
  const randomFollowUp = followUps[Math.floor(Math.random() * followUps.length)]

  return `${randomResponse}\n\n${randomFollowUp}`
}

export const useMessageStore = create<MessageState>()(
  persist(
    (set, get) => ({
      messages: [],
      typingChatroomId: null,

      addMessage: (message) => {
        const newMessage: Message = {
          ...message,
          id: `msg_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
          timestamp: new Date(),
        }

        set((state) => ({
          messages: [...state.messages, newMessage],
        }))

        if (message.sender === "user") {
          const { updateChatroomLastMessage } = useChatStore.getState()
          updateChatroomLastMessage(message.chatroomId, message.content || "Image")
        }

        return newMessage.id
      },

      updateMessage: (id, updates) => {
        set((state) => ({
          messages: state.messages.map((msg) => (msg.id === id ? { ...msg, ...updates } : msg)),
        }))
      },

      deleteMessage: (id) => {
        set((state) => ({
          messages: state.messages.filter((msg) => msg.id !== id),
        }))
      },

      deleteMessagesByChatroom: (chatroomId) => {
        set((state) => ({
          messages: state.messages.filter((msg) => msg.chatroomId !== chatroomId),
        }))
      },

      getMessagesByChatroom: (chatroomId) => {
        return get()
          .messages.filter((msg) => msg.chatroomId === chatroomId)
          .sort((a, b) => new Date(a.timestamp).getTime() - new Date(b.timestamp).getTime())
      },

      setTyping: (chatroomId) => {
        set({ typingChatroomId: chatroomId })
      },

      simulateAIResponse: (chatroomId, userMessage) => {
        const { addMessage, setTyping, updateMessage } = get()

        // Show typing indicator
        setTyping(chatroomId)

        // Add loading message
        const loadingMessageId = addMessage({
          chatroomId,
          content: "",
          sender: "ai",
          isLoading: true,
        })

        const baseTime = 1500
        const complexityMultiplier = Math.min(userMessage.length / 50, 3)
        const thinkingTime = baseTime + complexityMultiplier * 1000 + Math.random() * 1000

        setTimeout(() => {
          // Remove typing indicator
          setTyping(null)

          // Update loading message with actual response
          const aiResponse = generateAIResponse(userMessage)
          updateMessage(loadingMessageId, {
            content: aiResponse,
            isLoading: false,
          })

          // Update chatroom last message
          const { updateChatroomLastMessage } = useChatStore.getState()
          updateChatroomLastMessage(chatroomId, aiResponse.split("\n")[0])
        }, thinkingTime)
      },

      clearAllData: () => {
        set({
          messages: [],
          typingChatroomId: null,
        })
      },
    }),
    {
      name: "message-storage",
      version: 1,
      migrate: (persistedState: any, version: number) => {
        if (version === 0) {
          // Migration from version 0 to 1
          return {
            ...persistedState,
            typingChatroomId: null,
          }
        }
        return persistedState
      },
    },
  ),
)
