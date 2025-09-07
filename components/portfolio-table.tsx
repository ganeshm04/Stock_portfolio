"use client"

import { useState, useMemo, useCallback, memo } from "react"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { ArrowUpDown, ArrowUp, ArrowDown, TrendingUp, TrendingDown } from "lucide-react"
import type { Stock } from "@/types/portfolio"
import { PortfolioUtils } from "@/lib/portfolio-calculations"
import { AnimatedValue } from "./animated-value"

interface PortfolioTableProps {
  stocks: Stock[]
  isLoading?: boolean
  changedStocks?: Set<string>
}

type SortField = keyof Stock | "gainLossPercentage"
type SortDirection = "asc" | "desc"

const TableRowMemo = memo(function TableRowMemo({
  stock,
  previousStock,
  isChanged,
}: {
  stock: Stock
  previousStock?: Stock
  isChanged: boolean
}) {
  return (
    <TableRow
      className={`hover:bg-muted/30 transition-colors ${isChanged ? "bg-yellow-50 dark:bg-yellow-900/10" : ""}`}
    >
      <TableCell>
        <div>
          <div className="font-medium text-foreground">{stock.particulars}</div>
          <div className="text-xs text-muted-foreground">{stock.symbol}</div>
        </div>
      </TableCell>
      <TableCell className="text-right font-mono">{PortfolioUtils.formatCurrency(stock.purchasePrice)}</TableCell>
      <TableCell className="text-right font-mono">{stock.quantity.toLocaleString()}</TableCell>
      <TableCell className="text-right font-mono">{PortfolioUtils.formatCurrency(stock.investment)}</TableCell>
      <TableCell className="text-right">
        <Badge variant="outline" className="font-mono">
          {stock.portfolioPercentage.toFixed(1)}%
        </Badge>
      </TableCell>
      <TableCell className="text-center">
        <Badge
          variant={stock.exchange === "NSE" ? "default" : "secondary"}
          className="text-foreground bg-muted border-border"
        >
          {stock.exchange}
        </Badge>
      </TableCell>
      <TableCell className="text-right">
        <AnimatedValue
          value={stock.cmp}
          previousValue={previousStock?.cmp}
          formatter={PortfolioUtils.formatCurrency}
          className="font-mono font-medium"
          showTrend={true}
          isChanged={isChanged}
        />
        {stock.dayChange !== undefined && (
          <div
            className={`text-xs ${PortfolioUtils.getGainLossColorClass(stock.dayChange)} flex items-center justify-end gap-1`}
          >
            {stock.dayChange >= 0 ? <TrendingUp className="h-3 w-3" /> : <TrendingDown className="h-3 w-3" />}
            {PortfolioUtils.formatPercentage(stock.dayChangePercentage || 0, 2)}
          </div>
        )}
      </TableCell>
      <TableCell className="text-right">
        <AnimatedValue
          value={stock.presentValue}
          previousValue={previousStock?.presentValue}
          formatter={PortfolioUtils.formatCurrency}
          className="font-mono font-medium"
          isChanged={isChanged}
        />
      </TableCell>
      <TableCell className="text-right">
        <div className={`flex items-center gap-1 ${PortfolioUtils.getGainLossColorClass(stock.gainLoss)} font-medium`}>
          {stock.gainLoss >= 0 ? <TrendingUp className="h-4 w-4" /> : <TrendingDown className="h-4 w-4" />}
          <div className="text-right">
            <AnimatedValue
              value={stock.gainLoss}
              previousValue={previousStock?.gainLoss}
              formatter={PortfolioUtils.formatCurrency}
              isChanged={isChanged}
            />
            <div className="text-xs opacity-75">{PortfolioUtils.formatPercentage(stock.gainLossPercentage)}</div>
          </div>
        </div>
      </TableCell>
      <TableCell className="text-right font-mono">{stock.peRatio.toFixed(1)}</TableCell>
      <TableCell>
        <div className="text-sm">{stock.latestEarnings}</div>
        {stock.marketCap && (
          <div className="text-xs text-muted-foreground">MCap: {PortfolioUtils.formatLargeNumber(stock.marketCap)}</div>
        )}
      </TableCell>
    </TableRow>
  )
})

