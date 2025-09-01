"use client";

import { cn } from "@/lib/utils";
import {
    BarChart3,
    CheckSquare,
    FolderOpen,
    IndianRupee,
    LayoutDashboard,
    Users
} from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";

const navigation = [
  { name: "Dashboard", href: "/dashboard", icon: LayoutDashboard },
  { name: "Projects", href: "/dashboard/projects", icon: FolderOpen },
  { name: "Clients", href: "/dashboard/clients", icon: Users },
  { name: "Todos", href: "/dashboard/todos", icon: CheckSquare },
  { name: "Payments", href: "/dashboard/payments", icon: IndianRupee },
  { name: "Analytics", href: "/dashboard/analytics", icon: BarChart3 },
];

export function Sidebar() {
  const pathname = usePathname();

  return (
    <aside className="flex flex-col w-64 min-h-screen bg-gradient-to-b from-white/90 to-blue-50/70 border-r border-gray-200 shadow-xl">
      <div className="flex items-center justify-center h-16 px-4 border-b border-gray-100">
        <span className="flex items-center gap-2">
          <span className="inline-block w-2.5 h-2.5 rounded-full bg-blue-500 animate-pulse shadow" />
          <h1 className="text-2xl font-bold text-gray-900 tracking-tight">
            Website Manager
          </h1>
        </span>
      </div>
      <nav
        className="flex-1 px-4 py-8 space-y-2"
        aria-label="Sidebar Navigation"
      >
        {navigation.map((item) => {
          const isActive = pathname === item.href;
          return (
            <Link
              key={item.name}
              href={item.href}
              aria-current={isActive ? "page" : undefined}
              className={cn(
                "flex items-center gap-3 px-4 py-3 rounded-lg font-medium text-base transition-all focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-400 group",
                isActive
                  ? "bg-blue-100 border-l-4 border-blue-600 text-blue-900 shadow"
                  : "text-gray-700 hover:bg-blue-50 hover:text-blue-900"
              )}
            >
              <item.icon
                className={cn(
                  "h-5 w-5 transition-colors",
                  isActive
                    ? "text-blue-700"
                    : "text-gray-400 group-hover:text-blue-600"
                )}
                aria-hidden="true"
              />
              <span>{item.name}</span>
            </Link>
          );
        })}
      </nav>
      <div className="px-4 py-4 border-t border-gray-100 text-xs text-gray-400 font-mono">
        {/* Optionally, app version or user info here */}
        Powered by Digitio Stack
      </div>
    </aside>
  );
}
