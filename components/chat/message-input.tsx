"use client"

import type React from "react"

import { useState, useRef } from "react"
import { Button } from "@/components/ui/button"
import { Textarea } from "@/components/ui/textarea"
import { useToast } from "@/hooks/use-toast"
import { Send, ImageIcon, X } from "lucide-react"
import { useMessageStore } from "@/lib/message-store"
import { useChatStore } from "@/lib/chat-store"

interface MessageInputProps {
  chatroomId: string
}

export function MessageInput({ chatroomId }: MessageInputProps) {
  const [message, setMessage] = useState("")
  const [imagePreview, setImagePreview] = useState<string | null>(null)
  const [isUploading, setIsUploading] = useState(false)
  const fileInputRef = useRef<HTMLInputElement>(null)
  const textareaRef = useRef<HTMLTextAreaElement>(null)

  const { addMessage, simulateAIResponse } = useMessageStore()
  const { chatrooms } = useChatStore()
  const { toast } = useToast()

  const handleImageUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0]
    if (!file) return

    if (file.size > 5 * 1024 * 1024) {
      toast({
        title: "File too large",
        description: "Please select an image smaller than 5MB",
        variant: "destructive",
      })
      return
    }

    if (!file.type.startsWith("image/")) {
      toast({
        title: "Invalid file type",
        description: "Please select an image file",
        variant: "destructive",
      })
      return
    }

    setIsUploading(true)

    const reader = new FileReader()
    reader.onload = (e) => {
      setImagePreview(e.target?.result as string)
      setIsUploading(false)
    }
    reader.readAsDataURL(file)
  }

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()

    if (!message.trim() && !imagePreview) return

    // Add user message
    const userMessageId = addMessage({
      chatroomId,
      content: message.trim(),
      sender: "user",
      imageUrl: imagePreview || undefined,
    })

    // Update chatroom with last message
    const chatroom = chatrooms.find((c) => c.id === chatroomId)
    if (chatroom) {
      chatroom.lastMessage = message.trim() || "Image"
      chatroom.lastMessageAt = new Date()
    }

    // Simulate AI response
    simulateAIResponse(chatroomId, message.trim())

    // Reset form
    setMessage("")
    setImagePreview(null)
    if (fileInputRef.current) {
      fileInputRef.current.value = ""
    }

    // Focus textarea
    textareaRef.current?.focus()

    toast({
      title: "Message sent",
      description: "Your message has been sent to Gemini",
    })
  }

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault()
      handleSubmit(e)
    }
  }

  const removeImage = () => {
    setImagePreview(null)
    if (fileInputRef.current) {
      fileInputRef.current.value = ""
    }
  }

  return (
    <div className="border-t border-border bg-background p-4">
      {imagePreview && (
        <div className="mb-4 relative inline-block">
          <img
            src={imagePreview || "/placeholder.svg"}
            alt="Preview"
            className="max-h-32 rounded-lg border border-border"
          />
          <Button
            variant="destructive"
            size="sm"
            className="absolute -top-2 -right-2 h-6 w-6 p-0"
            onClick={removeImage}
          >
            <X className="h-3 w-3" />
          </Button>
        </div>
      )}

      <form onSubmit={handleSubmit} className="flex gap-2">
        <div className="flex-1 relative">
          <Textarea
            ref={textareaRef}
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder="Type your message..."
            className="min-h-[44px] max-h-32 resize-none pr-12"
            rows={1}
          />
          <Button
            type="button"
            variant="ghost"
            size="sm"
            className="absolute right-2 top-2 h-6 w-6 p-0"
            onClick={() => fileInputRef.current?.click()}
            disabled={isUploading}
          >
            <ImageIcon className="h-4 w-4" />
          </Button>
        </div>

        <Button type="submit" disabled={(!message.trim() && !imagePreview) || isUploading} className="h-11">
          <Send className="h-4 w-4" />
        </Button>

        <input ref={fileInputRef} type="file" accept="image/*" onChange={handleImageUpload} className="hidden" />
      </form>
    </div>
  )
}
