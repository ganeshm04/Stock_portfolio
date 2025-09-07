# Dynamic Stock Portfolio Dashboard

A modern, real-time portfolio management dashboard built with Next.js, TypeScript, and Tailwind CSS. Track your investments with live market data, sector analysis, and comprehensive performance metrics.



## Features

### 📊 **Real-time Portfolio Tracking**
- Live stock price updates every 15 seconds
- Automatic gain/loss calculations
- Color-coded performance indicators
- Connection status monitoring with pause/resume functionality

### 📈 **Comprehensive Analytics**
- Portfolio diversification scoring
- Sector-wise performance analysis
- Interactive pie charts for allocation visualization
- Total portfolio value and performance metrics

### 📱 **Responsive Design**
- Mobile-first responsive layout
- Optimized for tablets and desktop
- Horizontal scrolling for complex tables
- Touch-friendly interface

### 🎯 **Advanced Features**
- Sortable portfolio table with all key metrics
- Animated value changes with visual indicators
- Error handling with graceful fallbacks
- Performance monitoring and optimization

## Technology Stack

- **Frontend**: Next.js 14, React 18, TypeScript
- **Styling**: Tailwind CSS v4, Custom CSS Properties
- **Charts**: Custom chart components with responsive design
- **API**: Next.js API Routes with mock financial data
- **Performance**: React.memo, useMemo, lazy loading
- **Accessibility**: WCAG AA compliant with proper contrast ratios

## Quick Start

### Prerequisites

- Node.js 18+ 
- npm or yarn package manager

### Installation

1. **Clone or download the project**
   \`\`\`bash
   # If using GitHub integration
   git clone <https://github.com/ganeshm04/Stock_portfolio>
   cd stock-dashboard
   


2. **Install dependencies**
   \`\`\`bash
   npm install
   # or
   yarn install
   \`\`\`

3. **Start development server**
   \`\`\`bash
   npm run dev
   # or
   yarn dev
   \`\`\`

4. **Open in browser**
   \`\`\`
   http://localhost:3000
   \`\`\`

### Alternative Setup (Recommended)

Use the **shadcn CLI** for automatic setup:

\`\`\`bash
npx create-next-app@latest my-portfolio --typescript --tailwind --eslint
cd my-portfolio
# Copy the downloaded files into this directory
npm run dev
\`\`\`

## Project Structure

\`\`\`
portfolio-dashboard/
├── app/
│   ├── api/                 # API routes for stock data
│   ├── globals.css          # Global styles and design tokens
│   ├── layout.tsx           # Root layout with fonts
│   └── page.tsx             # Main dashboard page
├── components/
│   ├── ui/                  # Reusable UI components
│   ├── portfolio-dashboard.tsx  # Main dashboard component
│   ├── portfolio-table.tsx     # Interactive data table
│   ├── portfolio-summary.tsx   # Performance summary cards
│   ├── sector-overview.tsx     # Sector analysis components
│   ├── real-time-indicator.tsx # Connection status indicator
│   └── animated-value.tsx      # Animated number displays
├── hooks/
│   └── use-portfolio-data.ts   # Custom hook for data management
├── lib/
│   ├── api-service.ts          # API integration layer
│   ├── portfolio-calculations.ts # Financial calculations
│   ├── mock-data.ts            # Sample portfolio data
│   └── utils.ts                # Utility functions
└── types/
    └── portfolio.ts            # TypeScript interfaces
\`\`\`

## Configuration

### Environment Variables

The application uses mock data by default . For production use, configure these environment variables:

\`\`\`env
# Optional: Real API endpoints (when available)
YAHOO_FINANCE_API_KEY=your_api_key
GOOGLE_FINANCE_API_KEY=your_api_key

# Optional: Analytics and monitoring
NEXT_PUBLIC_ANALYTICS_ID=your_analytics_id
\`\`\`

### Customization

#### Adding Your Stocks

Edit `lib/mock-data.ts` to add your portfolio holdings:

\`\`\`typescript
export const mockPortfolioData: Stock[] = [
  {
    id: "1",
    symbol: "RELIANCE.NS",
    name: "Reliance Industries",
    sector: "Energy",
    exchange: "NSE",
    purchasePrice: 2500,
    quantity: 10,
    currentPrice: 2650, // Will be updated by real-time data
    // ... other properties
  },
  // Add more stocks...
];
\`\`\`

#### Customizing Colors

Modify the color scheme in `app/globals.css`:

\`\`\`css
@theme inline {
  --primary: oklch(0.262 0.176 255.34);
  --gain: oklch(0.451 0.147 144.87);
  --loss: oklch(0.637 0.237 25.33);
  /* Customize other colors... */
}
\`\`\`

## Usage Guide

### Dashboard Overview

1. **Portfolio Summary**: View total portfolio value, daily change, and performance metrics
2. **Holdings Table**: Sortable table with all stock details and real-time updates
3. **Sector Analysis**: Pie chart and detailed breakdown by sector
4. **Real-time Updates**: Automatic data refresh with visual indicators

### Interactive Features

- **Sorting**: Click column headers to sort by any metric
- **Real-time Control**: Use the pause/resume button to control live updates
- **Responsive Navigation**: Swipe through tabs on mobile devices
- **Visual Indicators**: Green/red colors and arrows show gains/losses

### Performance Tips

- The dashboard automatically optimizes performance with caching and memoization
- Large portfolios (100+ stocks) may benefit from pagination (future enhancement)
- Use the pause feature during extended analysis to reduce API calls

## API Integration

### Mock Data (Default)

The application includes realistic mock data that simulates:
- Live price fluctuations (±2% random variation)
- P/E ratios and earnings data
- Sector-based stock groupings
- Indian stock market symbols (NSE/BSE)

### Real API Integration

To integrate with real financial APIs:

1. **Update API Service** (`lib/api-service.ts`):
   \`\`\`typescript
   // Replace mock implementations with real API calls
   const response = await fetch(`https://api.example.com/stock/${symbol}`);
   \`\`\`

2. **Add Error Handling**: Implement proper error handling for API failures
3. **Rate Limiting**: Respect API rate limits and implement queuing if needed

## Deployment

### Vercel (Recommended)

1. **Push to GitHub** (if using Git)
2. **Connect to Vercel**: Import your repository
3. **Deploy**: Automatic deployment with optimizations

### Manual Deployment

\`\`\`bash
npm run build
npm start
\`\`\`

## Troubleshooting

### Common Issues

**Import Errors**: Ensure all dependencies are installed with `npm install`

**Font Loading Issues**: The app uses Inter font from Google Fonts - check internet connection

**Performance Issues**: Use browser dev tools to monitor performance, enable the built-in performance monitor

**Mobile Overflow**: Ensure you're using the latest version with responsive fixes

### Getting Help

- Check the browser console for detailed error messages
- Review the Technical Document for architecture details
- Ensure Node.js version compatibility (18+)

## Contributing

This project follows standard React/Next.js patterns. Key areas for contribution:

1. **Real API Integration**: Replace mock services with actual financial APIs
2. **Additional Metrics**: Add more financial indicators and analysis
3. **Export Features**: PDF reports, CSV exports
4. **Testing**: Unit and integration tests
5. **Performance**: Further optimizations for large datasets


**Built with using Next.js, TypeScript, and Tailwind CSS**

