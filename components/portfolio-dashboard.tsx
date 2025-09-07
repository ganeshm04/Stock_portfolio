"use client"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { AlertCircle, Table, PieChart, BarChart3 } from "lucide-react"
import { PortfolioSummary } from "./portfolio-summary"
import { RealTimeIndicator } from "./real-time-indicator"
import { SectorOverview } from "./sector-overview"
import { SectorPerformance } from "./sector-performance"
import { ErrorBoundary } from "./error-boundary"
import { PortfolioTable } from "./portfolio-table"
import { SectorChart } from "./sector-chart"
import { usePortfolioData } from "@/hooks/use-portfolio-data"
import { usePerformanceMonitor } from "@/lib/performance-monitor"

export function PortfolioDashboard() {
  const {
    portfolioData,
    isLoading,
    error,
    lastUpdated,
    refreshData,
    isRefreshing,
    connectionStatus,
    pauseUpdates,
    resumeUpdates,
    isPaused,
    retryCount,
    changedStocks,
  } = usePortfolioData(true, 15000)

  const { startRender, endRender } = usePerformanceMonitor("PortfolioDashboard")

  const handleRefresh = async () => {
    const timer = startRender()
    try {
      await refreshData()
    } finally {
      endRender(timer)
    }
  }

  return (
    <ErrorBoundary>
      <div className="container mx-auto p-4 sm:p-6 space-y-4 sm:space-y-6 max-w-full overflow-x-hidden">
        {/* Header */}
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
          <div className="min-w-0 flex-1">
            <h1 className="text-2xl sm:text-3xl font-bold text-balance">Stock Portfolio</h1>
            <p className="text-sm sm:text-base text-muted-foreground">Real-time investment tracking and analytics</p>
          </div>
          <div className="w-full sm:w-auto overflow-x-auto">
            <RealTimeIndicator
              connectionStatus={connectionStatus}
              isPaused={isPaused}
              isRefreshing={isRefreshing}
              lastUpdated={lastUpdated}
              retryCount={retryCount}
              onPause={pauseUpdates}
              onResume={resumeUpdates}
              onRefresh={handleRefresh}
            />
          </div>
        </div>

        {/* Error Alert */}
        {error && (
          <Card className="border-destructive bg-destructive/5">
            <CardContent className="pt-6">
              <div className="flex items-center gap-2 text-destructive">
                <AlertCircle className="h-4 w-4 flex-shrink-0" />
                <span className="text-sm font-medium break-words">{error}</span>
              </div>
            </CardContent>
          </Card>
        )}

        {/* Portfolio Summary */}
        {portfolioData && (
          <ErrorBoundary>
            <PortfolioSummary metrics={portfolioData.metrics} isLoading={isLoading} />
          </ErrorBoundary>
        )}

        {/* Auto-refresh indicator */}
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2">
          <Badge variant="outline" className="text-xs w-fit">
            <div className="w-2 h-2 bg-green-500 rounded-full mr-2 animate-pulse"></div>
            Live Updates Every 15s
          </Badge>
          {portfolioData && (
            <div className="text-sm text-muted-foreground break-words">
              Total Portfolio Value:{" "}
              <span className="font-semibold text-foreground">
                {portfolioData.metrics.totalPresentValue.toLocaleString("en-IN", {
                  style: "currency",
                  currency: "INR",
                })}
              </span>
            </div>
          )}
        </div>

        {portfolioData && (
          <Tabs defaultValue="holdings" className="space-y-4">
            <div className="overflow-x-auto">
              <TabsList className="grid w-full grid-cols-4 min-w-[400px]">
                <TabsTrigger value="holdings" className="flex items-center gap-1 sm:gap-2 text-xs sm:text-sm">
                  <Table className="h-3 w-3 sm:h-4 sm:w-4" />
                  <span className="hidden sm:inline">Holdings</span>
                  <span className="sm:hidden">Hold</span>
                </TabsTrigger>
                <TabsTrigger value="sectors" className="flex items-center gap-1 sm:gap-2 text-xs sm:text-sm">
                  <PieChart className="h-3 w-3 sm:h-4 sm:w-4" />
                  <span className="hidden sm:inline">Sectors</span>
                  <span className="sm:hidden">Sect</span>
                </TabsTrigger>
                <TabsTrigger value="allocation" className="flex items-center gap-1 sm:gap-2 text-xs sm:text-sm">
                  <BarChart3 className="h-3 w-3 sm:h-4 sm:w-4" />
                  <span className="hidden sm:inline">Allocation</span>
                  <span className="sm:hidden">Alloc</span>
                </TabsTrigger>
                <TabsTrigger value="performance" className="flex items-center gap-1 sm:gap-2 text-xs sm:text-sm">
                  <BarChart3 className="h-3 w-3 sm:h-4 sm:w-4" />
                  <span className="hidden sm:inline">Performance</span>
                  <span className="sm:hidden">Perf</span>
                </TabsTrigger>
              </TabsList>
            </div>

            <TabsContent value="holdings" className="space-y-4">
              <ErrorBoundary>
                <PortfolioTable stocks={portfolioData.stocks} isLoading={isLoading} changedStocks={changedStocks} />
              </ErrorBoundary>
            </TabsContent>

            <TabsContent value="sectors" className="space-y-4">
              <ErrorBoundary>
                <SectorOverview
                  sectorSummaries={portfolioData.sectorSummaries}
                  totalPortfolioValue={portfolioData.metrics.totalInvestment}
                  isLoading={isLoading}
                  changedStocks={changedStocks}
                />
              </ErrorBoundary>
            </TabsContent>

            <TabsContent value="allocation" className="space-y-4">
              <ErrorBoundary>
                <div className="grid gap-4 lg:grid-cols-2">
                  <SectorChart
                    sectorSummaries={portfolioData.sectorSummaries}
                    totalPortfolioValue={portfolioData.metrics.totalPresentValue}
                    isLoading={isLoading}
                  />
                  <Card>
                    <CardHeader>
                      <CardTitle className="text-base sm:text-lg">Diversification Insights</CardTitle>
                    </CardHeader>
                    <CardContent>
                      <div className="space-y-4">
                        <div className="flex items-center justify-between">
                          <span className="text-sm">Diversification Score</span>
                          <Badge variant={portfolioData.metrics.diversificationScore >= 70 ? "default" : "secondary"}>
                            {portfolioData.metrics.diversificationScore}/100
                          </Badge>
                        </div>
                        <div className="text-sm text-muted-foreground">
                          {portfolioData.metrics.diversificationScore >= 80 &&
                            "Excellent diversification across sectors"}
                          {portfolioData.metrics.diversificationScore >= 60 &&
                            portfolioData.metrics.diversificationScore < 80 &&
                            "Good sector diversification"}
                          {portfolioData.metrics.diversificationScore >= 40 &&
                            portfolioData.metrics.diversificationScore < 60 &&
                            "Moderate diversification - consider spreading investments"}
                          {portfolioData.metrics.diversificationScore < 40 &&
                            "Low diversification - high concentration risk"}
                        </div>
                        <div className="pt-2 border-t">
                          <div className="text-sm space-y-1">
                            <div>Sectors: {portfolioData.sectorSummaries.length}</div>
                            <div className="break-words">
                              Largest sector: {portfolioData.metrics.topSector?.sector || "N/A"}
                            </div>
                          </div>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                </div>
              </ErrorBoundary>
            </TabsContent>

            <TabsContent value="performance" className="space-y-4">
              <ErrorBoundary>
                <SectorPerformance sectorSummaries={portfolioData.sectorSummaries} isLoading={isLoading} />
              </ErrorBoundary>
            </TabsContent>
          </Tabs>
        )}

        {/* Performance Indicators */}
        {portfolioData && (
          <div className="grid gap-4 sm:grid-cols-2">
            <Card>
              <CardHeader>
                <CardTitle className="text-base sm:text-lg">Best Performer</CardTitle>
              </CardHeader>
              <CardContent>
                {portfolioData.metrics.bestPerformer ? (
                  <div className="space-y-2">
                    <div className="font-semibold text-sm sm:text-base break-words">
                      {portfolioData.metrics.bestPerformer.particulars}
                    </div>
                    <div className="text-green-600 dark:text-green-400 font-medium">
                      +{portfolioData.metrics.bestPerformer.gainLossPercentage.toFixed(2)}%
                    </div>
                    <div className="text-xs sm:text-sm text-muted-foreground break-words">
                      Gain:{" "}
                      {portfolioData.metrics.bestPerformer.gainLoss.toLocaleString("en-IN", {
                        style: "currency",
                        currency: "INR",
                      })}
                    </div>
                  </div>
                ) : (
                  <div className="text-muted-foreground">No data available</div>
                )}
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="text-base sm:text-lg">Worst Performer</CardTitle>
              </CardHeader>
              <CardContent>
                {portfolioData.metrics.worstPerformer ? (
                  <div className="space-y-2">
                    <div className="font-semibold text-sm sm:text-base break-words">
                      {portfolioData.metrics.worstPerformer.particulars}
                    </div>
                    <div className="text-red-600 dark:text-red-400 font-medium">
                      {portfolioData.metrics.worstPerformer.gainLossPercentage.toFixed(2)}%
                    </div>
                    <div className="text-xs sm:text-sm text-muted-foreground break-words">
                      Loss:{" "}
                      {portfolioData.metrics.worstPerformer.gainLoss.toLocaleString("en-IN", {
                        style: "currency",
                        currency: "INR",
                      })}
                    </div>
                  </div>
                ) : (
                  <div className="text-muted-foreground">No data available</div>
                )}
              </CardContent>
            </Card>
          </div>
        )}
      </div>
    </ErrorBoundary>
  )
}
