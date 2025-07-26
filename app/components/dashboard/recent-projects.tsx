'use client'

import { useQuery } from '@tanstack/react-query'
import {
    Card,
    CardContent, CardHeader, CardTitle
} from '../ui/card'
import { BadgeCheck, Archive, PauseCircle, CheckCircle2, Loader2 } from 'lucide-react'
import { formatDistance } from 'date-fns'
import Link from 'next/link'

async function getRecentProjects() {
    const response = await fetch('/api/projects?limit=5')
    if (!response.ok) throw new Error('Failed to fetch projects')
    return response.json()
}

const statusStyles = {
    ACTIVE: 'bg-emerald-100 text-emerald-700 border-emerald-300',
    PLANNING: 'bg-blue-100 text-blue-700 border-blue-300',
    ON_HOLD: 'bg-yellow-100 text-yellow-800 border-yellow-300',
    COMPLETED: 'bg-gray-100 text-gray-700 border-gray-300',
    DEFAULT: 'bg-gray-100 text-gray-700 border-gray-300'
}

const statusIcons = {
    ACTIVE: <BadgeCheck className="h-4 w-4 mr-1 text-emerald-500" />,
    PLANNING: <Archive className="h-4 w-4 mr-1 text-blue-500" />,
    ON_HOLD: <PauseCircle className="h-4 w-4 mr-1 text-yellow-500" />,
    COMPLETED: <CheckCircle2 className="h-4 w-4 mr-1 text-gray-500" />,
    DEFAULT: null
}

export function RecentProjects() {
    const { data: projects, isLoading } = useQuery({
        queryKey: ['recent-projects'],
        queryFn: getRecentProjects,
    })

    return (
        <Card className="rounded-2xl border-0 shadow-lg bg-white/80 backdrop-blur">
            <CardHeader className="pb-0 pt-5 px-6">
                <CardTitle className="text-base font-semibold flex items-center gap-2 text-indigo-900">
                    Recent Projects
                    {isLoading && <Loader2 className="h-4 w-4 animate-spin text-indigo-400 ml-1" />}
                </CardTitle>
            </CardHeader>
            <CardContent className="p-6 pt-2">
                {isLoading ? (
                    <div className="space-y-4">
                        {[...Array(3)].map((_, i) => (
                            <div key={i} className="animate-pulse space-y-2">
                                <div className="h-4 bg-gray-200/70 rounded-xl w-3/4" />
                                <div className="h-3 bg-gray-100/70 rounded w-1/2" />
                            </div>
                        ))}
                    </div>
                ) : projects?.length > 0 ? (
                    <ul className="space-y-5">
                        {projects.map((project: any) => (
                            <li key={project.id} className="flex items-center justify-between px-2 py-2 rounded-xl hover:bg-indigo-50/60 transition">
                                <div className="flex-1 min-w-0">
                                    <Link
                                        href={`/dashboard/projects/${project.id}`}
                                        className="font-semibold text-gray-900 hover:text-indigo-700 truncate transition"
                                    >
                                        {project.title}
                                    </Link>
                                    <p className="text-xs text-gray-500 truncate">
                                        {project.client.name} • {formatDistance(new Date(project.createdAt), new Date(), { addSuffix: true })}
                                    </p>
                                </div>
                                <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-xs font-bold uppercase border ${statusStyles[project.status as keyof typeof statusStyles] || statusStyles.DEFAULT}`}>
                                    {statusIcons[project.status as keyof typeof statusIcons] || null}
                                    {project.status.replace('_', ' ').toLowerCase()}
                                </span>
                            </li>
                        ))}
                    </ul>
                ) : (
                    <div className="flex items-center justify-center py-8">
                        <span className="bg-gray-50 text-gray-500 font-medium px-4 py-2 rounded-xl text-sm">
                            No projects found
                        </span>
                    </div>
                )}
            </CardContent>
        </Card>
    )
}