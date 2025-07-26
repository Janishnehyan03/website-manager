'use client'

import { Button } from '@/app/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/app/components/ui/card'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue
} from '@/app/components/ui/select'
import { useQuery } from '@tanstack/react-query'
import {
  BarChart3,
  Calendar,
  CheckSquare,
  Clock,
  DollarSign,
  Download,
  RefreshCw,
  Target,
  TrendingDown,
  TrendingUp,
  Users
} from 'lucide-react'
import { useState } from 'react'
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Legend,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis
} from 'recharts'

async function getAnalytics(period: string) {
  const response = await fetch(`/api/analytics?period=${period}`)
  if (!response.ok) throw new Error('Failed to fetch analytics')
  return response.json()
}

const COLORS = ['#4f46e5', '#22c55e', '#f59e0b', '#ef4444', '#8b5cf6']

export default function AnalyticsPage() {
  const [period, setPeriod] = useState('30d')

  const { data: analytics, isLoading, refetch } = useQuery({
    queryKey: ['analytics', period],
    queryFn: () => getAnalytics(period),
    refetchInterval: 5 * 60 * 1000, // Refetch every 5 minutes
  })

  const formatGrowth = (growth: number) => {
    const isPositive = growth >= 0
    const Icon = isPositive ? TrendingUp : TrendingDown
    const colorClass = isPositive ? 'text-green-600' : 'text-red-600'
    
    return (
      <div className={`flex items-center ${colorClass} text-xs font-bold`}>
        <Icon className="w-3 h-3 mr-1" />
        {Math.abs(growth)}%
        <span className="text-gray-400 font-normal ml-1">from last period</span>
      </div>
    )
  }

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-2">
        <div>
          <h1 className="text-4xl font-extrabold text-gray-900 tracking-tight">Analytics</h1>
          <p className="text-gray-700 text-lg font-medium">Track your business performance and insights</p>
        </div>
        <div className="flex items-center gap-3">
          <Button
            variant="outline"
            size="sm"
            onClick={() => refetch()}
            disabled={isLoading}
            className="flex items-center gap-2"
          >
            <RefreshCw className={`h-4 w-4 ${isLoading ? 'animate-spin' : ''}`} />
            Refresh
          </Button>
          <Button variant="outline" size="sm" className="flex items-center gap-2">
            <Download className="h-4 w-4" />
            Export
          </Button>
          <Select value={period} onValueChange={setPeriod}>
            <SelectTrigger className="w-56 bg-gray-50 border-none rounded-lg shadow-sm">
              <Calendar className="mr-2 h-5 w-5 text-blue-500" />
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="7d">Last 7 days</SelectItem>
              <SelectItem value="30d">Last 30 days</SelectItem>
              <SelectItem value="3m">Last 3 months</SelectItem>
              <SelectItem value="1y">Last year</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>

      {/* Key Metrics */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-7">
        <Card className="rounded-2xl shadow border-0 bg-gradient-to-br from-blue-50 to-indigo-50">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-semibold text-gray-700">Total Revenue</CardTitle>
            <DollarSign className="h-5 w-5 text-blue-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-extrabold text-gray-900">
              ${(analytics?.totalRevenue || 0).toLocaleString()}
            </div>
            {formatGrowth(analytics?.revenueGrowth || 0)}
            <div className="text-xs text-gray-500 mt-1">
              Avg per project: ${(analytics?.avgProjectValue || 0).toLocaleString()}
            </div>
          </CardContent>
        </Card>

        <Card className="rounded-2xl shadow border-0 bg-gradient-to-br from-green-50 to-emerald-50">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-semibold text-gray-700">Completed Projects</CardTitle>
            <CheckSquare className="h-5 w-5 text-green-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-extrabold text-gray-900">{analytics?.completedProjects || 0}</div>
            {formatGrowth(analytics?.projectGrowth || 0)}
            <div className="text-xs text-gray-500 mt-1">
              Success rate: {analytics?.conversionRate || 0}%
            </div>
          </CardContent>
        </Card>

        <Card className="rounded-2xl shadow border-0 bg-gradient-to-br from-yellow-50 to-orange-50">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-semibold text-gray-700">Avg. Completion Time</CardTitle>
            <Clock className="h-5 w-5 text-yellow-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-extrabold text-gray-900">{analytics?.avgCompletionTime || 0} days</div>
            {formatGrowth(-(analytics?.timeIncrease || 0))}
            <div className="text-xs text-gray-500 mt-1">
              Target: 30 days
            </div>
          </CardContent>
        </Card>

        <Card className="rounded-2xl shadow border-0 bg-gradient-to-br from-purple-50 to-indigo-50">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-semibold text-gray-700">Client Satisfaction</CardTitle>
            <Target className="h-5 w-5 text-purple-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-extrabold text-gray-900">{analytics?.clientSatisfaction || 0}%</div>
            {formatGrowth(analytics?.satisfactionGrowth || 0)}
            <div className="text-xs text-gray-500 mt-1">
              Based on on-time delivery
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Charts Row 1 */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-7">
        {/* Revenue Trend */}
        <Card className="rounded-2xl shadow border-0 bg-white/80 backdrop-blur">
          <CardHeader>
            <CardTitle className="flex items-center text-lg font-bold text-gray-900">
              <TrendingUp className="mr-2 h-6 w-6 text-blue-500" />
              Revenue Trend
            </CardTitle>
          </CardHeader>
          <CardContent>
            {isLoading ? (
              <div className="h-80 bg-gray-100 rounded-2xl animate-pulse"></div>
            ) : (
              <ResponsiveContainer width="100%" height={320}>
                <AreaChart data={analytics?.revenueData || []}>
                  <defs>
                    <linearGradient id="colorRevenue" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#4f46e5" stopOpacity={0.3}/>
                      <stop offset="95%" stopColor="#4f46e5" stopOpacity={0}/>
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="date" />
                  <YAxis />
                  <Tooltip 
                    formatter={(value) => [`$${Number(value).toLocaleString()}`, 'Revenue']}
                    labelStyle={{ color: '#374151' }}
                  />
                  <Area 
                    type="monotone" 
                    dataKey="revenue" 
                    stroke="#4f46e5" 
                    strokeWidth={3}
                    fillOpacity={1}
                    fill="url(#colorRevenue)"
                  />
                </AreaChart>
              </ResponsiveContainer>
            )}
          </CardContent>
        </Card>

        {/* Project Status Distribution */}
        <Card className="rounded-2xl shadow border-0 bg-white/80 backdrop-blur">
          <CardHeader>
            <CardTitle className="flex items-center text-lg font-bold text-gray-900">
              <BarChart3 className="mr-2 h-6 w-6 text-purple-500" />
              Project Status Distribution
            </CardTitle>
          </CardHeader>
          <CardContent>
            {isLoading ? (
              <div className="h-80 bg-gray-100 rounded-2xl animate-pulse"></div>
            ) : (
              <ResponsiveContainer width="100%" height={320}>
                <PieChart>
                  <Pie
                    data={analytics?.projectStatusData || []}
                    cx="50%"
                    cy="50%"
                    labelLine={false}
                    label={({ name, percent, value }) => `${name}: ${value} (${((percent ?? 0) * 100).toFixed(0)}%)`}
                    outerRadius={100}
                    innerRadius={40}
                    fill="#6366f1"
                    dataKey="value"
                  >
                    {(analytics?.projectStatusData || []).map((entry: any, index: number) => (
                      <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip />
                </PieChart>
              </ResponsiveContainer>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Charts Row 2 */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-7">
        {/* Todo Completion Rate */}
        <Card className="rounded-2xl shadow border-0 bg-white/80 backdrop-blur">
          <CardHeader>
            <CardTitle className="text-lg font-bold text-gray-900">
              Task Completion Trends
            </CardTitle>
          </CardHeader>
          <CardContent>
            {isLoading ? (
              <div className="h-80 bg-gray-100 rounded-2xl animate-pulse"></div>
            ) : (
              <ResponsiveContainer width="100%" height={320}>
                <BarChart data={analytics?.todoCompletionData || []}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="date" />
                  <YAxis />
                  <Tooltip />
                  <Legend />
                  <Bar dataKey="completed" stackId="a" fill="#22c55e" name="Completed" radius={[0, 0, 4, 4]} />
                  <Bar dataKey="pending" stackId="a" fill="#f59e0b" name="Pending" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            )}
          </CardContent>
        </Card>

        {/* Top Clients */}
        <Card className="rounded-2xl shadow border-0 bg-white/80 backdrop-blur">
          <CardHeader>
            <CardTitle className="text-lg font-bold text-gray-900">
              Top Clients by Revenue
            </CardTitle>
          </CardHeader>
          <CardContent>
            {isLoading ? (
              <div className="space-y-4">
                {[...Array(5)].map((_, i) => (
                  <div key={i} className="flex items-center justify-between">
                    <div className="h-4 bg-gray-200 rounded w-32 animate-pulse"></div>
                    <div className="h-4 bg-gray-200 rounded w-20 animate-pulse"></div>
                  </div>
                ))}
              </div>
            ) : analytics?.topClients?.length > 0 ? (
              <div className="space-y-4">
                {analytics.topClients.map((client: any, index: number) => (
                  <div key={client.id} className="flex items-center justify-between hover:bg-gray-50 p-3 rounded-lg transition-colors">
                    <div className="flex items-center space-x-3">
                      <div className={`w-8 h-8 rounded-full flex items-center justify-center text-base font-bold text-white shadow ${
                        index === 0 ? 'bg-yellow-500' : 
                        index === 1 ? 'bg-gray-400' : 
                        index === 2 ? 'bg-orange-600' : 'bg-blue-500'
                      }`}>
                        {index + 1}
                      </div>
                      <div>
                        <p className="font-semibold text-gray-900">{client.name}</p>
                        <p className="text-xs text-gray-500">
                          {client.projectCount} projects
                        </p>
                      </div>
                    </div>
                    <div className="text-right">
                      <p className="font-bold text-gray-900">${client.totalRevenue.toLocaleString()}</p>
                      <p className="text-xs text-gray-400">revenue</p>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-center py-8 text-gray-500">
                <Users className="mx-auto h-12 w-12 text-gray-300 mb-2" />
                <p>No client data available</p>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
