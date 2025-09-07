"use client"

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { TrendingUp, TrendingDown, Target } from "lucide-react"
import type { SectorSummary } from "@/types/portfolio"
import { PortfolioUtils } from "@/lib/portfolio-calculations"

interface SectorPerformanceProps {
  sectorSummaries: SectorSummary[]
  isLoading?: boolean
}

export function SectorPerformance({ sectorSummaries, isLoading = false }: SectorPerformanceProps) {
  if (isLoading) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>Sector Performance</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {Array.from({ length: 3 }).map((_, i) => (
              <div key={i} className="animate-pulse">
                <div className="h-12 bg-muted rounded"></div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    )
  }

  // Calculate performance metrics for each sector
  const sectorPerformance = sectorSummaries.map((sector) => ({
    ...sector,
    gainLossPercentage: sector.totalInvestment > 0 ? (sector.gainLoss / sector.totalInvestment) * 100 : 0,
  }))

  // Sort by performance (best to worst)
  const sortedByPerformance = [...sectorPerformance].sort((a, b) => b.gainLossPercentage - a.gainLossPercentage)

  const bestPerformer = sortedByPerformance[0]
  const worstPerformer = sortedByPerformance[sortedByPerformance.length - 1]

  // Calculate overall metrics
  const totalGainLoss = sectorSummaries.reduce((sum, sector) => sum + sector.gainLoss, 0)
  const totalInvestment = sectorSummaries.reduce((sum, sector) => sum + sector.totalInvestment, 0)
  const overallPerformance = totalInvestment > 0 ? (totalGainLoss / totalInvestment) * 100 : 0

  return (
    <div className="space-y-4">
      {/* Overall Performance */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Target className="h-5 w-5" />
            Overall Sector Performance
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid gap-4 md:grid-cols-3">
            <div className="text-center p-4 bg-muted/30 rounded-lg">
              <div className="text-sm text-muted-foreground">Total Investment</div>
              <div className="text-xl font-bold">{PortfolioUtils.formatCurrency(totalInvestment)}</div>
            </div>
            <div className="text-center p-4 bg-muted/30 rounded-lg">
              <div className="text-sm text-muted-foreground">Total Gain/Loss</div>
              <div className={`text-xl font-bold ${PortfolioUtils.getGainLossColorClass(totalGainLoss)}`}>
                {PortfolioUtils.formatCurrency(totalGainLoss)}
              </div>
            </div>
            <div className="text-center p-4 bg-muted/30 rounded-lg">
              <div className="text-sm text-muted-foreground">Overall Return</div>
              <div
                className={`text-xl font-bold flex items-center justify-center gap-1 ${PortfolioUtils.getGainLossColorClass(totalGainLoss)}`}
              >
                {totalGainLoss >= 0 ? <TrendingUp className="h-5 w-5" /> : <TrendingDown className="h-5 w-5" />}
                {PortfolioUtils.formatPercentage(overallPerformance)}
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Best and Worst Performers */}
      <div className="grid gap-4 md:grid-cols-2">
        <Card className="bg-green-50 dark:bg-green-950/20 border-green-200 dark:border-green-800">
          <CardHeader>
            <CardTitle className="text-green-700 dark:text-green-300 flex items-center gap-2">
              <TrendingUp className="h-5 w-5" />
              Best Performing Sector
            </CardTitle>
          </CardHeader>
          <CardContent>
            {bestPerformer ? (
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <span className="font-semibold text-lg">{bestPerformer.sector}</span>
                  <Badge variant="secondary">{bestPerformer.stocks.length} stocks</Badge>
                </div>
                <div className="text-green-600 dark:text-green-400 font-bold text-xl">
                  +{PortfolioUtils.formatPercentage(bestPerformer.gainLossPercentage)}
                </div>
                <div className="text-sm text-muted-foreground">
                  Gain: {PortfolioUtils.formatCurrency(bestPerformer.gainLoss)}
                </div>
                <div className="text-sm text-muted-foreground">
                  Investment: {PortfolioUtils.formatCurrency(bestPerformer.totalInvestment)}
                </div>
              </div>
            ) : (
              <div className="text-muted-foreground">No data available</div>
            )}
          </CardContent>
        </Card>

        <Card className="bg-red-50 dark:bg-red-950/20 border-red-200 dark:border-red-800">
          <CardHeader>
            <CardTitle className="text-red-700 dark:text-red-300 flex items-center gap-2">
              <TrendingDown className="h-5 w-5" />
              Worst Performing Sector
            </CardTitle>
          </CardHeader>
          <CardContent>
            {worstPerformer ? (
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <span className="font-semibold text-lg">{worstPerformer.sector}</span>
                  <Badge variant="secondary">{worstPerformer.stocks.length} stocks</Badge>
                </div>
                <div className="text-red-600 dark:text-red-400 font-bold text-xl">
                  {PortfolioUtils.formatPercentage(worstPerformer.gainLossPercentage)}
                </div>
                <div className="text-sm text-muted-foreground">
                  Loss: {PortfolioUtils.formatCurrency(worstPerformer.gainLoss)}
                </div>
                <div className="text-sm text-muted-foreground">
                  Investment: {PortfolioUtils.formatCurrency(worstPerformer.totalInvestment)}
                </div>
              </div>
            ) : (
              <div className="text-muted-foreground">No data available</div>
            )}
          </CardContent>
        </Card>
      </div>

      {/* All Sectors Performance List */}
      <Card>
        <CardHeader>
          <CardTitle>All Sectors Performance</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            {sortedByPerformance.map((sector, index) => (
              <div key={sector.sector} className="flex items-center justify-between p-3 rounded-lg border">
                <div className="flex items-center gap-3">
                  <div className="text-sm text-muted-foreground w-6">#{index + 1}</div>
                  <div>
                    <div className="font-medium">{sector.sector}</div>
                    <div className="text-sm text-muted-foreground">
                      {sector.stocks.length} stocks • {PortfolioUtils.formatCurrency(sector.totalInvestment)} invested
                    </div>
                  </div>
                </div>
                <div className="text-right">
                  <div className={`font-semibold ${PortfolioUtils.getGainLossColorClass(sector.gainLoss)}`}>
                    {PortfolioUtils.formatPercentage(sector.gainLossPercentage)}
                  </div>
                  <div className="text-sm text-muted-foreground">{PortfolioUtils.formatCurrency(sector.gainLoss)}</div>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
