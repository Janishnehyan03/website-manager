import { format } from 'date-fns'
import { Clock, Edit, MoreHorizontal, Trash2, User } from 'lucide-react'
import { Badge } from '../ui/badge'
import { Button } from '../ui/button'
import { Card, CardContent } from '../ui/card'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '../ui/dropdown-menu'
import React, { useState } from 'react'
import { TodoDetailsModal } from './TodoModal'

interface TodoCardProps {
  todo: any
  onEdit?: (todo: any) => void
  onDelete?: (todo: any) => void
}

export function TodoCard({ todo, onEdit, onDelete }: TodoCardProps) {
  const [modalOpen, setModalOpen] = useState(false)

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case 'URGENT': return 'bg-red-500'
      case 'HIGH': return 'bg-orange-500'
      case 'MEDIUM': return 'bg-yellow-500'
      case 'LOW': return 'bg-green-500'
      default: return 'bg-gray-500'
    }
  }

  const getCategoryColor = (category: string) => {
    switch (category) {
      case 'DEVELOPMENT': return 'bg-blue-100 text-blue-800'
      case 'DESIGN': return 'bg-purple-100 text-purple-800'
      case 'CONTENT': return 'bg-green-100 text-green-800'
      case 'TESTING': return 'bg-orange-100 text-orange-800'
      case 'DEPLOYMENT': return 'bg-red-100 text-red-800'
      case 'CLIENT': return 'bg-gray-100 text-gray-800'
      default: return 'bg-gray-100 text-gray-800'
    }
  }

  return (
    <>
      <Card
        className="cursor-pointer hover:shadow-md transition-shadow group"
        onClick={() => setModalOpen(true)}
      >
        <CardContent className="p-3">
          <div className="space-y-2">
            <div className="flex items-start justify-between">
              <h4 className="text-sm font-medium line-clamp-2 flex-1">{todo.title}</h4>
              <div className="flex items-center space-x-1 ml-2">
                <div
                  className={`w-3 h-3 rounded-full ${getPriorityColor(todo.priority)}`}
                  title={`${todo.priority} priority`}
                />

                {/* Action dropdown menu */}
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <Button
                      variant="ghost"
                      size="sm"
                      className="h-6 w-6 p-0 opacity-0 group-hover:opacity-100 transition-opacity"
                      onClick={e => e.stopPropagation()}
                    >
                      <MoreHorizontal className="h-3 w-3" />
                    </Button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent align="end" className="w-40">
                    <DropdownMenuItem
                      onClick={e => {
                        e.stopPropagation()
                        onEdit?.(todo)
                      }}
                    >
                      <Edit className="mr-2 h-3 w-3" />
                      Edit Todo
                    </DropdownMenuItem>

                    <DropdownMenuItem
                      onClick={e => {
                        e.stopPropagation()
                        onDelete?.(todo)
                      }}
                      className="text-red-600 focus:text-red-600"
                    >
                      <Trash2 className="mr-2 h-3 w-3" />
                      Delete
                    </DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu>
              </div>
            </div>

            {todo.description && (
              <p className="text-xs text-gray-600 line-clamp-2">
                {todo.description}
              </p>
            )}

            <div className="flex flex-wrap gap-1">
              <Badge className={getCategoryColor(todo.category)} variant="secondary">
                {todo.category.toLowerCase()}
              </Badge>
              {todo.tags?.map((tag: string) => (
                <Badge key={tag} variant="outline" className="text-xs">
                  {tag}
                </Badge>
              ))}
            </div>

            <div className="flex items-center justify-between text-xs text-gray-500">
              <div className="flex items-center space-x-2">
                {todo.estimatedHours && (
                  <div className="flex items-center">
                    <Clock className="w-3 h-3 mr-1" />
                    {todo.estimatedHours}h
                  </div>
                )}
                {todo.assignee && (
                  <div className="flex items-center">
                    <User className="w-3 h-3 mr-1" />
                    {todo.assignee}
                  </div>
                )}
              </div>

              {todo.dueDate && (
                <div className={`flex items-center ${
                  new Date(todo.dueDate) < new Date() ? 'text-red-500 font-medium' : ''
                }`}>
                  {format(new Date(todo.dueDate), 'MMM dd')}
                </div>
              )}
            </div>

            <div className="text-xs text-gray-400">
              {todo.project?.title} • {todo.project?.client?.name}
            </div>
          </div>
        </CardContent>
      </Card>

      <TodoDetailsModal open={modalOpen} todo={todo} onClose={() => setModalOpen(false)} />
    </>
  )
}