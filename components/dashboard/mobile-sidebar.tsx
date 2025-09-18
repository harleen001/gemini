"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Sheet, SheetContent, SheetTrigger } from "@/components/ui/sheet"
import { Sidebar } from "./sidebar"
import { Menu } from "lucide-react"

interface MobileSidebarProps {
  onNewChat: () => void
}

export function MobileSidebar({ onNewChat }: MobileSidebarProps) {
  const [open, setOpen] = useState(false)

  const handleNewChat = () => {
    onNewChat()
    setOpen(false)
  }

  return (
    <Sheet open={open} onOpenChange={setOpen}>
      <SheetTrigger asChild>
        <Button variant="ghost" size="sm" className="md:hidden">
          <Menu className="h-5 w-5" />
        </Button>
      </SheetTrigger>
      <SheetContent side="left" className="p-0 w-80">
        <Sidebar onNewChat={handleNewChat} />
      </SheetContent>
    </Sheet>
  )
}
