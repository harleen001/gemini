"use client"

import { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { ScrollArea } from "@/components/ui/scroll-area"
import { Badge } from "@/components/ui/badge"
import { useChatStore } from "@/lib/chat-store"
import { useAuthStore } from "@/lib/auth-store"
import { useMessageStore } from "@/lib/message-store"
import { useToast } from "@/hooks/use-toast"
import { Plus, Search, MessageSquare, Trash2, LogOut } from "lucide-react"

interface SidebarProps {
  onNewChat: () => void
}

export function Sidebar({ onNewChat }: SidebarProps) {
  const [searchQuery, setSearchQuery] = useState("")
  const [debouncedQuery, setDebouncedQuery] = useState("")
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false)
  const [chatroomToDelete, setChatroomToDelete] = useState<string | null>(null)

  const {
    chatrooms,
    activeChatroomId,
    setActiveChatroom,
    deleteChatroom,
    setSearchQuery: setStoreSearchQuery,
    getFilteredChatrooms,
  } = useChatStore()

  const { deleteMessagesByChatroom } = useMessageStore()
  const { user, logout } = useAuthStore()
  const { toast } = useToast()

  // Debounce search query
  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedQuery(searchQuery)
      setStoreSearchQuery(searchQuery)
    }, 300)
    return () => clearTimeout(timer)
  }, [searchQuery, setStoreSearchQuery])

  const filteredChatrooms = getFilteredChatrooms()

  const handleDeleteChatroom = (id: string) => {
    setChatroomToDelete(id)
    setDeleteDialogOpen(true)
  }

  const confirmDelete = () => {
    if (chatroomToDelete) {
      const chatroom = chatrooms.find((c) => c.id === chatroomToDelete)
      deleteMessagesByChatroom(chatroomToDelete)
      deleteChatroom(chatroomToDelete)

      toast({
        title: "Chatroom deleted",
        description: `"${chatroom?.title}" and all its messages have been deleted.`,
      })
    }
    setDeleteDialogOpen(false)
    setChatroomToDelete(null)
  }

  const handleLogout = () => {
    logout()
    toast({
      title: "Logged out",
      description: "You have been logged out and all data has been cleared.",
    })
  }

  const formatLastMessageTime = (date?: Date) => {
    if (!date) return ""
    const now = new Date()
    const messageDate = new Date(date)
    const diffInHours = (now.getTime() - messageDate.getTime()) / (1000 * 60 * 60)
    if (diffInHours < 1) return "now"
    if (diffInHours < 24) return `${Math.floor(diffInHours)}h ago`
    return messageDate.toLocaleDateString()
  }

  return (
    <>
      <div className="flex flex-col h-full bg-sidebar border-r border-sidebar-border">
        {/* Header */}
        <div className="p-4 border-b border-sidebar-border flex items-center justify-between">
          <h1 className="text-xl font-bold text-sidebar-foreground">Gemini Chat</h1>
          <Button
            variant="ghost"
            size="sm"
            className="text-destructive"
            onClick={handleLogout}
          >
            <LogOut className="mr-2 h-4 w-4" /> Logout
          </Button>
        </div>

        <div className="p-4">
          <Button onClick={onNewChat} className="w-full mb-4">
            <Plus className="mr-2 h-4 w-4" />
            New Chat
          </Button>

          <div className="relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder="Search chats..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-10"
            />
          </div>
        </div>

        {/* Chat List */}
        <ScrollArea className="flex-1">
          <div className="p-2">
            {filteredChatrooms.length === 0 ? (
              <div className="text-center py-8 text-muted-foreground">
                {debouncedQuery ? (
                  <div>
                    <Search className="h-8 w-8 mx-auto mb-2 opacity-50" />
                    <p>No chats found</p>
                    <p className="text-sm">Try a different search term</p>
                  </div>
                ) : (
                  <div>
                    <MessageSquare className="h-8 w-8 mx-auto mb-2 opacity-50" />
                    <p>No chats yet</p>
                    <p className="text-sm">Start a new conversation</p>
                  </div>
                )}
              </div>
            ) : (
              <div className="space-y-1">
                {filteredChatrooms.map((chatroom) => (
                  <div
                    key={chatroom.id}
                    className={`group relative flex items-center gap-3 p-3 rounded-lg cursor-pointer transition-colors ${
                      activeChatroomId === chatroom.id
                        ? "bg-sidebar-accent text-sidebar-accent-foreground"
                        : "hover:bg-sidebar-accent/50"
                    }`}
                    onClick={() => setActiveChatroom(chatroom.id)}
                  >
                    <MessageSquare className="h-4 w-4 flex-shrink-0" />
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between">
                        <p className="font-medium truncate">{chatroom.title}</p>
                        {chatroom.lastMessageAt && (
                          <span className="text-xs text-muted-foreground">
                            {formatLastMessageTime(chatroom.lastMessageAt)}
                          </span>
                        )}
                      </div>
                      {chatroom.lastMessage && (
                        <p className="text-sm text-muted-foreground truncate">{chatroom.lastMessage}</p>
                      )}
                    </div>

                    <Button
                      variant="ghost"
                      size="sm"
                      className="opacity-0 group-hover:opacity-100 transition-opacity"
                      onClick={(e) => {
                        e.stopPropagation()
                        handleDeleteChatroom(chatroom.id)
                      }}
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>
                ))}
              </div>
            )}
          </div>
        </ScrollArea>

        {/* User Info */}
        <div className="p-4 border-t border-sidebar-border">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 bg-primary rounded-full flex items-center justify-center">
              <span className="text-primary-foreground text-sm font-medium">
                {user?.phone.slice(-2)}
              </span>
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-sm font-medium truncate">
                {user?.countryCode}
                {user?.phone}
              </p>
              <Badge variant="secondary" className="text-xs">
                Verified
              </Badge>
            </div>
          </div>
        </div>
      </div>
    </>
  )
}
