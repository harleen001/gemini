"use client"

import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { MessageSquare, Sparkles } from "lucide-react"

interface EmptyStateProps {
  onNewChat: () => void
}

export function EmptyState({ onNewChat }: EmptyStateProps) {
  return (
    <div className="flex-1 flex items-center justify-center p-8">
      <Card className="w-full max-w-md">
        <CardContent className="pt-6">
          <div className="text-center space-y-4">
            <div className="mx-auto w-16 h-16 bg-primary/10 rounded-full flex items-center justify-center">
              <Sparkles className="h-8 w-8 text-primary" />
            </div>

            <div className="space-y-2">
              <h3 className="text-xl font-semibold">Welcome to Gemini Chat</h3>
              <p className="text-muted-foreground">
                Start a conversation with AI to explore ideas, get answers, and unleash your creativity.
              </p>
            </div>

            <div className="space-y-3">
              <Button onClick={onNewChat} className="w-full">
                <MessageSquare className="mr-2 h-4 w-4" />
                Start New Chat
              </Button>

              <div className="text-sm text-muted-foreground">
                <p>Try asking:</p>
                <ul className="mt-2 space-y-1">
                  <li>• "Help me write a creative story"</li>
                  <li>• "Explain quantum computing"</li>
                  <li>• "Plan a weekend trip"</li>
                </ul>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
