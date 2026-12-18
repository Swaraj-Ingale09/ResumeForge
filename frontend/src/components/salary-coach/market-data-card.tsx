'use client'

import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { TrendingUp, TrendingDown, Minus, BarChart3 } from 'lucide-react'

interface MarketDataCardProps {
  marketData: Record<string, unknown>
}

function formatCurrency(value: number): string {
  return value.toLocaleString('en-US', {
    style: 'currency',
    currency: 'USD',
    maximumFractionDigits: 0,
  })
}

function getLeverageColor(leverage: string): string {
  switch (leverage) {
    case 'high':
      return 'bg-green-100 text-green-800'
    case 'medium':
      return 'bg-yellow-100 text-yellow-800'
    case 'low':
      return 'bg-red-100 text-red-800'
    default:
      return 'bg-gray-100 text-gray-800'
  }
}

function getDemandIcon(demand: string) {
  switch (demand) {
    case 'high':
      return <TrendingUp className="h-4 w-4 text-green-600" />
    case 'low':
      return <TrendingDown className="h-4 w-4 text-red-600" />
    default:
      return <Minus className="h-4 w-4 text-yellow-600" />
  }
}

export function MarketDataCard({ marketData }: MarketDataCardProps) {
  const marketMin = Number(marketData.market_salary_min || 0)
  const marketMax = Number(marketData.market_salary_max || 0)
  const marketMedian = Number(marketData.market_salary_median || 0)
  const percentile = String(marketData.percentile_rank || 'N/A')
  const leverage = String(marketData.negotiation_leverage || 'medium')
  const demand = String(marketData.market_demand || 'medium')
  const keyFactors = (marketData.key_factors as string[]) || []
  const recMin = Number(marketData.recommended_range_min || 0)
  const recMax = Number(marketData.recommended_range_max || 0)

  return (
    <Card>
      <CardHeader className="pb-3">
        <CardTitle className="flex items-center gap-2 text-base">
          <BarChart3 className="h-4 w-4" />
          Market Intelligence
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <div className="rounded-lg border p-3">
            <div className="text-xs text-gray-500 mb-1">Market Range</div>
            <div className="text-lg font-semibold">
              {formatCurrency(marketMin)} - {formatCurrency(marketMax)}
            </div>
            <div className="text-xs text-gray-400 mt-1">
              Median: {formatCurrency(marketMedian)}
            </div>
          </div>

          <div className="rounded-lg border p-3">
            <div className="text-xs text-gray-500 mb-1">Your Percentile</div>
            <div className="text-lg font-semibold">{percentile}</div>
            <div className="text-xs text-gray-400 mt-1">of market offers</div>
          </div>

          <div className="rounded-lg border p-3">
            <div className="text-xs text-gray-500 mb-1">Negotiation Leverage</div>
            <div className="flex items-center gap-2 mt-1">
              <Badge className={getLeverageColor(leverage)}>
                {leverage.toUpperCase()}
              </Badge>
            </div>
          </div>

          <div className="rounded-lg border p-3">
            <div className="text-xs text-gray-500 mb-1">Market Demand</div>
            <div className="flex items-center gap-2 mt-1">
              {getDemandIcon(demand)}
              <span className="text-sm font-medium capitalize">{demand}</span>
            </div>
          </div>
        </div>

        {recMin > 0 && recMax > 0 && (
          <div className="mt-4 rounded-lg border border-green-200 bg-green-50 p-3">
            <div className="text-xs font-medium text-green-700 mb-1">
              Recommended Counter-Offer Range
            </div>
            <div className="text-lg font-semibold text-green-800">
              {formatCurrency(recMin)} - {formatCurrency(recMax)}
            </div>
          </div>
        )}

        {keyFactors.length > 0 && (
          <div className="mt-4">
            <div className="text-xs font-medium text-gray-500 mb-2">
              Key Negotiation Factors
            </div>
            <div className="flex flex-wrap gap-2">
              {keyFactors.map((factor, i) => (
                <Badge key={i} variant="secondary" className="text-xs">
                  {factor}
                </Badge>
              ))}
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  )
}
