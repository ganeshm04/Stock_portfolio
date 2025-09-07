export interface Stock {
  id: string
  particulars: string // Stock Name
  symbol: string // Stock symbol (e.g., RELIANCE.NS)
  purchasePrice: number
  quantity: number
  investment: number // Purchase Price × Qty
  portfolioPercentage: number // Proportional weight in portfolio
  exchange: "NSE" | "BSE"
  cmp: number // Current Market Price from Yahoo Finance
  presentValue: number // CMP × Qty
  gainLoss: number // Present Value - Investment
  gainLossPercentage: number // (Gain/Loss / Investment) * 100
  peRatio: number // P/E Ratio from Google Finance
  latestEarnings: string // Latest Earnings from Google Finance
  sector: string
  marketCap?: number // Market capitalization
  dayChange?: number // Day's change in price
  dayChangePercentage?: number // Day's change percentage
  volume?: number // Trading volume
  lastUpdated: Date
}

export interface SectorSummary {
  sector: string
  totalInvestment: number
  totalPresentValue: number
  gainLoss: number
  stocks: Stock[]
}

export interface PortfolioData {
  stocks: Stock[]
  sectorSummaries: SectorSummary[]
  metrics: PortfolioMetrics
  lastUpdated: Date
}

export interface ApiResponse<T> {
  success: boolean
  data?: T
  error?: string
}

export enum Exchange {
  NSE = "NSE",
  BSE = "BSE",
}

export enum Sector {
  TECHNOLOGY = "Technology",
  FINANCIALS = "Financials",
  ENERGY = "Energy",
  CONSUMER_GOODS = "Consumer Goods",
  HEALTHCARE = "Healthcare",
  TELECOMMUNICATIONS = "Telecommunications",
  INDUSTRIALS = "Industrials",
  MATERIALS = "Materials",
  UTILITIES = "Utilities",
  REAL_ESTATE = "Real Estate",
}

export interface Stock {
  id: string
  particulars: string // Stock Name
  symbol: string // Stock symbol (e.g., RELIANCE.NS)
  purchasePrice: number
  quantity: number
  investment: number // Purchase Price × Qty
  portfolioPercentage: number // Proportional weight in portfolio
  exchange: Exchange
  cmp: number // Current Market Price from Yahoo Finance
  presentValue: number // CMP × Qty
  gainLoss: number // Present Value - Investment
  gainLossPercentage: number // (Gain/Loss / Investment) * 100
  peRatio: number // P/E Ratio from Google Finance
  latestEarnings: string // Latest Earnings from Google Finance
  sector: Sector
  marketCap?: number // Market capitalization
  dayChange?: number // Day's change in price
  dayChangePercentage?: number // Day's change percentage
  volume?: number // Trading volume
  lastUpdated: Date
}

export interface PortfolioMetrics {
  totalInvestment: number
  totalPresentValue: number
  totalGainLoss: number
  totalGainLossPercentage: number
  bestPerformer: Stock | null
  worstPerformer: Stock | null
  topSector: SectorSummary | null
  diversificationScore: number // 0-100 based on sector distribution
}

export interface PortfolioData {
  stocks: Stock[]
  sectorSummaries: SectorSummary[]
  metrics: PortfolioMetrics
  lastUpdated: Date
}

export interface StockValidation {
  isValid: boolean
  errors: string[]
}

export interface PriceUpdate {
  symbol: string
  cmp: number
  dayChange: number
  dayChangePercentage: number
  volume: number
  timestamp: Date
}

export interface EarningsData {
  symbol: string
  peRatio: number
  latestEarnings: string
  marketCap: number
  timestamp: Date
}
