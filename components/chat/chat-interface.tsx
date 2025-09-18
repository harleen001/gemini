"use client"

import type React from "react"

import { useEffect, useRef, useState } from "react"
import { ScrollArea } from "@/components/ui/scroll-area"
import { Button } from "@/components/ui/button"
import { MessageBubble } from "./message-bubble"
import { MessageInput } from "./message-input"
import { MessageSkeleton } from "./message-skeleton"
import { ChatHeader } from "./chat-header"
import { useMessageStore } from "@/lib/message-store"
import { useChatStore } from "@/lib/chat-store"
import { MessageSquare, ChevronUp } from "lucide-react"

interface ChatInterfaceProps {
  chatroomId: string
  onNewChat: () => void
}

export function ChatInterface({ chatroomId, onNewChat }: ChatInterfaceProps) {
  const scrollAreaRef = useRef<HTMLDivElement>(null)
  const [showScrollToBottom, setShowScrollToBottom] = useState(false)
  const [isLoadingOlderMessages, setIsLoadingOlderMessages] = useState(false)
  const [page, setPage] = useState(1)

  const { getMessagesByChatroom, typingChatroomId } = useMessageStore()
  const { chatrooms } = useChatStore()

  const messages = getMessagesByChatroom(chatroomId)
  const chatroom = chatrooms.find((c) => c.id === chatroomId)
  const isTyping = typingChatroomId === chatroomId

  // Paginated messages (20 per page)
  const displayedMessages = messages.slice(0, page * 20)
  const hasMoreMessages = messages.length > displayedMessages.length

  // Auto-scroll to bottom when new messages arrive
  useEffect(() => {
    if (scrollAreaRef.current) {
      const scrollElement = scrollAreaRef.current.querySelector("[data-radix-scroll-area-viewport]")
      if (scrollElement) {
        const isNearBottom = scrollElement.scrollTop + scrollElement.clientHeight >= scrollElement.scrollHeight - 100

        if (isNearBottom || messages.length === 1) {
          scrollElement.scrollTop = scrollElement.scrollHeight
          setShowScrollToBottom(false)
        } else {
          setShowScrollToBottom(true)
        }
      }
    }
  }, [messages, isTyping])

  // Handle scroll events
  const handleScroll = (event: React.UIEvent<HTMLDivElement>) => {
    const scrollElement = event.currentTarget
    const isNearTop = scrollElement.scrollTop < 100
    const isNearBottom = scrollElement.scrollTop + scrollElement.clientHeight >= scrollElement.scrollHeight - 100

    setShowScrollToBottom(!isNearBottom && messages.length > 0)

    // Load older messages when scrolling to top
    if (isNearTop && hasMoreMessages && !isLoadingOlderMessages) {
      setIsLoadingOlderMessages(true)

      // Simulate loading delay
      setTimeout(() => {
        setPage((prev) => prev + 1)
        setIsLoadingOlderMessages(false)
      }, 500)
    }
  }

  const scrollToBottom = () => {
    if (scrollAreaRef.current) {
      const scrollElement = scrollAreaRef.current.querySelector("[data-radix-scroll-area-viewport]")
      if (scrollElement) {
        scrollElement.scrollTop = scrollElement.scrollHeight
        setShowScrollToBottom(false)
      }
    }
  }

  // Keyboard shortcuts
  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        // Close mobile chat view
        if (window.innerWidth < 768) {
          const { setActiveChatroom } = useChatStore.getState()
          setActiveChatroom(null)
        }
      }
    }

    document.addEventListener("keydown", handleKeyDown)
    return () => document.removeEventListener("keydown", handleKeyDown)
  }, [])

  if (!chatroom) {
    return (
      <div className="flex-1 flex items-center justify-center">
        <div className="text-center space-y-2">
          <MessageSquare className="h-8 w-8 mx-auto text-muted-foreground" />
          <p className="text-muted-foreground">Chatroom not found</p>
        </div>
      </div>
    )
  }

  return (
    <div className="flex-1 flex flex-col relative">
      {/* Chat Header */}
      <ChatHeader chatroomId={chatroomId} onNewChat={onNewChat} />

      {/* Messages */}
      <ScrollArea ref={scrollAreaRef} className="flex-1" onScrollCapture={handleScroll}>
        <div className="p-4 space-y-4">
          {/* Loading older messages */}
          {isLoadingOlderMessages && hasMoreMessages && (
            <div className="text-center py-4">
              <MessageSkeleton />
            </div>
          )}

          {displayedMessages.length === 0 ? (
            <div className="text-center py-8">
              <MessageSquare className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
              <h3 className="text-lg font-medium mb-2">Start the conversation</h3>
              <p className="text-muted-foreground">Send a message to begin chatting with Gemini</p>
            </div>
          ) : (
            displayedMessages.map((message) => <MessageBubble key={message.id} message={message} />)
          )}
        </div>
      </ScrollArea>

      {/* Scroll to bottom button */}
      {showScrollToBottom && (
        <Button
          variant="secondary"
          size="sm"
          className="absolute bottom-20 right-4 rounded-full shadow-lg z-10"
          onClick={scrollToBottom}
        >
          <ChevronUp className="h-4 w-4 rotate-180" />
        </Button>
      )}

      {/* Message Input */}
      <MessageInput chatroomId={chatroomId} />
    </div>
  )
}
