'use client'

import { cn } from '@/lib/utils'
import {
    BarChart3,
    CheckSquare,
    DollarSign,
    FolderOpen,
    LayoutDashboard,
    Users
} from 'lucide-react'
import Link from 'next/link'
import { usePathname } from 'next/navigation'

const navigation = [
    { name: 'Dashboard', href: '/dashboard', icon: LayoutDashboard },
    { name: 'Projects', href: '/dashboard/projects', icon: FolderOpen },
    { name: 'Clients', href: '/dashboard/clients', icon: Users },
    { name: 'Todos', href: '/dashboard/todos', icon: CheckSquare },
    { name: 'Payments', href: '/dashboard/payments', icon: DollarSign },
    { name: 'Analytics', href: '/dashboard/analytics', icon: BarChart3 },
]

export function Sidebar() {
    const pathname = usePathname()

    return (
        <aside className="flex flex-col w-64 min-h-screen bg-white/80 backdrop-blur shadow-lg">
            <div className="flex items-center justify-center h-16 px-4 ">
                <span className="flex items-center gap-2">
                    <span className="inline-block w-2 h-2 rounded-full bg-blue-500 animate-pulse" />
                    <h1 className="text-xl font-bold text-gray-900 tracking-tight">Website Manager</h1>
                </span>
            </div>
            <nav className="flex-1 px-3 py-6 space-y-1">
                {navigation.map((item) => {
                    const isActive = pathname === item.href
                    return (
                        <Link
                            key={item.name}
                            href={item.href}
                            className={cn(
                                "flex items-center gap-3 px-3 py-2 text-sm font-semibold rounded-lg transition-colors group",
                                isActive
                                    ? "bg-blue-100 text-blue-900 shadow"
                                    : "text-gray-600 hover:bg-gray-50 hover:text-blue-800"
                            )}
                        >
                            <item.icon className={cn(
                                "h-5 w-5",
                                isActive ? "text-blue-700" : "text-gray-400 group-hover:text-blue-500 transition"
                            )} />
                            {item.name}
                        </Link>
                    )
                })}
            </nav>
        </aside>
    )
}