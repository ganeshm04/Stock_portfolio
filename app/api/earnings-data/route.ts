import { type NextRequest, NextResponse } from "next/server"
import type { EarningsData } from "@/types/portfolio"
import { RateLimiter } from "@/lib/api-service"

// Mock Google Finance API integration
// In production, this would integrate with actual Google Finance scraping or unofficial API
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
    await new Promise((resolve) => setTimeout(resolve, 150 + Math.random() * 300))

    // Mock earnings data
    const earningsData: EarningsData[] = symbols.map((symbol: string) => {
      const mockData = getMockEarningsData(symbol)

      // Add some variation to P/E ratios
      const peVariation = (Math.random() - 0.5) * 2 // ±1 variation
      const adjustedPE = Math.max(5, mockData.peRatio + peVariation)

      return {
        symbol,
        peRatio: Math.round(adjustedPE * 10) / 10,
        latestEarnings: mockData.latestEarnings,
        marketCap: mockData.marketCap,
        timestamp: new Date(),
      }
    })

    return NextResponse.json({
      success: true,
      data: earningsData,
    })
  } catch (error) {
    console.error("Earnings data API error:", error)
    return NextResponse.json(
      {
        success: false,
        error: "Failed to fetch earnings data",
      },
      { status: 500 },
    )
  }
}

// Helper function to get mock earnings data for known symbols
function getMockEarningsData(symbol: string): Omit<EarningsData, "symbol" | "timestamp"> {
  const mockEarningsData: Record<string, Omit<EarningsData, "symbol" | "timestamp">> = {
    "RELIANCE.NS": {
      peRatio: 15.2,
      latestEarnings: "Q3 FY24: ₹18,951 Cr",
      marketCap: 18150000000000,
    },
    "TCS.NS": {
      peRatio: 28.5,
      latestEarnings: "Q3 FY24: ₹11,342 Cr",
      marketCap: 12500000000000,
    },
    "HDFCBANK.NS": {
      peRatio: 18.7,
      latestEarnings: "Q3 FY24: ₹16,511 Cr",
      marketCap: 11200000000000,
    },
    "INFY.NS": {
      peRatio: 24.3,
      latestEarnings: "Q3 FY24: ₹6,586 Cr",
      marketCap: 6150000000000,
    },
    "ITC.NS": {
      peRatio: 22.1,
      latestEarnings: "Q3 FY24: ₹4,917 Cr",
      marketCap: 5100000000000,
    },
    "BHARTIARTL.NS": {
      peRatio: 19.8,
      latestEarnings: "Q3 FY24: ₹3,593 Cr",
      marketCap: 5200000000000,
    },
    "ICICIBANK.NS": {
      peRatio: 16.5,
      latestEarnings: "Q3 FY24: ₹9,648 Cr",
      marketCap: 6900000000000,
    },
    "HINDUNILVR.NS": {
      peRatio: 58.2,
      latestEarnings: "Q3 FY24: ₹2,612 Cr",
      marketCap: 6050000000000,
    },
  }

  return (
    mockEarningsData[symbol] || {
      peRatio: 15 + Math.random() * 30,
      latestEarnings: "Q3 FY24: ₹" + Math.floor(Math.random() * 10000) + " Cr",
      marketCap: Math.floor(Math.random() * 10000000000000),
    }
  )
}
