"use client"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { TrendingUp, TrendingDown, Target, PieChart } from "lucide-react"
import type { PortfolioMetrics } from "@/types/portfolio"
import { PortfolioUtils } from "@/lib/portfolio-calculations"

interface PortfolioSummaryProps {
  metrics: PortfolioMetrics
  isLoading?: boolean
}

export function PortfolioSummary({ metrics, isLoading = false }: PortfolioSummaryProps) {
  if (isLoading) {
    return (
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        {Array.from({ length: 4 }).map((_, i) => (
          <Card key={i}>
            <CardContent className="p-6">
              <div className="animate-pulse">
                <div className="h-4 bg-muted rounded w-3/4 mb-2"></div>
                <div className="h-8 bg-muted rounded w-1/2"></div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    )
  }

  const summaryCards = [
    {
      title: "Total Investment",
      value: PortfolioUtils.formatCurrency(metrics.totalInvestment),
      icon: Target,
      description: "Total amount invested",
    },
    {
      title: "Current Value",
      value: PortfolioUtils.formatCurrency(metrics.totalPresentValue),
      icon: PieChart,
      description: "Current portfolio value",
    },
    {
      title: "Total Gain/Loss",
      value: PortfolioUtils.formatCurrency(metrics.totalGainLoss),
      percentage: PortfolioUtils.formatPercentage(metrics.totalGainLossPercentage),
      icon: metrics.totalGainLoss >= 0 ? TrendingUp : TrendingDown,
      description: "Overall performance",
      isGainLoss: true,
    },
    {
      title: "Diversification",
      value: `${metrics.diversificationScore}/100`,
      icon: PieChart,
      description: "Portfolio diversification score",
      badge: getDiversificationBadge(metrics.diversificationScore),
    },
  ]

  return (
    <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
      {summaryCards.map((card, index) => {
        const Icon = card.icon
        const isGainLoss = card.isGainLoss && metrics.totalGainLoss !== 0

        return (
          <Card key={index} className={isGainLoss ? PortfolioUtils.getGainLossBgColorClass(metrics.totalGainLoss) : ""}>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">{card.title}</CardTitle>
              <Icon
                className={`h-4 w-4 ${isGainLoss ? PortfolioUtils.getGainLossColorClass(metrics.totalGainLoss) : "text-muted-foreground"}`}
              />
            </CardHeader>
            <CardContent>
              <div
                className={`text-2xl font-bold ${isGainLoss ? PortfolioUtils.getGainLossColorClass(metrics.totalGainLoss) : ""}`}
              >
                {card.value}
              </div>
              {card.percentage && (
                <div
                  className={`text-sm ${isGainLoss ? PortfolioUtils.getGainLossColorClass(metrics.totalGainLoss) : "text-muted-foreground"}`}
                >
                  {card.percentage}
                </div>
              )}
              {card.badge && (
                <div className="mt-2">
                  <Badge variant={card.badge.variant as any} className="text-xs">
                    {card.badge.text}
                  </Badge>
                </div>
              )}
              <p className="text-xs text-muted-foreground mt-1">{card.description}</p>
            </CardContent>
          </Card>
        )
      })}
    </div>
  )
}

function getDiversificationBadge(score: number): { text: string; variant: string } {
  if (score >= 80) return { text: "Excellent", variant: "default" }
  if (score >= 60) return { text: "Good", variant: "secondary" }
  if (score >= 40) return { text: "Fair", variant: "outline" }
  return { text: "Poor", variant: "destructive" }
}
