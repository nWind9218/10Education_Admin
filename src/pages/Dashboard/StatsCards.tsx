'use client'

import { ArrowUpRight, ArrowDownRight } from 'lucide-react'
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card'

interface StatsCardProps {
  statsData: {
    title: string
    value: number
    trend?: { type: string; value: string }
    icon: React.ElementType
    iconBg: string
    iconColor: string
  }[]
}

export default function StatsCards({ statsData }: StatsCardProps) {
  return (
    <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
      {statsData.map((item, index) => {
        const Icon = item.icon
        const isUp = item.trend?.type === 'up'
        return (
          <Card
            key={index}
            className="border-gray-2 border bg-white shadow-sm transition-all hover:-translate-y-1 hover:shadow-md"
          >
            <CardHeader className="pb-2">
              <CardTitle className="flex items-center gap-2 text-base font-medium text-[#383838]">
                <div className={`flex items-center justify-center rounded-full p-2 ${item.iconBg}`}>
                  <Icon className={`h-4 w-4 ${item.iconColor}`} />
                </div>
                {item.title}
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold text-[#383838]">{item.value.toLocaleString('vi-VN')}</div>
              {item.trend && (
                <p
                  className={`mt-1 flex items-center gap-1 text-sm font-medium ${
                    isUp ? 'text-green-600' : 'text-red-600'
                  }`}
                >
                  {isUp ? <ArrowUpRight className="h-4 w-4" /> : <ArrowDownRight className="h-4 w-4" />}
                  {item.trend.value}
                </p>
              )}
            </CardContent>
          </Card>
        )
      })}
    </div>
  )
}
