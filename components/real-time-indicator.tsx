"use client"

import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { WifiOff, Pause, Play, RotateCcw } from "lucide-react"

interface RealTimeIndicatorProps {
  connectionStatus: "connected" | "disconnected" | "reconnecting"
  isPaused: boolean
  isRefreshing: boolean
  lastUpdated: Date | null
  retryCount: number
  onPause: () => void
  onResume: () => void
  onRefresh: () => void
}

export function RealTimeIndicator({
  connectionStatus,
  isPaused,
  isRefreshing,
  lastUpdated,
  retryCount,
  onPause,
  onResume,
  onRefresh,
}: RealTimeIndicatorProps) {
  const getStatusBadge = () => {
    if (isPaused) {
      return (
        <Badge variant="secondary" className="text-xs">
          <Pause className="w-2 h-2 mr-1" />
          Paused
        </Badge>
      )
    }

    switch (connectionStatus) {
      case "connected":
        return (
          <Badge variant="default" className="text-xs bg-green-600 hover:bg-green-700">
            <div className="w-2 h-2 bg-white rounded-full mr-2 animate-pulse"></div>
            Live Updates
          </Badge>
        )
      case "reconnecting":
        return (
          <Badge variant="secondary" className="text-xs">
            <RotateCcw className="w-2 h-2 mr-1 animate-spin" />
            Reconnecting{retryCount > 0 && ` (${retryCount}/3)`}
          </Badge>
        )
      case "disconnected":
        return (
          <Badge variant="destructive" className="text-xs">
            <WifiOff className="w-2 h-2 mr-1" />
            Disconnected
          </Badge>
        )
    }
  }

  const getLastUpdatedText = () => {
    if (!lastUpdated) return "Never"

    const now = new Date()
    const diffMs = now.getTime() - lastUpdated.getTime()
    const diffSeconds = Math.floor(diffMs / 1000)

    if (diffSeconds < 60) return `${diffSeconds}s ago`
    if (diffSeconds < 3600) return `${Math.floor(diffSeconds / 60)}m ago`
    return lastUpdated.toLocaleTimeString()
  }

  return (
    <div className="flex items-center gap-3 text-sm">
      {getStatusBadge()}

      <div className="flex items-center gap-2 text-muted-foreground">
        <span>Updated {getLastUpdatedText()}</span>
      </div>

      <div className="flex items-center gap-1">
        {isPaused ? (
          <Button onClick={onResume} variant="outline" size="sm" className="h-7 px-2 bg-transparent">
            <Play className="h-3 w-3 mr-1" />
            Resume
          </Button>
        ) : (
          <Button onClick={onPause} variant="outline" size="sm" className="h-7 px-2 bg-transparent">
            <Pause className="h-3 w-3 mr-1" />
            Pause
          </Button>
        )}

        <Button
          onClick={onRefresh}
          disabled={isRefreshing || isPaused}
          variant="outline"
          size="sm"
          className="h-7 px-2 bg-transparent"
        >
          <RotateCcw className={`h-3 w-3 ${isRefreshing ? "animate-spin" : ""}`} />
        </Button>
      </div>
    </div>
  )
}
