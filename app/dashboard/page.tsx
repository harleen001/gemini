"use client"

import { useState, useEffect } from "react"
import { useRouter } from "next/navigation"
import { useAuthStore } from "@/lib/auth-store"
import { useChatStore } from "@/lib/chat-store"
import { Sidebar } from "@/components/dashboard/sidebar"
import { MobileSidebar } from "@/components/dashboard/mobile-sidebar"
import { NewChatDialog } from "@/components/dashboard/new-chat-dialog"
import { EmptyState } from "@/components/dashboard/empty-state"
import { ChatInterface } from "@/components/chat/chat-interface"
import { Loader2 } from "lucide-react"

export default function DashboardPage() {
  const [newChatDialogOpen, setNewChatDialogOpen] = useState(false)
  const { user, isLoading } = useAuthStore()
  const { activeChatroomId, chatrooms } = useChatStore()
  const router = useRouter()

  useEffect(() => {
    if (!isLoading && !user?.isAuthenticated) {
      router.push("/auth")
    }
  }, [user, isLoading, router])

  const handleNewChat = () => {
    setNewChatDialogOpen(true)
  }

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <div className="flex items-center gap-2">
          <Loader2 className="h-6 w-6 animate-spin" />
          <span>Loading...</span>
        </div>
      </div>
    )
  }

  if (!user?.isAuthenticated) {
    return null
  }

  return (
    <div className="flex h-screen bg-background">
      {/* Desktop Sidebar */}
      <div className="hidden md:block w-80 flex-shrink-0">
        <Sidebar onNewChat={handleNewChat} />
      </div>

      {/* Main Content */}
      <div className="flex-1 flex flex-col">
        {activeChatroomId ? (
          <ChatInterface chatroomId={activeChatroomId} onNewChat={handleNewChat} />
        ) : (
          <div className="flex-1 flex flex-col">
            {/* Mobile header when no chat is active */}
            <div className="md:hidden border-b border-border p-4 flex items-center gap-3">
              <MobileSidebar onNewChat={handleNewChat} />
              <h1 className="text-lg font-semibold">Gemini Chat</h1>
            </div>
            <EmptyState onNewChat={handleNewChat} />
          </div>
        )}
      </div>

      <NewChatDialog open={newChatDialogOpen} onOpenChange={setNewChatDialogOpen} />
    </div>
  )
}
