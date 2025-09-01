"use client";

import { AddPaymentHistoryDialog } from "@/app/components/payments/add-payment-history-dialog";
import { CreatePaymentDialog } from "@/app/components/payments/create-payment-dialog";
import { DeletePaymentDialog } from "@/app/components/payments/delete-payment-dialog";
import { EditPaymentDialog } from "@/app/components/payments/edit-payment-dialog";
import { Badge } from "@/app/components/ui/badge";
import { Button } from "@/app/components/ui/button";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/app/components/ui/card";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/app/components/ui/dropdown-menu";
import { Input } from "@/app/components/ui/input";
import { Progress } from "@/app/components/ui/progress";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/app/components/ui/select";
import { useQuery } from "@tanstack/react-query";
import { format } from "date-fns";
import {
  AlertCircle,
  Calendar,
  CheckCircle,
  Clock,
  CreditCard,
  DollarSign,
  Edit,
  Filter,
  History,
  IndianRupee,
  MoreHorizontal,
  Plus,
  Receipt,
  Search,
  Trash2,
} from "lucide-react";
import { useState } from "react";

// -----------------
// API Fetchers
// -----------------
async function getPayments(search?: string, status?: string) {
  const params = new URLSearchParams();
  if (search) params.append("search", search);
  if (status && status !== "all") params.append("status", status);
  const response = await fetch(`/api/payments?${params.toString()}`);
  if (!response.ok) throw new Error("Failed to fetch payments");
  return response.json();
}

async function getPaymentStats() {
  const response = await fetch("/api/payments/stats");
  if (!response.ok) throw new Error("Failed to fetch payment stats");
  return response.json();
}

