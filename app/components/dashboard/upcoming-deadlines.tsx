'use client'

import { useQuery } from '@tanstack/react-query'
import { formatDistance, format } from 'date-fns'
import {
    CalendarClock,
    AlertCircle,
    CheckCircle2,
    Loader2,
} from 'lucide-react'

import { Card, CardHeader, CardTitle, CardContent } from '../ui/card'
import { Badge } from '../ui/badge'

async function getUpcoming() {
    const res = await fetch('/api/todos/upcoming')
    if (!res.ok) throw new Error('Failed to load upcoming deadlines')
    return res.json()
}

// Improved, modern, and professional UI
export function UpcomingDeadlines() {
    const { data, isLoading } = useQuery({
        queryKey: ['upcoming-deadlines'],
        queryFn: getUpcoming,
    })

    const getPriorityStyle = (priority: string) => {
        switch (priority) {
            case 'URGENT':
                return 'bg-gradient-to-r from-red-500/90 to-red-400/80 text-white shadow'
            case 'HIGH':
                return 'bg-gradient-to-r from-orange-500/90 to-orange-400/80 text-white shadow'
            case 'MEDIUM':
                return 'bg-gradient-to-r from-yellow-400/90 to-yellow-300/80 text-yellow-900 shadow'
            default:
                return 'bg-gradient-to-r from-emerald-400/90 to-emerald-300/80 text-emerald-900 shadow'
        }
    }

    return (
        <Card className="rounded-2xl border-0 shadow-lg bg-white/80 backdrop-blur">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-0 pt-5 px-6">
                <CardTitle className="text-base font-semibold flex items-center gap-2 text-indigo-900">
                    <CalendarClock className="h-5 w-5 text-indigo-600" />
                    Upcoming Deadlines <span className="text-xs text-gray-500 font-normal">(7 days)</span>
                </CardTitle>
                {isLoading && <Loader2 className="h-5 w-5 animate-spin text-indigo-400" />}
            </CardHeader>
            <CardContent className="p-6 pt-2">
                {isLoading ? (
                    <div className="space-y-4">
                        {[...Array(4)].map((_, i) => (
                            <div key={i} className="h-5 bg-gray-200/70 rounded-xl animate-pulse w-full" />
                        ))}
                    </div>
                ) : data?.length ? (
                    <ul className="space-y-4">
                        {data.map((todo: any) => {
                            const overdue = new Date(todo.dueDate) < new Date()
                            return (
                                <li
                                    key={todo.id}
                                    className={`flex items-center justify-between rounded-xl px-3 py-3 transition hover:bg-indigo-50/60`}
                                >
                                    <div className="flex flex-col flex-1 min-w-0">
                                        <span className="font-semibold text-gray-900 truncate">{todo.title}</span>
                                        <span className="text-xs text-gray-500 truncate">
                                            {todo.project.title} • {todo.project.client.name}
                                        </span>
                                    </div>
                                    <div className="flex flex-col items-end gap-1 min-w-[80px] ml-3">
                                        <span className={`text-[11px] px-2 py-0.5 rounded-full font-bold capitalize ${getPriorityStyle(todo.priority)}`}>
                                            {todo.priority.toLowerCase()}
                                        </span>
                                        <span className={`flex items-center gap-1 text-xs font-medium ${overdue ? 'text-red-600' : 'text-gray-500'}`}>
                                            {overdue
                                                ? <AlertCircle className="h-3.5 w-3.5 mr-0.5" />
                                                : <CheckCircle2 className="h-3.5 w-3.5 mr-0.5" />}
                                            {overdue
                                                ? `${formatDistance(
                                                    new Date(todo.dueDate),
                                                    new Date(),
                                                    { addSuffix: true }
                                                )}`
                                                : format(new Date(todo.dueDate), 'MMM dd')}
                                        </span>
                                    </div>
                                </li>
                            )
                        })}
                    </ul>
                ) : (
                    <div className="flex items-center justify-center py-8">
                        <span className="bg-green-50 text-green-700 font-medium px-4 py-2 rounded-xl text-sm flex items-center gap-2">
                            <CheckCircle2 className="h-4 w-4" /> No deadlines in the next week 🎉
                        </span>
                    </div>
                )}
            </CardContent>
        </Card>
    )
}