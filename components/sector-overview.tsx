"use client"

import { useState } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/components/ui/collapsible"
import { ChevronDown, ChevronRight, TrendingUp, TrendingDown, PieChart } from "lucide-react"
import type { SectorSummary, Stock } from "@/types/portfolio"
import { PortfolioUtils } from "@/lib/portfolio-calculations"
import { AnimatedValue } from "./animated-value"

interface SectorOverviewProps {
  sectorSummaries: SectorSummary[]
  totalPortfolioValue: number
  isLoading?: boolean
  changedStocks?: Set<string>
}

export function SectorOverview({
  sectorSummaries,
  totalPortfolioValue,
  isLoading = false,
  changedStocks = new Set(),
}: SectorOverviewProps) {
  const [expandedSectors, setExpandedSectors] = useState<Set<string>>(new Set())

  const toggleSector = (sector: string) => {
    const newExpanded = new Set(expandedSectors)
    if (newExpanded.has(sector)) {
      newExpanded.delete(sector)
    } else {
      newExpanded.add(sector)
    }
    setExpandedSectors(newExpanded)
  }

  const getSectorIcon = (sector: string) => {
    return <PieChart className="h-4 w-4" />
  }

  const getSectorColor = (index: number) => {
    const colors = [
      "bg-blue-500",
      "bg-green-500",
      "bg-purple-500",
      "bg-orange-500",
      "bg-red-500",
      "bg-teal-500",
      "bg-pink-500",
      "bg-indigo-500",
    ]
    return colors[index % colors.length]
  }

  if (isLoading) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>Sector Analysis</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {Array.from({ length: 4 }).map((_, i) => (
              <div key={i} className="animate-pulse">
                <div className="h-16 bg-muted rounded"></div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    )
  }

  const sortedSectors = [...sectorSummaries].sort((a, b) => b.totalInvestment - a.totalInvestment)

  return (
    <Card className="w-full">
      <CardHeader>
        <CardTitle className="flex items-center justify-between text-base sm:text-lg">
          Sector Analysis
          <Badge variant="secondary" className="text-xs">
            {sectorSummaries.length} sectors
          </Badge>
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-3 p-3 sm:p-6">
        {sortedSectors.map((sector, index) => {
          const sectorPercentage = totalPortfolioValue > 0 ? (sector.totalInvestment / totalPortfolioValue) * 100 : 0
          const gainLossPercentage = sector.totalInvestment > 0 ? (sector.gainLoss / sector.totalInvestment) * 100 : 0
          const isExpanded = expandedSectors.has(sector.sector)
          const hasChangedStocks = sector.stocks.some((stock) => changedStocks.has(stock.id))

          return (
            <Collapsible key={sector.sector} open={isExpanded} onOpenChange={() => toggleSector(sector.sector)}>
              <Card
                className={`transition-all duration-200 ${hasChangedStocks ? "ring-2 ring-yellow-400 ring-opacity-50" : ""}`}
              >
                <CollapsibleTrigger asChild>
                  <CardHeader className="cursor-pointer hover:bg-muted/50 transition-colors p-3 sm:p-6">
                    <div className="flex items-start justify-between gap-2">
                      <div className="flex items-start gap-2 sm:gap-3 flex-1 min-w-0">
                        <div className={`w-3 h-3 rounded-full flex-shrink-0 mt-1 ${getSectorColor(index)}`}></div>
                        <div className="flex-1 min-w-0">
                          <CardTitle className="text-sm sm:text-lg flex items-center gap-2 flex-wrap">
                            {getSectorIcon(sector.sector)}
                            <span className="truncate">{sector.sector}</span>
                            <Badge variant="outline" className="text-xs whitespace-nowrap">
                              {sector.stocks.length} stocks
                            </Badge>
                          </CardTitle>
                          <div className="text-xs sm:text-sm text-muted-foreground">
                            {sectorPercentage.toFixed(1)}% of portfolio
                          </div>
                        </div>
                      </div>

                      <div className="flex flex-col sm:flex-row items-end sm:items-center gap-2 sm:gap-4 flex-shrink-0">
                        <div className="text-right">
                          <div className="font-semibold text-sm sm:text-base">
                            {PortfolioUtils.formatCurrency(sector.totalPresentValue)}
                          </div>
                          <div
                            className={`text-xs sm:text-sm flex items-center gap-1 ${PortfolioUtils.getGainLossColorClass(sector.gainLoss)}`}
                          >
                            {sector.gainLoss >= 0 ? (
                              <TrendingUp className="h-3 w-3" />
                            ) : (
                              <TrendingDown className="h-3 w-3" />
                            )}
                            <span className="whitespace-nowrap">
                              {PortfolioUtils.formatPercentage(gainLossPercentage)}
                            </span>
                          </div>
                        </div>

                        <Button variant="ghost" size="sm" className="p-1 flex-shrink-0">
                          {isExpanded ? <ChevronDown className="h-4 w-4" /> : <ChevronRight className="h-4 w-4" />}
                        </Button>
                      </div>
                    </div>
                  </CardHeader>
                </CollapsibleTrigger>

                <CollapsibleContent>
                  <CardContent className="pt-0 p-3 sm:p-6">
                    <div className="grid gap-3 grid-cols-1 sm:grid-cols-3 mb-4">
                      <div className="text-center p-3 bg-muted/30 rounded-lg">
                        <div className="text-xs sm:text-sm text-muted-foreground">Investment</div>
                        <div className="font-semibold text-sm sm:text-base">
                          {PortfolioUtils.formatCurrency(sector.totalInvestment)}
                        </div>
                      </div>
                      <div className="text-center p-3 bg-muted/30 rounded-lg">
                        <div className="text-xs sm:text-sm text-muted-foreground">Current Value</div>
                        <div className="font-semibold text-sm sm:text-base">
                          {PortfolioUtils.formatCurrency(sector.totalPresentValue)}
                        </div>
                      </div>
                      <div
                        className={`text-center p-3 rounded-lg ${PortfolioUtils.getGainLossBgColorClass(sector.gainLoss)}`}
                      >
                        <div className="text-xs sm:text-sm text-muted-foreground">Gain/Loss</div>
                        <div
                          className={`font-semibold text-sm sm:text-base ${PortfolioUtils.getGainLossColorClass(sector.gainLoss)}`}
                        >
                          {PortfolioUtils.formatCurrency(sector.gainLoss)}
                        </div>
                      </div>
                    </div>

                    <SectorStocksList stocks={sector.stocks} changedStocks={changedStocks} />
                  </CardContent>
                </CollapsibleContent>
              </Card>
            </Collapsible>
          )
        })}
      </CardContent>
    </Card>
  )
}

interface SectorStocksListProps {
  stocks: Stock[]
  changedStocks: Set<string>
}

function SectorStocksList({ stocks, changedStocks }: SectorStocksListProps) {
  const sortedStocks = [...stocks].sort((a, b) => b.presentValue - a.presentValue)

  return (
    <div className="space-y-2">
      <div className="text-xs sm:text-sm font-medium text-muted-foreground mb-2">Holdings in this sector:</div>
      {sortedStocks.map((stock) => {
        const isChanged = changedStocks.has(stock.id)

        return (
          <div
            key={stock.id}
            className={`flex items-start sm:items-center justify-between p-3 rounded-lg border transition-all gap-2 ${
              isChanged
                ? "bg-yellow-50 dark:bg-yellow-900/10 border-yellow-200 dark:border-yellow-800"
                : "bg-card hover:bg-muted/30"
            }`}
          >
            <div className="flex-1 min-w-0">
              <div className="font-medium text-sm sm:text-base truncate">{stock.particulars}</div>
              <div className="text-xs sm:text-sm text-muted-foreground">
                {stock.quantity} shares @ {PortfolioUtils.formatCurrency(stock.cmp)}
              </div>
            </div>

            <div className="text-right flex-shrink-0">
              <AnimatedValue
                value={stock.presentValue}
                formatter={PortfolioUtils.formatCurrency}
                className="font-semibold text-sm sm:text-base"
                isChanged={isChanged}
              />
              <div
                className={`text-xs sm:text-sm flex items-center gap-1 justify-end ${PortfolioUtils.getGainLossColorClass(stock.gainLoss)}`}
              >
                {stock.gainLoss >= 0 ? <TrendingUp className="h-3 w-3" /> : <TrendingDown className="h-3 w-3" />}
                <span className="whitespace-nowrap">{PortfolioUtils.formatPercentage(stock.gainLossPercentage)}</span>
              </div>
            </div>
          </div>
        )
      })}
    </div>
  )
}
