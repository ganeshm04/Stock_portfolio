"use client"

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import type { SectorSummary } from "@/types/portfolio"
import { PortfolioUtils } from "@/lib/portfolio-calculations"

interface SectorChartProps {
  sectorSummaries: SectorSummary[]
  totalPortfolioValue: number
  isLoading?: boolean
}

export function SectorChart({ sectorSummaries, totalPortfolioValue, isLoading = false }: SectorChartProps) {
  if (isLoading) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>Sector Allocation</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="h-64 flex items-center justify-center">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
          </div>
        </CardContent>
      </Card>
    )
  }

  const chartData = sectorSummaries.map((sector, index) => ({
    name: sector.sector,
    value: sector.totalPresentValue,
    percentage: totalPortfolioValue > 0 ? (sector.totalPresentValue / totalPortfolioValue) * 100 : 0,
    presentValue: sector.totalPresentValue,
    gainLoss: sector.gainLoss,
    color: getSectorColor(index),
  }))

  chartData.sort((a, b) => b.value - a.value)

  const COLORS = ["#3b82f6", "#10b981", "#8b5cf6", "#f59e0b", "#ef4444", "#14b8a6", "#ec4899", "#6366f1"]

  // Calculate cumulative percentages for CSS conic-gradient
  let cumulativePercentage = 0
  const gradientStops = chartData
    .map((sector, index) => {
      const start = cumulativePercentage
      cumulativePercentage += sector.percentage
      return `${COLORS[index % COLORS.length]} ${start}% ${cumulativePercentage}%`
    })
    .join(", ")

  return (
    <Card className="w-full">
      <CardHeader>
        <CardTitle className="text-base sm:text-lg">Sector Allocation</CardTitle>
      </CardHeader>
      <CardContent className="p-3 sm:p-6">
        <div className="flex flex-col sm:flex-row items-center gap-4">
          <div className="relative flex-shrink-0">
            <div
              className="w-32 h-32 sm:w-40 sm:h-40 rounded-full"
              style={{
                background: `conic-gradient(${gradientStops})`,
              }}
            >
              <div className="absolute inset-4 bg-background rounded-full flex items-center justify-center">
                <div className="text-center">
                  <div className="text-xs sm:text-sm font-medium text-muted-foreground">Total</div>
                  <div className="text-sm sm:text-base font-bold">
                    {PortfolioUtils.formatCurrency(totalPortfolioValue)}
                  </div>
                </div>
              </div>
            </div>
          </div>

          <div className="flex-1 w-full min-w-0">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 max-h-32 sm:max-h-40 overflow-y-auto">
              {chartData.map((sector, index) => (
                <div
                  key={sector.name}
                  className="flex items-center gap-2 text-xs sm:text-sm p-2 rounded hover:bg-muted/50"
                >
                  <div
                    className="w-3 h-3 rounded-full flex-shrink-0"
                    style={{ backgroundColor: COLORS[index % COLORS.length] }}
                  />
                  <div className="flex-1 min-w-0">
                    <div className="truncate font-medium">{sector.name}</div>
                    <div className="flex items-center justify-between text-xs text-muted-foreground">
                      <span>{sector.percentage.toFixed(1)}%</span>
                      <span className={PortfolioUtils.getGainLossColorClass(sector.gainLoss)}>
                        {PortfolioUtils.formatCurrency(sector.gainLoss)}
                      </span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  )
}

function getSectorColor(index: number): string {
  const colors = ["#3b82f6", "#10b981", "#8b5cf6", "#f59e0b", "#ef4444", "#14b8a6", "#ec4899", "#6366f1"]
  return colors[index % colors.length]
}
