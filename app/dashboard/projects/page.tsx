"use client";

import { Button } from "@/app/components/ui/button";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/app/components/ui/card";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/app/components/ui/select";
import { useQuery } from "@tanstack/react-query";
import { useState } from "react";
import { Input } from "@/app/components/ui/input";
import { Badge } from "@/app/components/ui/badge";

import { CreateProjectDialog } from "@/app/components/projects/create-project-dialog";
import { EditProjectDialog } from "@/app/components/projects/edit-project-dialog"; // Add this import
import { format, formatDistanceToNow } from "date-fns";
import {
  Calendar,
  CheckSquare,
  DollarSign,
  Eye,
  Filter,
  Plus,
  Search,
  Edit, // Add this import
  MoreHorizontal, // Add this import
} from "lucide-react";
import Link from "next/link";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/app/components/ui/dropdown-menu"; // Add this import

async function getProjects(search?: string, status?: string) {
  const params = new URLSearchParams();
  if (search) params.append("search", search);
  if (status && status !== "all") params.append("status", status);

  const response = await fetch(`/api/projects?${params.toString()}`);
  if (!response.ok) throw new Error("Failed to fetch projects");
  return response.json();
}

// Your existing code remains the same until the component...

// Utility function to get status config for a project
function getStatusConfig(status: string) {
  switch (status) {
    case "ACTIVE":
      return { label: "Active", className: "bg-green-100 text-green-700" };
    case "PLANNING":
      return { label: "Planning", className: "bg-yellow-100 text-yellow-700" };
    case "ON_HOLD":
      return { label: "On Hold", className: "bg-orange-100 text-orange-700" };
    case "COMPLETED":
      return { label: "Completed", className: "bg-gray-200 text-gray-700" };
    default:
      return { label: "Unknown", className: "bg-gray-100 text-gray-500" };
  }
}

// Utility function to get color class for project priority
function getPriorityColor(priority: string) {
  switch (priority) {
    case "HIGH":
      return "bg-red-500";
    case "MEDIUM":
      return "bg-yellow-400";
    case "LOW":
      return "bg-green-400";
    default:
      return "bg-gray-300";
  }
}

