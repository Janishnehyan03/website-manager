'use client'

import { KanbanBoard } from "@/app/components/todos/kanban-board"

export default function TodosPage() {
    return (
        <div className="space-y-8">
            <div>
                <h1 className="text-4xl font-extrabold text-gray-900 tracking-tight">Todos</h1>
                <p className="text-gray-700 text-lg font-medium">Manage all your project tasks in one place</p>
            </div>

            <KanbanBoard />
        </div>
    )
}