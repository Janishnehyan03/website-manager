'use client'

import { useQuery } from '@tanstack/react-query'
import {
    Card,
    CardContent, CardHeader, CardTitle
} from '../ui/card'
import { Badge } from '../ui/badge'
import { CheckSquare, Clock, AlertCircle } from 'lucide-react'

async function getTodoOverview() {
    const response = await fetch('/api/todos/overview')
    if (!response.ok) throw new Error('Failed to fetch todo overview')
    return response.json()
}

export function TodoOverview() {
    const { data: overview, isLoading } = useQuery({
        queryKey: ['todo-overview'],
        queryFn: getTodoOverview,
    })

    const getPriorityStyle = (priority: string) => {
        switch (priority) {
            case 'URGENT': return 'bg-gradient-to-r from-red-500/90 to-red-400/80 text-white shadow'
            case 'HIGH': return 'bg-gradient-to-r from-orange-500/90 to-orange-400/80 text-white shadow'
            case 'MEDIUM': return 'bg-gradient-to-r from-yellow-400/90 to-yellow-300/80 text-yellow-900 shadow'
            case 'LOW': return 'bg-gradient-to-r from-emerald-400/90 to-emerald-300/80 text-emerald-900 shadow'
            default: return 'bg-gray-100 text-gray-800'
        }
    }

    return (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            {/* Today's Tasks */}
            <Card className="rounded-2xl border-0 shadow-lg bg-white/80 backdrop-blur">
                <CardHeader className="pb-0 pt-5 px-6">
                    <CardTitle className="flex items-center gap-2 text-indigo-900 text-base font-semibold">
                        <CheckSquare className="h-5 w-5 text-indigo-600" />
                        Today&apos;s Tasks
                    </CardTitle>
                </CardHeader>
                <CardContent className="p-6 pt-2">
                    {isLoading ? (
                        <div className="space-y-3">
                            {[...Array(3)].map((_, i) => (
                                <div key={i} className="h-4 bg-gray-200/70 rounded-xl animate-pulse" />
                            ))}
                        </div>
                    ) : overview?.todayTasks?.length > 0 ? (
                        <ul className="space-y-3">
                            {overview.todayTasks.map((task: any) => (
                                <li key={task.id} className="flex items-center justify-between px-2 py-2 rounded-lg hover:bg-indigo-50/60 transition">
                                    <span className="text-sm font-medium text-gray-900 truncate">{task.title}</span>
                                    <span className={`text-[11px] px-2 py-0.5 rounded-full font-bold capitalize ${getPriorityStyle(task.priority)}`}>
                                        {task.priority.toLowerCase()}
                                    </span>
                                </li>
                            ))}
                        </ul>
                    ) : (
                        <div className="flex items-center justify-center py-6">
                            <span className="bg-gray-50 text-gray-500 font-medium px-4 py-2 rounded-xl text-sm">
                                No tasks for today
                            </span>
                        </div>
                    )}
                </CardContent>
            </Card>

            {/* In Progress */}
            <Card className="rounded-2xl border-0 shadow-lg bg-white/80 backdrop-blur">
                <CardHeader className="pb-0 pt-5 px-6">
                    <CardTitle className="flex items-center gap-2 text-indigo-900 text-base font-semibold">
                        <Clock className="h-5 w-5 text-indigo-600" />
                        In Progress
                    </CardTitle>
                </CardHeader>
                <CardContent className="p-6 pt-2">
                    {isLoading ? (
                        <div className="h-8 bg-gray-200/70 rounded-xl animate-pulse w-1/2 mb-2" />
                    ) : (
                        <>
                            <div className="text-3xl font-extrabold text-indigo-700 tabular-nums">{overview?.inProgress || 0}</div>
                            <p className="text-sm text-gray-500">
                                {overview?.totalActive || 0} total active todos
                            </p>
                        </>
                    )}
                </CardContent>
            </Card>

            {/* Overdue */}
            <Card className="rounded-2xl border-0 shadow-lg bg-white/80 backdrop-blur">
                <CardHeader className="pb-0 pt-5 px-6">
                    <CardTitle className="flex items-center gap-2 text-indigo-900 text-base font-semibold">
                        <AlertCircle className="h-5 w-5 text-indigo-600" />
                        Overdue
                    </CardTitle>
                </CardHeader>
                <CardContent className="p-6 pt-2">
                    {isLoading ? (
                        <div className="h-8 bg-gray-200/70 rounded-xl animate-pulse w-1/2 mb-2" />
                    ) : (
                        <>
                            <div className="text-3xl font-extrabold text-red-600 tabular-nums">{overview?.overdue || 0}</div>
                            <p className="text-sm text-gray-500">Tasks past due date</p>
                        </>
                    )}
                </CardContent>
            </Card>
        </div>
    )
}