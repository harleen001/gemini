"use client"

import { Skeleton } from "@/components/ui/skeleton"

export function MessageSkeleton() {
  return (
    <div className="space-y-4">
      {/* User message skeleton */}
      <div className="flex gap-3 justify-end">
        <div className="flex flex-col gap-1 items-end">
          <div className="max-w-[70%] rounded-2xl px-4 py-3 bg-primary">
            <Skeleton className="h-4 w-48 bg-primary-foreground/20" />
          </div>
          <Skeleton className="h-3 w-12" />
        </div>
        <Skeleton className="w-8 h-8 rounded-full" />
      </div>

      {/* AI message skeleton */}
      <div className="flex gap-3 justify-start">
        <Skeleton className="w-8 h-8 rounded-full" />
        <div className="flex flex-col gap-1 items-start">
          <div className="max-w-[70%] rounded-2xl px-4 py-3 bg-card border border-border">
            <div className="space-y-2">
              <Skeleton className="h-4 w-64" />
              <Skeleton className="h-4 w-48" />
              <Skeleton className="h-4 w-32" />
            </div>
          </div>
          <Skeleton className="h-3 w-12" />
        </div>
      </div>
    </div>
  )
}
