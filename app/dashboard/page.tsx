import { StatsCards } from '../components/dashboard/stats-cards'
import { RecentProjects } from '../components/dashboard/recent-projects'
import { TodoOverview } from '../components/dashboard/todo-overview'
import { UpcomingDeadlines } from '../components/dashboard/upcoming-deadlines'

export default function DashboardPage() {
    return (
        <section className="space-y-8">
            <header className="relative rounded-2xl overflow-hidden p-8 mb-2 bg-gradient-to-tr from-indigo-50 via-white to-sky-100 shadow-sm">
                <div className="absolute inset-0 pointer-events-none bg-[radial-gradient(ellipse_at_top_left,rgba(99,102,241,0.12)_0%,transparent_70%)]" />
                <h1 className="text-4xl font-extrabold tracking-tight text-gray-900 flex items-center gap-3">
                    <span className="inline-block bg-indigo-600 text-white px-3 py-1 rounded-lg shadow text-base font-semibold">Dashboard</span>
                    <span className="sr-only">Main workspace dashboard</span>
                </h1>
                <p className="mt-2 text-lg text-gray-700 font-medium">
                    Welcome back! Here’s what’s happening with your projects.
                </p>
            </header>

            <StatsCards />

            <div className="grid grid-cols-1 xl:grid-cols-2 gap-8">
                <RecentProjects />
                <UpcomingDeadlines />
            </div>

            <TodoOverview />
        </section>
    )
}