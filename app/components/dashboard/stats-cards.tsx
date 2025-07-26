'use client'

import { useQuery } from '@tanstack/react-query'
import { Card, CardContent, CardHeader, CardTitle } from '../ui/card'
import { FolderOpen, Users, CheckSquare, DollarSign, TrendingUp, TrendingDown } from 'lucide-react'
import { useEffect, useState } from 'react'

// Custom hook to animate multiple count-ups in sync
function useCountUpMultiple(targets: number[], duration = 900) {
  const [counts, setCounts] = useState(() => targets.map(() => 0))

  useEffect(() => {
    let start = 0
    const increments = targets.map(target => {
      if (target === 0) return 0
      return Math.max(1, Math.ceil(target / (duration / 16)))
    })
    let animationFrame: number

    function step() {
      start++
      setCounts(prev =>
        prev.map((value, i) => {
          const next = value + increments[i]
          return next >= targets[i] ? targets[i] : next
        })
      )
      // Continue animating if not all targets reached
      if (
        counts.some((value, i) => value < targets[i])
      ) {
        animationFrame = requestAnimationFrame(step)
      }
    }
    step()
    return () => cancelAnimationFrame(animationFrame)
    // eslint-disable-next-line
  }, [targets.join(',')])

  return counts
}

async function getDashboardStats() {
  const response = await fetch('/api/dashboard/stats')
  if (!response.ok) throw new Error('Failed to fetch stats')
  return response.json()
}

export function StatsCards() {
  const { data: stats, isLoading, error } = useQuery({
    queryKey: ['dashboard-stats'],
    queryFn: getDashboardStats,
  })

  const cards = [
    {
      title: 'Active Projects',
      value: stats?.activeProjects || 0,
      icon: FolderOpen,
      change: stats?.projectsChange || '+12%',
      changeType: stats?.projectsChange?.toString().startsWith('-') ? 'negative' : 'positive',
      description: 'Currently in progress',
      accent: 'bg-indigo-100 text-indigo-600',
      isCurrency: false,
    },
    {
      title: 'Total Clients',
      value: stats?.totalClients || 0,
      icon: Users,
      change: stats?.clientsChange || '+5%',
      changeType: stats?.clientsChange?.toString().startsWith('-') ? 'negative' : 'positive',
      description: 'Active client relationships',
      accent: 'bg-cyan-100 text-cyan-600',
      isCurrency: false,
    },
    {
      title: 'Pending Todos',
      value: stats?.pendingTodos || 0,
      icon: CheckSquare,
      change: stats?.todosChange || '-8%',
      changeType: stats?.todosChange?.toString().startsWith('-') ? 'negative' : 'positive',
      description: 'Tasks awaiting completion',
      accent: 'bg-amber-100 text-amber-700',
      isCurrency: false,
    },
    {
      title: 'Monthly Revenue',
      value: stats?.monthlyRevenue || 0,
      icon: DollarSign,
      change: stats?.revenueChange || '+23%',
      changeType: stats?.revenueChange?.toString().startsWith('-') ? 'negative' : 'positive',
      description: 'Current month earnings',
      accent: 'bg-green-100 text-green-700',
      isCurrency: true,
    },
  ]

  // Animate values: ensure the order is fixed & hook is called top-level
  const cardValues = cards.map(card => Number(card.value) || 0)
  const counts = useCountUpMultiple(cardValues)

  if (isLoading) {
    return (
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {[...Array(4)].map((_, i) => (
          <Card key={i} className="h-36 bg-white/60 backdrop-blur animate-pulse shadow rounded-2xl border-0" />
        ))}
      </div>
    )
  }

  if (error) {
    return (
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <Card className="col-span-full">
          <CardContent className="flex items-center justify-center h-24">
            <p className="text-muted-foreground">Failed to load statistics</p>
          </CardContent>
        </Card>
      </div>
    )
  }

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-7">
      {cards.map((card, idx) => {
        const Icon = card.icon
        const TrendIcon = card.changeType === 'positive' ? TrendingUp : TrendingDown
        const displayValue = card.isCurrency
          ? `$${counts[idx].toLocaleString()}`
          : counts[idx].toLocaleString()

        return (
          <Card
            key={card.title}
            className="group bg-white/80 backdrop-blur-md shadow-lg hover:shadow-2xl rounded-2xl border-0 transition-transform hover:-translate-y-1 ring-1 ring-gray-100"
          >
            <CardHeader className="flex flex-row items-center justify-between pb-1 pt-5 px-5">
              <div className="flex flex-col gap-1">
                <CardTitle className="text-xs font-semibold text-gray-500">
                  {card.title}
                </CardTitle>
                <span className={`inline-flex items-center justify-center mt-2 w-10 h-10 rounded-xl ${card.accent}`}>
                  <Icon className="h-5 w-5" />
                </span>
              </div>
              <div className={`flex flex-col items-end`}>
                <span className="text-3xl font-extrabold text-gray-900 tabular-nums tracking-tight">
                  {displayValue}
                </span>
                <span className="block text-xs text-gray-400 mt-1">{card.description}</span>
              </div>
            </CardHeader>
            <CardContent className="px-5 pb-4 pt-1">
              <div className={`flex items-center text-sm font-medium gap-1 ${
                card.changeType === 'positive' 
                  ? 'text-green-600' 
                  : 'text-red-600'
              }`}>
                <TrendIcon className="h-4 w-4 animate-bounce" />
                <span>{card.change}</span>
                <span className="ml-1 text-gray-400">from last month</span>
              </div>
            </CardContent>
          </Card>
        )
      })}
    </div>
  )
}