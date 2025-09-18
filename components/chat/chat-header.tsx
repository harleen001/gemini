"use client"

import { Button } from "@/components/ui/button"
import { MobileSidebar } from "@/components/dashboard/mobile-sidebar"
import { useChatStore } from "@/lib/chat-store"
import { useMessageStore } from "@/lib/message-store"
import { ArrowLeft } from "lucide-react"

interface ChatHeaderProps {
  chatroomId: string
  onNewChat: () => void
}

export function ChatHeader({ chatroomId, onNewChat }: ChatHeaderProps) {
  const { chatrooms, setActiveChatroom } = useChatStore()
  const { getMessagesByChatroom, typingChatroomId } = useMessageStore()

  const chatroom = chatrooms.find((c) => c.id === chatroomId)
  const messages = getMessagesByChatroom(chatroomId)
  const isTyping = typingChatroomId === chatroomId

  const handleBack = () => {
    setActiveChatroom(null)
  }

  return (
    <div className="border-b border-border p-4 flex items-center gap-3">
      {/* Mobile back button */}
      <Button variant="ghost" size="sm" onClick={handleBack} className="md:hidden">
        <ArrowLeft className="h-4 w-4" />
      </Button>

      {/* Mobile sidebar trigger */}
      <div className="md:hidden">
        <MobileSidebar onNewChat={onNewChat} />
      </div>

      <div className="flex-1">
        <h2 className="text-lg font-semibold">{chatroom?.title}</h2>
        <p className="text-sm text-muted-foreground">
          {isTyping ? "Gemini is typing..." : `${messages.length} messages`}
        </p>
      </div>
    </div>
  )
}
