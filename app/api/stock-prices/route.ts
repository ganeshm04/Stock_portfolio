import { type NextRequest, NextResponse } from "next/server"
import type { PriceUpdate } from "@/types/portfolio"
import { RateLimiter } from "@/lib/api-service"

// Mock Yahoo Finance API integration
// In production, this would integrate with actual Yahoo Finance scraping or unofficial API
export async function POST(request: NextRequest) {
  try {
    // Rate limiting
    const clientId = request.headers.get("x-forwarded-for") || "default"
    if (!RateLimiter.canMakeRequest(clientId)) {
      return NextResponse.json(
        {
          success: false,
          error: "Rate limit exceeded. Please try again later.",
        },
        { status: 429 },
      )
    }

    const { symbols } = await request.json()

    if (!symbols || !Array.isArray(symbols)) {
      return NextResponse.json(
        {
          success: false,
          error: "Invalid symbols array",
        },
        { status: 400 },
      )
    }

    // Simulate API delay
    await new Promise((resolve) => setTimeout(resolve, 100 + Math.random() * 200))

    // Mock price updates with realistic variations
    const priceUpdates: PriceUpdate[] = symbols.map((symbol: string) => {
      // Simulate realistic price movements
      const basePrice = getBasePriceForSymbol(symbol)
      const changePercentage = (Math.random() - 0.5) * 4 // -2% to +2%
      const newPrice = basePrice * (1 + changePercentage / 100)
      const dayChange = newPrice - basePrice
      const volume = Math.floor(Math.random() * 5000000) + 500000 // 0.5M to 5.5M

      return {
        symbol,
        cmp: Math.round(newPrice * 100) / 100,
        dayChange: Math.round(dayChange * 100) / 100,
        dayChangePercentage: Math.round(changePercentage * 100) / 100,
        volume,
        timestamp: new Date(),
      }
    })

    return NextResponse.json({
      success: true,
      data: priceUpdates,
    })
  } catch (error) {
    console.error("Stock prices API error:", error)
    return NextResponse.json(
      {
        success: false,
        error: "Failed to fetch stock prices",
      },
      { status: 500 },
    )
  }
}

// Helper function to get base prices for known symbols
function getBasePriceForSymbol(symbol: string): number {
  const basePrices: Record<string, number> = {
    "RELIANCE.NS": 2680.5,
    "TCS.NS": 3450.75,
    "HDFCBANK.NS": 1520.25,
    "INFY.NS": 1485.6,
    "ITC.NS": 412.3,
    "BHARTIARTL.NS": 895.75,
    "ICICIBANK.NS": 985.4,
    "HINDUNILVR.NS": 2580.9,
  }

  return basePrices[symbol] || 1000 + Math.random() * 2000 // Default random price
}
