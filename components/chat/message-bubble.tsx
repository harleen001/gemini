"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { useToast } from "@/hooks/use-toast"
import { Copy, Check, Loader2 } from "lucide-react"
import type { Message } from "@/lib/message-store"
import { cn } from "@/lib/utils"

interface MessageBubbleProps {
  message: Message
}

export function MessageBubble({ message }: MessageBubbleProps) {
  const [copied, setCopied] = useState(false)
  const { toast } = useToast()

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(message.content)
      setCopied(true)
      toast({
        title: "Copied to clipboard",
        description: "Message copied successfully",
      })
      setTimeout(() => setCopied(false), 2000)
    } catch (error) {
      toast({
        title: "Failed to copy",
        description: "Could not copy message to clipboard",
        variant: "destructive",
      })
    }
  }

  const isUser = message.sender === "user"
  const isLoading = message.isLoading

  return (
    <div className={cn("flex gap-3 group", isUser ? "justify-end" : "justify-start")}>
      {!isUser && (
        <div className="w-8 h-8 bg-primary rounded-full flex items-center justify-center flex-shrink-0">
          <span className="text-primary-foreground text-sm font-medium">AI</span>
        </div>
      )}

      <div className={cn("flex flex-col gap-1", isUser ? "items-end" : "items-start")}>
        <div
          className={cn(
            "max-w-[70%] rounded-2xl px-4 py-3 relative",
            isUser ? "bg-primary text-primary-foreground" : "bg-card border border-border text-card-foreground",
            isLoading && "animate-pulse",
          )}
        >
          {isLoading ? (
            <div className="flex items-center gap-2">
              <Loader2 className="h-4 w-4 animate-spin" />
              <span className="text-sm">Gemini is typing...</span>
            </div>
          ) : (
            <>
              {message.imageUrl && (
                <div className="mb-2">
                  <img
                    src={message.imageUrl || "/placeholder.svg"}
                    alt="Uploaded image"
                    className="max-w-full h-auto rounded-lg"
                    style={{ maxHeight: "300px" }}
                  />
                </div>
              )}
              <p className="text-sm whitespace-pre-wrap break-words">{message.content}</p>
            </>
          )}

          {!isLoading && (
            <Button
              variant="ghost"
              size="sm"
              className={cn(
                "absolute -top-2 -right-2 opacity-0 group-hover:opacity-100 transition-opacity h-6 w-6 p-0",
                isUser ? "bg-primary-foreground text-primary" : "bg-background text-foreground",
              )}
              onClick={handleCopy}
            >
              {copied ? <Check className="h-3 w-3" /> : <Copy className="h-3 w-3" />}
            </Button>
          )}
        </div>

        <span className="text-xs text-muted-foreground px-2">
          {message.timestamp.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}
        </span>
      </div>

      {isUser && (
        <div className="w-8 h-8 bg-secondary rounded-full flex items-center justify-center flex-shrink-0">
          <span className="text-secondary-foreground text-sm font-medium">You</span>
        </div>
      )}
    </div>
  )
}
