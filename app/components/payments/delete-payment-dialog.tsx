"use client";

import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/app/components/ui/alert-dialog";
import { useMutation, useQueryClient } from "@tanstack/react-query";

interface DeletePaymentDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  payment: any;
}

export function DeletePaymentDialog({
  open,
  onOpenChange,
  payment,
}: DeletePaymentDialogProps) {
  const qc = useQueryClient();
  const del = useMutation({
    mutationFn: () =>
      fetch(`/api/payments/${payment.id}`, { method: "DELETE" }).then((r) => {
        if (!r.ok) throw new Error("Delete failed");
        return r.json();
      }),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["payments"] as const });
      qc.invalidateQueries({ queryKey: ["payment-stats"] as const });
      onOpenChange(false);
    },
  });

  return (
    <AlertDialog open={open} onOpenChange={onOpenChange}>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>Delete Payment?</AlertDialogTitle>
          <AlertDialogDescription>
            This action cannot be undone.
            <br />
            Project: {payment?.project?.title}
            <br />
            Amount: ${payment?.amount}
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel>Cancel</AlertDialogCancel>
          <AlertDialogAction
            onClick={() => del.mutate()}
            className="bg-red-600 hover:bg-red-700"
            disabled={del.isPending}
          >
            {del.isPending ? "Deleting…" : "Delete"}
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}
