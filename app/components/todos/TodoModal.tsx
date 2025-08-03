import React from 'react'
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter, DialogClose } from '../ui/dialog'
import { Badge } from '../ui/badge'
import { Button } from '../ui/button'
import { format } from 'date-fns'
import { X } from 'lucide-react'

interface TodoDetailsModalProps {
  open: boolean
  onClose: () => void
  todo: any
}

export function TodoDetailsModal({ open, onClose, todo }: TodoDetailsModalProps) {
  if (!todo) return null

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent
        className="
          w-full max-w-full h-[95vh] p-0 overflow-hidden
          rounded-xl shadow-2xl border-0
          flex flex-col bg-white
        "
        style={{
          maxWidth: '96vw',
          maxHeight: '98vh',
        }}
      >
        {/* Header */}
        <div className="flex items-center justify-between px-8 pt-8 pb-4 border-b bg-gradient-to-br from-blue-50 to-white">
          <div>
            <div className="flex items-center gap-3">
              <DialogTitle className="text-2xl font-bold tracking-tight">
                {todo.title}
              </DialogTitle>
              <div className="flex gap-2">
                <Badge
                  className={`uppercase font-semibold text-xs px-3 py-1 rounded-full shadow ${todo.priority === 'URGENT'
                    ? 'bg-red-600 text-white'
                    : todo.priority === 'HIGH'
                    ? 'bg-orange-500 text-white'
                    : todo.priority === 'MEDIUM'
                    ? 'bg-yellow-400 text-gray-800'
                    : 'bg-green-500 text-white'
                  }`}
                >
                  {todo.priority}
                </Badge>
                <Badge
                  variant="secondary"
                  className="capitalize text-xs px-3 py-1 rounded-full"
                >
                  {todo.category}
                </Badge>
              </div>
            </div>
            <div className="flex flex-wrap gap-1 mt-2">
              {todo.tags?.map((tag: string) => (
                <Badge key={tag} variant="outline" className="text-xs px-2 py-0.5 border-gray-300">
                  {tag}
                </Badge>
              ))}
            </div>
          </div>
          <DialogClose asChild>
            <Button
              variant="ghost"
              size="icon"
              className="rounded-full hover:bg-gray-100"
              aria-label="Close"
            >
              <X className="w-6 h-6" />
            </Button>
          </DialogClose>
        </div>

        {/* Content */}
        <div className="flex-1 overflow-y-auto px-8 py-6 grid grid-cols-1 md:grid-cols-2 gap-8">
          {/* Left: Textual Details */}
          <div className="space-y-4">
            <div className="text-base text-gray-600 whitespace-pre-line">{todo.description}</div>

            <div className="grid grid-cols-2 gap-4 mt-4">
              <div className="text-xs text-gray-500 font-medium">Estimated Hours</div>
              <div className="text-base">
                {todo.estimatedHours ? (
                  <span className="font-semibold">{todo.estimatedHours}h</span>
                ) : (
                  <span className="text-gray-300">—</span>
                )}
              </div>
          
              <div className="text-xs text-gray-500 font-medium">Due Date</div>
              <div className={`text-base font-semibold ${
                todo.dueDate && new Date(todo.dueDate) < new Date() ? 'text-red-500' : 'text-gray-900'
              }`}>
                {todo.dueDate ? format(new Date(todo.dueDate), 'MMM dd, yyyy') : <span className="text-gray-300">—</span>}
              </div>
              <div className="text-xs text-gray-500 font-medium">Project</div>
              <div className="text-base">
                {todo.project?.title || <span className="text-gray-300">—</span>}
              </div>
              <div className="text-xs text-gray-500 font-medium">Client</div>
              <div className="text-base">
                {todo.project?.client?.name || <span className="text-gray-300">—</span>}
              </div>
            </div>
          </div>

          {/* Right: Media Section */}
          <div className="space-y-8">
            {/* Images */}
            {todo.imageUrls?.length > 0 && (
              <div>
                <div className="font-semibold mb-2 text-gray-700">Images</div>
                <div className="flex flex-wrap gap-4">
                  {todo.imageUrls.map((url: string, i: number) => (
                    <img
                      key={i}
                      src={url}
                      alt={`img-${i}`}
                      className="h-40 w-40 object-cover rounded-xl border border-gray-200 shadow-sm hover:scale-105 transition"
                    />
                  ))}
                </div>
              </div>
            )}

            {/* Videos */}
            {todo.videoUrls?.length > 0 && (
              <div>
                <div className="font-semibold mb-2 text-gray-700">Videos</div>
                <div className="flex flex-col gap-4">
                  {todo.videoUrls.map((url: string, i: number) => (
                    <video
                      key={i}
                      src={url}
                      controls
                      className="w-full max-w-md rounded-xl border border-gray-200 shadow-sm bg-black"
                    />
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Footer */}
        <DialogFooter className="px-8 py-4 border-t bg-white">
          <Button variant="outline" onClick={onClose} className="w-32 font-semibold">
            Close
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}