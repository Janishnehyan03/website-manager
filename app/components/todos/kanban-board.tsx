"use client";

import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { DragDropContext, Droppable, Draggable } from "@hello-pangea/dnd";
import { CardHeader, CardContent, CardTitle, Card } from "../ui/card";
import { Badge } from "../ui/badge";
import { Button } from "../ui/button";
import { Plus } from "lucide-react";
import { TodoCard } from "./todo-card";
import { CreateTodoDialog } from "./create-todo-dialog";
import { EditTodoDialog } from "./edit-todo-dialog";
import { DeleteTodoDialog } from "./delete-todo-dialog";

const columns = [
  {
    id: "BACKLOG",
    title: "Backlog",
    color: "from-gray-200 to-gray-100",
    border: "border-gray-200",
  },
  {
    id: "TODO",
    title: "To Do",
    color: "from-blue-100 to-blue-50",
    border: "border-blue-200",
  },
  {
    id: "IN_PROGRESS",
    title: "In Progress",
    color: "from-yellow-100 to-yellow-50",
    border: "border-yellow-200",
  },
  {
    id: "REVIEW",
    title: "Review",
    color: "from-purple-100 to-purple-50",
    border: "border-purple-200",
  },
  {
    id: "TESTING",
    title: "Testing",
    color: "from-orange-100 to-yellow-50",
    border: "border-orange-200",
  },
  {
    id: "DONE",
    title: "Done",
    color: "from-green-100 to-green-50",
    border: "border-green-200",
  },
];

async function getTodos(projectId?: string) {
  const url = projectId ? `/api/todos?projectId=${projectId}` : "/api/todos";
  const response = await fetch(url);
  if (!response.ok) throw new Error("Failed to fetch todos");
  return response.json();
}

async function updateTodoStatus(todoId: string, status: string) {
  const response = await fetch(`/api/todos/${todoId}`, {
    method: "PATCH",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ status }),
  });
  if (!response.ok) throw new Error("Failed to update todo");
  return response.json();
}

interface KanbanBoardProps {
  projectId?: string;
}

export function KanbanBoard({ projectId }: KanbanBoardProps) {
  const [isCreateDialogOpen, setIsCreateDialogOpen] = useState(false);
  const [isEditDialogOpen, setIsEditDialogOpen] = useState(false);
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);
  const [selectedTodo, setSelectedTodo] = useState<any>(null);

  const queryClient = useQueryClient();

  const { data: todos, isLoading } = useQuery({
    queryKey: ["todos", projectId],
    queryFn: () => getTodos(projectId),
  });

  const updateStatusMutation = useMutation({
    mutationFn: ({ todoId, status }: { todoId: string; status: string }) =>
      updateTodoStatus(todoId, status),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["todos"] });
    },
  });

  const handleDragEnd = (result: any) => {
    if (!result.destination) return;

    const { draggableId, destination, source } = result;
    const newStatus = destination.droppableId;

    if (source.droppableId === newStatus) return; // don't update if dropped in same column

    updateStatusMutation.mutate({
      todoId: draggableId,
      status: newStatus,
    });
  };

  const handleEditTodo = (todo: any) => {
    setSelectedTodo(todo);
    setIsEditDialogOpen(true);
  };

  const handleDeleteTodo = (todo: any) => {
    setSelectedTodo(todo);
    setIsDeleteDialogOpen(true);
  };

  const getTodosByStatus = (status: string) => {
    return todos?.filter((todo: any) => todo.status === status) || [];
  };

  if (isLoading) {
    return (
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3  gap-6">
        {columns.map((column) => (
          <Card
            key={column.id}
            className="h-96 rounded-2xl w-full shadow border-0 bg-gradient-to-b from-white to-gray-50"
          >
            <CardHeader
              className={`bg-gradient-to-r ${column.color} rounded-t-2xl p-4`}
            >
              <div className="h-6 bg-gray-300 rounded w-2/3 mb-2 animate-pulse"></div>
            </CardHeader>
            <CardContent className="p-4">
              <div className="space-y-3">
                {[...Array(2)].map((_, i) => (
                  <div
                    key={i}
                    className="h-20 bg-gray-200 rounded-xl animate-pulse"
                  ></div>
                ))}
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-3">
        <h2 className="text-3xl font-extrabold text-gray-900 tracking-tight">
          Todo Board
        </h2>
        <Button
          onClick={() => setIsCreateDialogOpen(true)}
          className="bg-gradient-to-r from-blue-500 to-indigo-500 text-white shadow font-bold hover:from-blue-600 hover:to-indigo-600"
          size="lg"
        >
          <Plus className="mr-2 h-5 w-5" />
          Add Todo
        </Button>
      </div>

      <DragDropContext onDragEnd={handleDragEnd}>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3  gap-6 overflow-x-auto min-h-[38rem]">
          {columns.map((column) => {
            const columnTodos = getTodosByStatus(column.id);
            return (
              <Card
                key={column.id}
                className={`rounded-2xl shadow-xl border-0 bg-gradient-to-b from-white to-gray-50 flex flex-col`}
              >
                <CardHeader
                  className={`bg-gradient-to-r ${column.color} ${column.border} rounded-t-2xl p-4`}
                >
                  <CardTitle className="text-lg font-bold flex items-center justify-between text-gray-900">
                    {column.title}
                    <Badge className="bg-white/80 text-gray-900 font-semibold shadow px-2">
                      {columnTodos.length}
                    </Badge>
                  </CardTitle>
                </CardHeader>

                <Droppable droppableId={column.id}>
                  {(provided, snapshot) => (
                    <CardContent
                      ref={provided.innerRef}
                      {...provided.droppableProps}
                      className={`flex-1 min-h-96 p-2 transition-colors rounded-b-2xl ${
                        snapshot.isDraggingOver ? "bg-blue-50/80" : ""
                      }`}
                    >
                      <div className="space-y-3">
                        {columnTodos.map((todo: any, index: number) => (
                          <Draggable
                            key={todo.id}
                            draggableId={todo.id}
                            index={index}
                          >
                            {(provided, snapshot) => (
                              <div
                                ref={provided.innerRef}
                                {...provided.draggableProps}
                                {...provided.dragHandleProps}
                                className={`transition-transform ${
                                  snapshot.isDragging
                                    ? "scale-[1.04] rotate-1 shadow-xl z-10"
                                    : ""
                                }`}
                              >
                                <TodoCard
                                  todo={todo}
                                  onEdit={handleEditTodo}
                                  onDelete={handleDeleteTodo}
                                />
                              </div>
                            )}
                          </Draggable>
                        ))}
                        {provided.placeholder}
                      </div>
                    </CardContent>
                  )}
                </Droppable>
              </Card>
            );
          })}
        </div>
      </DragDropContext>
      <CreateTodoDialog
        open={isCreateDialogOpen}
        onOpenChange={setIsCreateDialogOpen}
        projectId={projectId}
      />
      <EditTodoDialog
        open={isEditDialogOpen}
        onOpenChange={setIsEditDialogOpen}
        todo={selectedTodo}
      />
      <DeleteTodoDialog
        open={isDeleteDialogOpen}
        onOpenChange={setIsDeleteDialogOpen}
        todo={selectedTodo}
      />
    </div>
  );
}