export default function ProjectsPage() {
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [isCreateDialogOpen, setIsCreateDialogOpen] = useState(false);
  
  // Add these new state variables
  const [isEditDialogOpen, setIsEditDialogOpen] = useState(false);
  const [selectedProject, setSelectedProject] = useState<any>(null);

  const { data: projects, isLoading } = useQuery({
    queryKey: ["projects", search, statusFilter],
    queryFn: () => getProjects(search, statusFilter),
  });

  // Add this function to handle edit
  const handleEditProject = (project: any) => {
    setSelectedProject(project);
    setIsEditDialogOpen(true);
  };

  return (
    <div className="space-y-8">
      {/* Your existing header and filters code remains the same */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-2">
        <div>
          <h1 className="text-4xl font-extrabold text-gray-900 tracking-tight">
            Projects
          </h1>
          <p className="text-gray-700 text-lg font-medium">
            Manage all your website projects
          </p>
        </div>
        <Button
          onClick={() => setIsCreateDialogOpen(true)}
          className="bg-gradient-to-r from-blue-500 to-indigo-500 text-white shadow-lg font-bold hover:from-blue-600 hover:to-indigo-600"
          size="lg"
        >
          <Plus className="mr-2 h-5 w-5" />
          New Project
        </Button>
      </div>

      {/* Filters */}
      <Card className="rounded-2xl shadow border-0 bg-white/80 backdrop-blur">
        <CardContent className="p-6">
          <div className="flex flex-col sm:flex-row gap-4">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400 pointer-events-none" />
              <Input
                placeholder="Search projects..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="pl-10 bg-gray-50 border-none rounded-lg text-gray-900 focus:ring-2 focus:ring-blue-400 transition-all shadow-sm"
              />
            </div>
            <Select value={statusFilter} onValueChange={setStatusFilter}>
              <SelectTrigger className="w-full sm:w-48 bg-gray-50 border-none rounded-lg shadow-sm">
                <Filter className="mr-2 h-4 w-4 text-blue-500" />
                <SelectValue placeholder="Filter by status" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Status</SelectItem>
                <SelectItem value="ACTIVE">Active</SelectItem>
                <SelectItem value="PLANNING">Planning</SelectItem>
                <SelectItem value="ON_HOLD">On Hold</SelectItem>
                <SelectItem value="COMPLETED">Completed</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </CardContent>
      </Card>

      {/* Projects Grid - Updated with edit functionality */}
      {isLoading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-7">
          {[...Array(6)].map((_, i) => (
            <Card
              key={i}
              className="animate-pulse rounded-2xl border-0 shadow bg-white/60 backdrop-blur"
            >
              <CardHeader>
                <div className="h-6 bg-gray-200 rounded w-3/4 mb-2"></div>
                <div className="h-4 bg-gray-200 rounded w-1/2"></div>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  <div className="h-4 bg-gray-200 rounded"></div>
                  <div className="h-4 bg-gray-200 rounded w-2/3"></div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      ) : projects?.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-7">
          {projects.map((project: any) => {
            const statusConfig = getStatusConfig(project.status);
            return (
              <Card
                key={project.id}
                className="hover:shadow-2xl transition-shadow rounded-2xl border-0 bg-white/80 backdrop-blur group"
              >
                <CardHeader className="pb-3 pt-6 px-6">
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <CardTitle className="text-xl font-bold line-clamp-1 text-gray-900 group-hover:text-blue-700 transition">
                        {project.title}
                      </CardTitle>
                      <p className="text-sm text-gray-500 mt-1">
                        {project.client?.name || "No client assigned"}
                      </p>
                    </div>
                    <div className="flex items-center space-x-2 ml-4">
                      <div
                        className={`w-3 h-3 rounded-full ${getPriorityColor(
                          project.priority
                        )} shadow`}
                        title={`${project.priority} priority`}
                      />
                      <Badge
                        className={
                          statusConfig.className +
                          " text-xs font-semibold px-3 py-1"
                        }
                      >
                        {statusConfig.label}
                      </Badge>
                      
                      {/* Add dropdown menu for actions */}
                      <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                          <Button
                            variant="ghost"
                            size="sm"
                            className="h-8 w-8 p-0 opacity-0 group-hover:opacity-100 transition-opacity"
                          >
                            <MoreHorizontal className="h-4 w-4" />
                          </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end">
                          <DropdownMenuItem onClick={() => handleEditProject(project)}>
                            <Edit className="mr-2 h-4 w-4" />
                            Edit Project
                          </DropdownMenuItem>
                          <DropdownMenuItem asChild>
                            <Link href={`/dashboard/projects/${project.id}`}>
                              <Eye className="mr-2 h-4 w-4" />
                              View Details
                            </Link>
                          </DropdownMenuItem>
                        </DropdownMenuContent>
                      </DropdownMenu>
                    </div>
                  </div>
                </CardHeader>

                {/* Rest of your card content remains the same */}
                <CardContent className="space-y-5 px-6 pb-6">
                  {project.description && (
                    <p className="text-sm text-gray-700 line-clamp-2">
                      {project.description}
                    </p>
                  )}

                  <div className="flex items-center justify-between text-sm text-gray-500">
                    <div className="flex items-center gap-6">
                      {project.deadline && (
                        <div className="flex items-center">
                          <Calendar className="w-4 h-4 mr-1" />
                          <span className="font-semibold">
                            {format(new Date(project.deadline), "MMM dd")}
                          </span>
                        </div>
                      )}
                      {project.budget && (
                        <div className="flex items-center">
                          <DollarSign className="w-4 h-4 mr-1" />
                          <span className="font-semibold">
                            ${project.budget.toLocaleString()}
                          </span>
                        </div>
                      )}
                    </div>
                  </div>

                  <div className="flex items-center justify-between text-sm">
                    <div className="flex items-center gap-5 text-gray-500">
                      <div className="flex items-center">
                        <CheckSquare className="w-4 h-4 mr-1" />
                        {project._count?.todos || 0} todos
                      </div>
                      <div className="flex items-center">
                        <DollarSign className="w-4 h-4 mr-1" />
                        {project._count?.fixedPayments || 0} payments
                      </div>
                    </div>

                    <Button
                      variant="ghost"
                      size="sm"
                      asChild
                      className="group-hover:bg-blue-50"
                    >
                      <Link
                        href={`/dashboard/projects/${project.id}`}
                        className="flex items-center text-blue-700 font-semibold"
                      >
                        <Eye className="w-4 h-4 mr-1" />
                        View
                      </Link>
                    </Button>
                  </div>

                  <div className="text-xs text-gray-400">
                    Updated{" "}
                    {formatDistanceToNow(new Date(project.updatedAt), {
                      addSuffix: true,
                    })}
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>
      ) : (
        <Card className="rounded-2xl border-0 shadow bg-white/80 backdrop-blur">
          <CardContent className="flex flex-col items-center justify-center py-16">
            <div className="text-center">
              <h3 className="text-xl font-bold text-gray-900 mb-2">
                No projects found
              </h3>
              <p className="text-gray-500 mb-5">
                Get started by creating your first project
              </p>
              <Button
                onClick={() => setIsCreateDialogOpen(true)}
                className="bg-gradient-to-r from-blue-500 to-indigo-500 text-white shadow font-bold hover:from-blue-600 hover:to-indigo-600"
              >
                <Plus className="mr-2 h-4 w-4" />
                Create Project
              </Button>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Dialogs */}
      <CreateProjectDialog
        open={isCreateDialogOpen}
        onOpenChange={setIsCreateDialogOpen}
      />
      
      {/* Add the edit dialog */}
      <EditProjectDialog
        open={isEditDialogOpen}
        onOpenChange={setIsEditDialogOpen}
        project={selectedProject}
      />
    </div>
  );
}
