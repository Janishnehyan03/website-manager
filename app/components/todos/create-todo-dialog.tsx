"use client";

import { useMutation, useQueryClient, useQuery } from "@tanstack/react-query";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from "../ui/dialog";
import { Button } from "../ui/button";
import { Input } from "../ui/input";
import { Textarea } from "../ui/textarea";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "../ui/form";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "../ui/select";

const todoSchema = z.object({
  title: z.string().min(1, "Title is required"),
  description: z.string().optional(),
  projectId: z.string().min(1, "Project is required"),
  category: z.enum([
    "DEVELOPMENT",
    "DESIGN",
    "CONTENT",
    "TESTING",
    "DEPLOYMENT",
    "CLIENT",
  ]),
  priority: z.enum(["LOW", "MEDIUM", "HIGH", "URGENT"]),
  estimatedHours: z.number().optional(),
  dueDate: z.string().optional(),
  tags: z.string().optional(),
  imageUrls: z.string().optional(),
  videoUrls: z.string().optional(),
  dependencies: z.string().optional(),
});

interface CreateTodoDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  projectId?: string;
}

export function CreateTodoDialog({
  open,
  onOpenChange,
  projectId,
}: CreateTodoDialogProps) {
  const queryClient = useQueryClient();

  const form = useForm<z.infer<typeof todoSchema>>({
    resolver: zodResolver(todoSchema),
    defaultValues: {
      title: "",
      description: "",
      projectId: projectId || "",
      category: "DEVELOPMENT",
      priority: "MEDIUM",
    },
  });

  const { data: projects } = useQuery({
    queryKey: ["projects"],
    queryFn: async () => {
      const response = await fetch("/api/projects");
      return response.json();
    },
    enabled: !projectId,
  });

  const createTodoMutation = useMutation({
    mutationFn: async (data: z.infer<typeof todoSchema>) => {
      const response = await fetch("/api/todos", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...data,
          tags: data.tags
            ? data.tags
                .split(",")
                .map((t) => t.trim())
                .filter(Boolean)
            : [],
          estimatedHours: data.estimatedHours || null,
          dueDate: data.dueDate ? new Date(data.dueDate) : null,
          imageUrls: data.imageUrls
            ? data.imageUrls
                .split(",")
                .map((u) => u.trim())
                .filter(Boolean)
            : [],
          videoUrls: data.videoUrls
            ? data.videoUrls
                .split(",")
                .map((u) => u.trim())
                .filter(Boolean)
            : [],
          dependencies: data.dependencies
            ? data.dependencies
                .split(",")
                .map((d) => d.trim())
                .filter(Boolean)
            : [],
        }),
      });
      if (!response.ok) throw new Error("Failed to create todo");
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["todos"] });
      onOpenChange(false);
      form.reset();
    },
    onError: (error: any) => {
      console.error("Error creating todo:", error);
    },
  });

  const onSubmit = (data: z.infer<typeof todoSchema>) => {
    createTodoMutation.mutate(data);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-4xl rounded-xl p-0 bg-white shadow-2xl">
        <DialogHeader className="px-8 pt-8 pb-2 border-b border-gray-100">
          <DialogTitle className="text-2xl font-bold text-gray-900">
            Create New Todo
          </DialogTitle>
          <DialogDescription className="text-gray-500">
            Add a new task to your project workflow.
          </DialogDescription>
        </DialogHeader>

        <Form {...form}>
          <form
            onSubmit={form.handleSubmit(onSubmit)}
            className="px-8 py-6 space-y-8"
          >
            <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
              <FormField
                control={form.control}
                name="title"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Title</FormLabel>
                    <FormControl>
                      <Input
                        placeholder="Enter todo title"
                        {...field}
                        className="bg-gray-50 rounded-md border-gray-200 focus:border-blue-500 focus:ring-2 focus:ring-blue-100 transition"
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              {!projectId && (
                <FormField
                  control={form.control}
                  name="projectId"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Project</FormLabel>
                      <Select
                        onValueChange={field.onChange}
                        defaultValue={field.value}
                      >
                        <FormControl>
                          <SelectTrigger className="bg-gray-50 rounded-md border-gray-200 focus:border-blue-500 focus:ring-2 focus:ring-blue-100 transition">
                            <SelectValue placeholder="Select a project" />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          {projects?.map((project: any) => (
                            <SelectItem key={project.id} value={project.id}>
                              {project.title}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              )}
              <FormField
                control={form.control}
                name="category"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Category</FormLabel>
                    <Select
                      onValueChange={field.onChange}
                      defaultValue={field.value}
                    >
                      <FormControl>
                        <SelectTrigger className="bg-gray-50 rounded-md border-gray-200 focus:border-blue-500 focus:ring-2 focus:ring-blue-100 transition">
                          <SelectValue />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        <SelectItem value="DEVELOPMENT">Development</SelectItem>
                        <SelectItem value="DESIGN">Design</SelectItem>
                        <SelectItem value="CONTENT">Content</SelectItem>
                        <SelectItem value="TESTING">Testing</SelectItem>
                        <SelectItem value="DEPLOYMENT">Deployment</SelectItem>
                        <SelectItem value="CLIENT">Client</SelectItem>
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
              <FormField
                control={form.control}
                name="priority"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Priority</FormLabel>
                    <Select
                      onValueChange={field.onChange}
                      defaultValue={field.value}
                    >
                      <FormControl>
                        <SelectTrigger className="bg-gray-50 rounded-md border-gray-200 focus:border-blue-500 focus:ring-2 focus:ring-blue-100 transition">
                          <SelectValue />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        <SelectItem value="LOW">Low</SelectItem>
                        <SelectItem value="MEDIUM">Medium</SelectItem>
                        <SelectItem value="HIGH">High</SelectItem>
                        <SelectItem value="URGENT">Urgent</SelectItem>
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="estimatedHours"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Estimated Hours</FormLabel>
                    <FormControl>
                      <Input
                        type="number"
                        placeholder="0"
                        {...field}
                        className="bg-gray-50 rounded-md border-gray-200 focus:border-blue-500 focus:ring-2 focus:ring-blue-100 transition"
                        onChange={(e) =>
                          field.onChange(
                            e.target.value ? Number(e.target.value) : undefined
                          )
                        }
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="dueDate"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Due Date</FormLabel>
                    <FormControl>
                      <Input
                        type="date"
                        {...field}
                        className="bg-gray-50 rounded-md border-gray-200 focus:border-blue-500 focus:ring-2 focus:ring-blue-100 transition"
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-8">

            <FormField
              control={form.control}
              name="description"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Description</FormLabel>
                  <FormControl>
                    <Textarea
                      placeholder="Enter todo description"
                      {...field}
                      className="bg-gray-50 rounded-md border-gray-200 focus:border-blue-500 focus:ring-2 focus:ring-blue-100 transition min-h-[64px]"
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
              <FormField
                control={form.control}
                name="tags"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Tags</FormLabel>
                    <FormControl>
                      <Input
                        placeholder="Enter tags separated by commas"
                        {...field}
                        className="bg-gray-50 rounded-md border-gray-200 focus:border-blue-500 focus:ring-2 focus:ring-blue-100 transition"
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="dependencies"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Dependencies</FormLabel>
                    <FormControl>
                      <Input
                        placeholder="Enter dependencies separated by commas"
                        {...field}
                        className="bg-gray-50 rounded-md border-gray-200 focus:border-blue-500 focus:ring-2 focus:ring-blue-100 transition"
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
              <FormField
                control={form.control}
                name="imageUrls"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Image URLs</FormLabel>
                    <FormControl>
                      <Input
                        placeholder="Enter image URLs separated by commas"
                        {...field}
                        className="bg-gray-50 rounded-md border-gray-200 focus:border-blue-500 focus:ring-2 focus:ring-blue-100 transition"
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="videoUrls"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Video URLs</FormLabel>
                    <FormControl>
                      <Input
                        placeholder="Enter video URLs separated by commas"
                        {...field}
                        className="bg-gray-50 rounded-md border-gray-200 focus:border-blue-500 focus:ring-2 focus:ring-blue-100 transition"
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>

            <DialogFooter className="flex justify-end gap-2 pt-4 border-t border-gray-100">
              <Button
                type="button"
                variant="outline"
                className="rounded-lg border-gray-300 hover:bg-gray-50"
                onClick={() => onOpenChange(false)}
              >
                Cancel
              </Button>
              <Button
                type="submit"
                className="rounded-lg bg-blue-600 hover:bg-blue-700 text-white font-semibold px-6 py-2 transition"
                disabled={createTodoMutation.isPending}
              >
                {createTodoMutation.isPending ? "Creating..." : "Create Todo"}
              </Button>
            </DialogFooter>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}