// -----------------
// Main Component
// -----------------
export default function PaymentsPage() {
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [isCreateDialogOpen, setIsCreateDialogOpen] = useState(false);
  const [isEditDialogOpen, setIsEditDialogOpen] = useState(false);
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);
  const [isAddPaymentDialogOpen, setIsAddPaymentDialogOpen] = useState(false);
  const [selectedPayment, setSelectedPayment] = useState<any>(null);

  // Queries
  const { data: payments, isLoading } = useQuery({
    queryKey: ["payments", search, statusFilter],
    queryFn: () => getPayments(search, statusFilter),
  });

  const { data: stats } = useQuery({
    queryKey: ["payment-stats"],
    queryFn: getPaymentStats,
  });

  // Handlers
  const handleAddPayment = (payment: any) => {
    setSelectedPayment(payment);
    setIsAddPaymentDialogOpen(true);
  };

  const handleEditPayment = (payment: any) => {
    setSelectedPayment(payment);
    setIsEditDialogOpen(true);
  };

  const handleDeletePayment = (payment: any) => {
    setSelectedPayment(payment);
    setIsDeleteDialogOpen(true);
  };

  // Status Styles
  const getStatusConfig = (status: string) => {
    switch (status) {
      case "PAID":
        return {
          label: "Paid",
          className:
            "bg-gradient-to-r from-green-400 to-emerald-400 text-white shadow",
          icon: CheckCircle,
        };
      case "PENDING":
        return {
          label: "Pending",
          className:
            "bg-gradient-to-r from-yellow-300 to-yellow-200 text-yellow-900 shadow",
          icon: Clock,
        };
      case "PARTIAL":
        return {
          label: "Partial",
          className:
            "bg-gradient-to-r from-orange-400 to-orange-300 text-orange-900 shadow",
          icon: AlertCircle,
        };
      default:
        return {
          label: status,
          className: "bg-gray-100 text-gray-800",
          icon: Clock,
        };
    }
  };

  return (
    <div className="space-y-10">
      {/* Header */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-2">
        <div>
          <h1 className="text-4xl font-extrabold text-gray-900 tracking-tight">
            Payments
          </h1>
          <p className="text-gray-700 text-lg font-medium">
            Track payments and financial records
          </p>
        </div>
        <Button
          onClick={() => setIsCreateDialogOpen(true)}
          className="bg-gradient-to-r from-blue-500 to-indigo-500 text-white shadow-lg font-bold hover:from-blue-600 hover:to-indigo-600"
          size="lg"
        >
          <Plus className="mr-2 h-5 w-5" />
          Add Payment
        </Button>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        {/* Revenue */}
        <Card className="rounded-2xl shadow-md border-0 bg-white/90 backdrop-blur-lg">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-semibold text-gray-700">
              Total Revenue
            </CardTitle>
            <IndianRupee className="h-6 w-6 text-blue-400" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-extrabold text-gray-900">
              ₹{(stats?.totalRevenue || 0).toLocaleString()}
            </div>
            <p className="text-xs text-gray-500 mt-1">
              From actual payments received
            </p>
          </CardContent>
        </Card>

        {/* Pending */}
        <Card className="rounded-2xl shadow-md border-0 bg-white/90 backdrop-blur-lg">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-semibold text-gray-700">
              Pending
            </CardTitle>
            <Clock className="h-6 w-6 text-yellow-400" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-extrabold text-yellow-700">
              ₹{(stats?.pendingAmount || 0).toLocaleString()}
            </div>
            <p className="text-xs text-gray-500 mt-1">Outstanding payments</p>
          </CardContent>
        </Card>

        {/* Monthly */}
        <Card className="rounded-2xl shadow-md border-0 bg-white/90 backdrop-blur-lg">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-semibold text-gray-700">
              This Month
            </CardTitle>
            <Calendar className="h-6 w-6 text-green-400" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-extrabold text-green-700">
              ₹{(stats?.monthlyRevenue || 0).toLocaleString()}
            </div>
            <p className="text-xs text-gray-500 mt-1">Revenue this month</p>
          </CardContent>
        </Card>

        {/* Overdue */}
        <Card className="rounded-2xl shadow-md border-0 bg-white/90 backdrop-blur-lg">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-semibold text-gray-700">
              Overdue
            </CardTitle>
            <AlertCircle className="h-6 w-6 text-red-400" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-extrabold text-red-600">
              ₹{(stats?.overdueAmount || 0).toLocaleString()}
            </div>
            <p className="text-xs text-gray-500 mt-1">Past due payments</p>
          </CardContent>
        </Card>
      </div>

      {/* Filters */}
      <Card className="rounded-2xl shadow-md border-0 bg-white/90 backdrop-blur-lg">
        <CardContent className="p-6">
          <div className="flex flex-col sm:flex-row gap-4">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400 pointer-events-none" />
              <Input
                placeholder="Search payments..."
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
                <SelectItem value="PENDING">Pending</SelectItem>
                <SelectItem value="PARTIAL">Partial</SelectItem>
                <SelectItem value="PAID">Paid</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </CardContent>
      </Card>

      {/* Payments Table */}
      <Card className="rounded-2xl shadow-md border-0 bg-white/95 backdrop-blur-lg">
        <CardHeader>
          <CardTitle className="text-lg font-bold text-gray-900">
            Payment Records
          </CardTitle>
        </CardHeader>
        <CardContent>
          {isLoading ? (
            <div className="space-y-4">
              {[...Array(5)].map((_, i) => (
                <div
                  key={i}
                  className="flex items-center justify-between p-4 border rounded-xl bg-gray-100 animate-pulse"
                >
                  <div className="space-y-2">
                    <div className="h-4 bg-gray-200 rounded w-48"></div>
                    <div className="h-3 bg-gray-200 rounded w-32"></div>
                  </div>
                  <div className="h-6 bg-gray-200 rounded w-20"></div>
                </div>
              ))}
            </div>
          ) : payments?.length > 0 ? (
            <div className="space-y-4">
              {payments.map((payment: any) => {
                const statusConfig = getStatusConfig(payment.status);
                const StatusIcon = statusConfig.icon;
                const totalPaid =
                  payment.paymentHistories?.reduce(
                    (sum: number, p: any) => sum + p.amount,
                    0
                  ) || 0;
                const remainingAmount = payment.amount - totalPaid;
                const paymentProgress =
                  payment.amount > 0 ? (totalPaid / payment.amount) * 100 : 0;

                return (
                  <div
                    key={payment.id}
                    className="border rounded-xl hover:bg-blue-50/30 transition group"
                  >
                    {/* Row */}
                    <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 p-4">
                      <div className="flex-1">
                        <div className="flex items-center space-x-3">
                          <StatusIcon className="h-5 w-5 text-gray-400" />
                          <div>
                            <h3 className="font-semibold text-gray-900">
                              {payment.project?.title || "Untitled Project"}
                            </h3>
                            <p className="text-xs text-gray-500">
                              {payment.project?.client?.name || "No client"} •
                              {payment.paymentHistories?.length > 0
                                ? ` ${payment.paymentHistories.length} payment(s) made`
                                : " No payments yet"}
                            </p>
                          </div>
                        </div>
                      </div>

                      {/* Amounts */}
                      <div className="flex flex-col md:flex-row md:items-center gap-3">
                        <div className="text-right">
                          <div className="font-bold text-lg text-gray-900">
                            ₹{payment.amount.toLocaleString()}
                          </div>
                          <div className="text-xs text-gray-500">
                            Paid: ₹{totalPaid.toLocaleString()} • Remaining: ₹
                            {remainingAmount.toLocaleString()}
                          </div>
                          {payment.dueDate && (
                            <div
                              className={`text-xs ${
                                payment.isOverdue
                                  ? "text-red-600 font-bold"
                                  : "text-gray-400"
                              }`}
                            >
                              Due{" "}
                              {format(
                                new Date(payment.dueDate),
                                "MMM dd, yyyy"
                              )}
                            </div>
                          )}
                        </div>

                        {/* Status + Progress */}
                        <div className="flex flex-col items-end gap-2">
                          <Badge
                            className={
                              statusConfig.className +
                              " px-3 py-1 font-semibold"
                            }
                          >
                            {statusConfig.label}
                          </Badge>
                          {totalPaid > 0 && (
                            <div className="w-24">
                              <Progress
                                value={paymentProgress}
                                className="h-2"
                              />
                              <p className="text-xs text-gray-500 mt-1">
                                {Math.round(paymentProgress)}% paid
                              </p>
                            </div>
                          )}
                        </div>

                        {/* Actions */}
                        <div className="flex items-center space-x-2">
                          <Button
                            variant="ghost"
                            size="sm"
                            className="hover:bg-green-50"
                            onClick={() => handleAddPayment(payment)}
                          >
                            <CreditCard className="w-4 h-4" />
                          </Button>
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
                              <DropdownMenuItem
                                onClick={() => handleAddPayment(payment)}
                              >
                                <CreditCard className="mr-2 h-4 w-4" />
                                Record Payment
                              </DropdownMenuItem>
                              <DropdownMenuItem
                                onClick={() => handleEditPayment(payment)}
                              >
                                <Edit className="mr-2 h-4 w-4" />
                                Edit Invoice
                              </DropdownMenuItem>
                              <DropdownMenuItem>
                                <Receipt className="mr-2 h-4 w-4" />
                                Download Invoice
                              </DropdownMenuItem>
                              <DropdownMenuItem
                                onClick={() => handleDeletePayment(payment)}
                                className="text-red-600 focus:text-red-600"
                              >
                                <Trash2 className="mr-2 h-4 w-4" />
                                Delete
                              </DropdownMenuItem>
                            </DropdownMenuContent>
                          </DropdownMenu>
                        </div>
                      </div>
                    </div>

                    {/* Payment History */}
                    {payment.paymentHistories?.length > 0 && (
                      <div className="border-t bg-gray-50/70 p-4">
                        <div className="flex items-center gap-2 mb-3">
                          <History className="h-4 w-4 text-gray-500" />
                          <span className="text-sm font-medium text-gray-700">
                            Payment History
                          </span>
                        </div>
                        <div className="space-y-2">
                          {payment.paymentHistories
                            .slice(0, 3)
                            .map((history: any) => (
                              <div
                                key={history.id}
                                className="flex items-center justify-between text-sm"
                              >
                                <div className="flex items-center gap-2">
                                  <div className="w-2 h-2 bg-green-400 rounded-full"></div>
                                  <span className="text-gray-600">
                                    {format(
                                      new Date(history.paymentDate),
                                      "MMM dd, yyyy"
                                    )}
                                  </span>
                                  <span className="text-gray-500">
                                    via {history.method.replace("_", " ")}
                                  </span>
                                </div>
                                <span className="font-medium text-green-600">
                                  ₹{history.amount.toLocaleString()}
                                </span>
                              </div>
                            ))}
                          {payment.paymentHistories.length > 3 && (
                            <div className="text-xs text-gray-500 text-center pt-2">
                              +{payment.paymentHistories.length - 3} more
                              payments
                            </div>
                          )}
                        </div>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          ) : (
            <div className="text-center py-20">
              <DollarSign className="mx-auto h-12 w-12 text-blue-200 mb-4" />
              <h3 className="text-xl font-bold text-gray-900 mb-2">
                No payments found
              </h3>
              <p className="text-gray-500 mb-5">
                Start tracking your project payments
              </p>
              <Button
                onClick={() => setIsCreateDialogOpen(true)}
                className="bg-gradient-to-r from-blue-500 to-indigo-500 text-white font-bold shadow hover:from-blue-600 hover:to-indigo-600"
              >
                <Plus className="mr-2 h-4 w-4" />
                Add Payment
              </Button>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Dialogs */}
      <CreatePaymentDialog
        open={isCreateDialogOpen}
        onOpenChange={setIsCreateDialogOpen}
      />
      <EditPaymentDialog
        open={isEditDialogOpen}
        onOpenChange={setIsEditDialogOpen}
        payment={selectedPayment}
      />
      <DeletePaymentDialog
        open={isDeleteDialogOpen}
        onOpenChange={setIsDeleteDialogOpen}
        payment={selectedPayment}
      />
      <AddPaymentHistoryDialog
        open={isAddPaymentDialogOpen}
        onOpenChange={setIsAddPaymentDialogOpen}
        fixedPayment={selectedPayment}
      />
    </div>
  );
}