export const PortfolioTable = memo(function PortfolioTable({
  stocks,
  isLoading = false,
  changedStocks = new Set(),
}: PortfolioTableProps) {
  const [sortField, setSortField] = useState<SortField>("particulars")
  const [sortDirection, setSortDirection] = useState<SortDirection>("asc")

  const previousStocksMap = useMemo(() => {
    const map = new Map<string, Stock>()
    stocks.forEach((stock) => map.set(stock.id, stock))
    return map
  }, [stocks])

  const sortedStocks = useMemo(() => {
    if (!stocks.length) return []

    return [...stocks].sort((a, b) => {
      let aValue: any = a[sortField as keyof Stock]
      let bValue: any = b[sortField as keyof Stock]

      // Handle special cases
      if (sortField === "gainLossPercentage") {
        aValue = a.gainLossPercentage
        bValue = b.gainLossPercentage
      }

      // Handle different data types
      if (typeof aValue === "string" && typeof bValue === "string") {
        aValue = aValue.toLowerCase()
        bValue = bValue.toLowerCase()
      }

      if (aValue < bValue) return sortDirection === "asc" ? -1 : 1
      if (aValue > bValue) return sortDirection === "asc" ? 1 : -1
      return 0
    })
  }, [stocks, sortField, sortDirection])

  const handleSort = useCallback((field: SortField) => {
    setSortField((prevField) => {
      if (prevField === field) {
        setSortDirection((prevDirection) => (prevDirection === "asc" ? "desc" : "asc"))
        return field
      } else {
        setSortDirection("asc")
        return field
      }
    })
  }, [])

  const getSortIcon = useCallback(
    (field: SortField) => {
      if (sortField !== field) {
        return <ArrowUpDown className="h-4 w-4" />
      }
      return sortDirection === "asc" ? <ArrowUp className="h-4 w-4" /> : <ArrowDown className="h-4 w-4" />
    },
    [sortField, sortDirection],
  )

  const getPreviousStock = useCallback(
    (stockId: string) => {
      return previousStocksMap.get(stockId)
    },
    [previousStocksMap],
  )

  if (isLoading) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>Portfolio Holdings</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex items-center justify-center h-64">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
          </div>
        </CardContent>
      </Card>
    )
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center justify-between">
          Portfolio Holdings
          <Badge variant="secondary" className="text-xs">
            {stocks.length} stocks
          </Badge>
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div className="rounded-md border overflow-hidden">
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow className="bg-muted/50">
                  <TableHead className="min-w-[200px]">
                    <Button
                      variant="ghost"
                      size="sm"
                      className="h-auto p-0 font-semibold"
                      onClick={() => handleSort("particulars")}
                    >
                      Particulars
                      {getSortIcon("particulars")}
                    </Button>
                  </TableHead>
                  <TableHead className="text-right min-w-[100px]">
                    <Button
                      variant="ghost"
                      size="sm"
                      className="h-auto p-0 font-semibold"
                      onClick={() => handleSort("purchasePrice")}
                    >
                      Purchase Price
                      {getSortIcon("purchasePrice")}
                    </Button>
                  </TableHead>
                  <TableHead className="text-right min-w-[80px]">
                    <Button
                      variant="ghost"
                      size="sm"
                      className="h-auto p-0 font-semibold"
                      onClick={() => handleSort("quantity")}
                    >
                      Qty
                      {getSortIcon("quantity")}
                    </Button>
                  </TableHead>
                  <TableHead className="text-right min-w-[120px]">
                    <Button
                      variant="ghost"
                      size="sm"
                      className="h-auto p-0 font-semibold"
                      onClick={() => handleSort("investment")}
                    >
                      Investment
                      {getSortIcon("investment")}
                    </Button>
                  </TableHead>
                  <TableHead className="text-right min-w-[100px]">
                    <Button
                      variant="ghost"
                      size="sm"
                      className="h-auto p-0 font-semibold"
                      onClick={() => handleSort("portfolioPercentage")}
                    >
                      Portfolio %{getSortIcon("portfolioPercentage")}
                    </Button>
                  </TableHead>
                  <TableHead className="text-center min-w-[80px]">
                    <Button
                      variant="ghost"
                      size="sm"
                      className="h-auto p-0 font-semibold"
                      onClick={() => handleSort("exchange")}
                    >
                      Exchange
                      {getSortIcon("exchange")}
                    </Button>
                  </TableHead>
                  <TableHead className="text-right min-w-[100px]">
                    <Button
                      variant="ghost"
                      size="sm"
                      className="h-auto p-0 font-semibold"
                      onClick={() => handleSort("cmp")}
                    >
                      CMP
                      {getSortIcon("cmp")}
                    </Button>
                  </TableHead>
                  <TableHead className="text-right min-w-[120px]">
                    <Button
                      variant="ghost"
                      size="sm"
                      className="h-auto p-0 font-semibold"
                      onClick={() => handleSort("presentValue")}
                    >
                      Present Value
                      {getSortIcon("presentValue")}
                    </Button>
                  </TableHead>
                  <TableHead className="text-right min-w-[140px]">
                    <Button
                      variant="ghost"
                      size="sm"
                      className="h-auto p-0 font-semibold"
                      onClick={() => handleSort("gainLoss")}
                    >
                      Gain/Loss
                      {getSortIcon("gainLoss")}
                    </Button>
                  </TableHead>
                  <TableHead className="text-right min-w-[80px]">
                    <Button
                      variant="ghost"
                      size="sm"
                      className="h-auto p-0 font-semibold"
                      onClick={() => handleSort("peRatio")}
                    >
                      P/E Ratio
                      {getSortIcon("peRatio")}
                    </Button>
                  </TableHead>
                  <TableHead className="min-w-[150px]">
                    <Button
                      variant="ghost"
                      size="sm"
                      className="h-auto p-0 font-semibold"
                      onClick={() => handleSort("latestEarnings")}
                    >
                      Latest Earnings
                      {getSortIcon("latestEarnings")}
                    </Button>
                  </TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {sortedStocks.map((stock) => (
                  <TableRowMemo
                    key={stock.id}
                    stock={stock}
                    previousStock={getPreviousStock(stock.id)}
                    isChanged={changedStocks.has(stock.id)}
                  />
                ))}
              </TableBody>
            </Table>
          </div>
        </div>
      </CardContent>
    </Card>
  )
})
