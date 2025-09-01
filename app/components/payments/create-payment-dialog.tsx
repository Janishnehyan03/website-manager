"use client";

import { useState, useRef, useEffect } from "react";
import { useMutation, useQueryClient, useQuery } from "@tanstack/react-query";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/app/components/ui/dialog";
import { Button } from "@/app/components/ui/button";
import { Input } from "@/app/components/ui/input";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/app/components/ui/form";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/app/components/ui/select";
import { ArrowRight, IndianRupee, Loader2 } from "lucide-react";

// fetch USD to INR rate
async function fetchUsdToInr() {
  // You can use a free currency API endpoint or your own backend proxy
  const res = await fetch("https://api.exchangerate.host/latest?base=USD&symbols=INR");
  const data = await res.json();
  return data.rates.INR || null;
}

const paymentSchema = z.object({
  projectId: z.string().min(1, "Project is required"),
  amount: z.number().min(0.01, "Amount must be greater than 0"),
  currency: z.string().min(1, "Currency is required"),
  paymentTerms: z.string().optional(),
  dueDate: z.string().min(1, "Due date is required"),
  status: z.enum(["PENDING", "PARTIAL", "PAID"]),
});

interface CreatePaymentDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  projectId?: string;
}

export function CreatePaymentDialog({
  open,
  onOpenChange,
  projectId,
}: CreatePaymentDialogProps) {
  const queryClient = useQueryClient();
  const amountInputRef = useRef<HTMLInputElement>(null);

  type PaymentFormValues = z.infer<typeof paymentSchema>;

  const form = useForm<PaymentFormValues>({
    resolver: zodResolver(paymentSchema),
    defaultValues: {
      projectId: projectId || "",
      amount: 0,
      currency: "USD",
      dueDate: "",
      status: "PENDING",
      paymentTerms: "",
    } as PaymentFormValues,
  });

  const { data: projects, isLoading: isProjectsLoading } = useQuery({
    queryKey: ["projects"],
    queryFn: async () => {
      const response = await fetch("/api/projects");
      return response.json();
    },
    enabled: !projectId,
  });

  // Fetch USD to INR rate when needed
  const currency = form.watch("currency");
  const amount = form.watch("amount");
  const showUsdToInr = currency === "USD" && amount > 0;

  const { data: usdToInr, isFetching: isUsdToInrLoading } = useQuery({
    queryKey: ["usd-inr-rate"],
    queryFn: fetchUsdToInr,
    enabled: showUsdToInr,
    staleTime: 60 * 60 * 1000, // 1 hour
  });

  const createPaymentMutation = useMutation({
    mutationFn: async (data: z.infer<typeof paymentSchema>) => {
      const response = await fetch("/api/payments", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...data,
          dueDate: new Date(data.dueDate),
        }),
      });
      if (!response.ok) throw new Error("Failed to create payment");
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["payments"] });
      queryClient.invalidateQueries({ queryKey: ["payment-stats"] });
      onOpenChange(false);
      form.reset();
    },
  });

  const onSubmit = (data: z.infer<typeof paymentSchema>) => {
    createPaymentMutation.mutate(data);
  };

  // Autofocus amount when dialog opens
  useEffect(() => {
    if (open && amountInputRef.current) {
      setTimeout(() => amountInputRef.current?.focus(), 200);
    }
  }, [open]);

  // Calculate INR value
  let inrValue = null;
  if (showUsdToInr && usdToInr) {
    inrValue = (amount * usdToInr).toLocaleString("en-IN", {
      style: "currency",
      currency: "INR",
      maximumFractionDigits: 2,
    });
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[460px] max-h-[90vh] overflow-y-auto bg-white/90 backdrop-blur-lg border-0 rounded-2xl shadow-lg">
        <DialogHeader>
          <DialogTitle className="text-2xl font-extrabold text-gray-900 flex items-center gap-2">
            <span className="inline-block bg-green-100 text-green-700 px-2 py-1 rounded-lg text-base font-bold">
              + New Payment
            </span>
          </DialogTitle>
          <DialogDescription className="text-gray-600">
            Add a new payment record for a project.
          </DialogDescription>
        </DialogHeader>

        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-5">
            {!projectId && (
              <FormField
                control={form.control}
                name="projectId"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel className="font-semibold">
                      Project <span className="text-red-500">*</span>
                    </FormLabel>
                    <Select onValueChange={field.onChange} value={field.value}>
                      <FormControl>
                        <SelectTrigger className="bg-gray-50 border rounded-lg">
                          <SelectValue placeholder="Select a project" />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        {isProjectsLoading ? (
                          <SelectItem value="" disabled>
                            Loading...
                          </SelectItem>
                        ) : projects?.length ? (
                          projects.map((project: any) => (
                            <SelectItem key={project.id} value={project.id}>
                              {project.title} - {project.client?.name}
                            </SelectItem>
                          ))
                        ) : (
                          <SelectItem value="" disabled>
                            No projects found
                          </SelectItem>
                        )}
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />
            )}

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <FormField
                control={form.control}
                name="amount"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel className="font-semibold">
                      Amount <span className="text-red-500">*</span>
                    </FormLabel>
                    <FormControl>
                      <Input
                        type="number"
                        step="0.01"
                        placeholder="0.00"
                        className="bg-gray-50 border rounded-lg focus:ring-2 focus:ring-green-200"
                        {...field}
                        ref={amountInputRef}
                        onChange={(e) =>
                          field.onChange(
                            e.target.value ? Number(e.target.value) : 0
                          )
                        }
                      />
                    </FormControl>
                    {/* Live USD to INR conversion */}
                    {showUsdToInr && (
                      <div className="text-xs text-gray-500 flex items-center mt-1">
                        <ArrowRight className="mr-1 h-4 w-4 text-green-500" />
                        {isUsdToInrLoading ? (
                          <>
                            <Loader2 className="animate-spin mr-1 h-3 w-3" />
                            Fetching INR value...
                          </>
                        ) : inrValue ? (
                          <>
                            <IndianRupee className="inline-block mr-1 h-4 w-4 text-green-600" />
                            <span>≈ {inrValue} (live)</span>
                          </>
                        ) : (
                          <span>Unable to fetch INR rate</span>
                        )}
                      </div>
                    )}
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="currency"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel className="font-semibold">Currency</FormLabel>
                    <Select onValueChange={field.onChange} value={field.value}>
                      <FormControl>
                        <SelectTrigger className="bg-gray-50 border rounded-lg">
                          <SelectValue />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        <SelectItem value="USD">USD</SelectItem>
                        <SelectItem value="EUR">EUR</SelectItem>
                        <SelectItem value="GBP">GBP</SelectItem>
                        <SelectItem value="INR">INR</SelectItem>
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>

            <FormField
              control={form.control}
              name="dueDate"
              render={({ field }) => (
                <FormItem>
                  <FormLabel className="font-semibold">
                    Due Date <span className="text-red-500">*</span>
                  </FormLabel>
                  <FormControl>
                    <Input
                      type="date"
                      className="bg-gray-50 border rounded-lg focus:ring-2 focus:ring-green-200"
                      {...field}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="status"
              render={({ field }) => (
                <FormItem>
                  <FormLabel className="font-semibold">Status</FormLabel>
                  <Select onValueChange={field.onChange} value={field.value}>
                    <FormControl>
                      <SelectTrigger className="bg-gray-50 border rounded-lg">
                        <SelectValue />
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent>
                      <SelectItem value="PENDING">🕗 Pending</SelectItem>
                      <SelectItem value="PARTIAL">💲 Partial</SelectItem>
                      <SelectItem value="PAID">✅ Paid</SelectItem>
                    </SelectContent>
                  </Select>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="paymentTerms"
              render={({ field }) => (
                <FormItem>
                  <FormLabel className="font-semibold">
                    Payment Terms (Optional)
                  </FormLabel>
                  <FormControl>
                    <Input
                      placeholder="e.g., Net 30, Due on delivery"
                      className="bg-gray-50 border rounded-lg focus:ring-2 focus:ring-green-200"
                      {...field}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <DialogFooter className="flex flex-row gap-3 pt-3">
              <Button
                type="button"
                variant="outline"
                onClick={() => onOpenChange(false)}
                className="flex-1"
              >
                Cancel
              </Button>
              <Button
                type="submit"
                disabled={createPaymentMutation.isPending}
                className="flex-1 bg-gradient-to-r from-green-500 to-emerald-500 text-white font-bold shadow hover:from-green-600 hover:to-emerald-600"
              >
                {createPaymentMutation.isPending
                  ? "Creating..."
                  : "Create Payment"}
              </Button>
            </DialogFooter>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}