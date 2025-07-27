'use client'

import { useEffect } from 'react'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import * as z from 'zod'
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from '@/app/components/ui/dialog'
import { Button } from '@/app/components/ui/button'
import { Input } from '@/app/components/ui/input'
import {
  Form,
  FormField,
  FormItem,
  FormLabel,
  FormControl,
  FormMessage,
} from '@/app/components/ui/form'
import {
  Select,
  SelectTrigger,
  SelectValue,
  SelectContent,
  SelectItem,
} from '@/app/components/ui/select'

const paymentSchema = z.object({
  projectId: z.string().min(1),
  amount: z.number().min(0.01),
  currency: z.string(),
  paymentTerms: z.string().optional(),
  dueDate: z.string().min(1),
  status: z.enum(['PENDING','PARTIAL','PAID']),
})

type PaymentForm = z.infer<typeof paymentSchema>

interface EditPaymentDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  payment: any
}

export function EditPaymentDialog({ open, onOpenChange, payment }: EditPaymentDialogProps) {
  const queryClient = useQueryClient()
  const form = useForm<PaymentForm>({
    resolver: zodResolver(paymentSchema),
    defaultValues: {
      projectId: '',
      amount: 0,
      currency: 'USD',
      paymentTerms: '',
      dueDate: '',
      status: 'PENDING',
    }
  })

  // load existing payment
  useEffect(() => {
    if (open && payment) {
      form.reset({
        projectId: payment.projectId || '',
        amount: payment.amount,
        currency: payment.currency,
        paymentTerms: payment.paymentTerms || '',
        dueDate: new Date(payment.dueDate).toISOString().slice(0,10),
        status: payment.status,
      })
    }
  }, [open, payment, form])

  const { data: projects } = useQuery({
    queryKey: ['projects'],
    queryFn: () => fetch('/api/projects').then(r => r.json()),
    enabled: open
  })

  const updateMutation = useMutation({
    mutationFn: (data: PaymentForm) =>
      fetch(`/api/payments/${payment.id}`, {
        method: 'PUT',
        headers: {'Content-Type':'application/json'},
        body: JSON.stringify({...data, dueDate: new Date(data.dueDate)}),
      }).then(r => {
        if (!r.ok) throw new Error('Update failed')
        return r.json()
      }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['payments'] })
      queryClient.invalidateQueries({ queryKey: ['payment-stats'] })
      onOpenChange(false)
    }
  })

  const onSubmit = (data: PaymentForm) => updateMutation.mutate(data)

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Edit Payment</DialogTitle>
          <DialogDescription>Adjust amount, status, due date, etc.</DialogDescription>
        </DialogHeader>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
            <FormField control={form.control} name="projectId" render={({ field })=>
              <FormItem>
                <FormLabel>Project</FormLabel>
                <FormControl>
                  <Select onValueChange={field.onChange} value={field.value}>
                    <SelectTrigger><SelectValue placeholder="Select project"/></SelectTrigger>
                    <SelectContent>
                      {projects?.map((p: any)=><SelectItem key={p.id} value={p.id}>{p.title}</SelectItem>)}
                    </SelectContent>
                  </Select>
                </FormControl>
                <FormMessage/>
              </FormItem>
            }/>

            <FormField control={form.control} name="amount" render={({ field })=>
              <FormItem>
                <FormLabel>Amount</FormLabel>
                <FormControl>
                  <Input type="number" step="0.01" {...field}/>
                </FormControl>
                <FormMessage/>
              </FormItem>
            }/>

            <FormField control={form.control} name="currency" render={({ field })=>
              <FormItem>
                <FormLabel>Currency</FormLabel>
                <FormControl>
                  <Select onValueChange={field.onChange} value={field.value}>
                    <SelectTrigger><SelectValue/></SelectTrigger>
                    <SelectContent>
                      {['USD','EUR','GBP','INR'].map(c=><SelectItem key={c} value={c}>{c}</SelectItem>)}
                    </SelectContent>
                  </Select>
                </FormControl>
                <FormMessage/>
              </FormItem>
            }/>

            <FormField control={form.control} name="dueDate" render={({ field })=>
              <FormItem>
                <FormLabel>Due Date</FormLabel>
                <FormControl>
                  <Input type="date" {...field}/>
                </FormControl>
                <FormMessage/>
              </FormItem>
            }/>

            <FormField control={form.control} name="status" render={({ field })=>
              <FormItem>
                <FormLabel>Status</FormLabel>
                <FormControl>
                  <Select onValueChange={field.onChange} value={field.value}>
                    <SelectTrigger><SelectValue/></SelectTrigger>
                    <SelectContent>
                      {['PENDING','PARTIAL','PAID'].map(s=><SelectItem key={s} value={s}>{s}</SelectItem>)}
                    </SelectContent>
                  </Select>
                </FormControl>
                <FormMessage/>
              </FormItem>
            }/>

            <FormField control={form.control} name="paymentTerms" render={({ field })=>
              <FormItem>
                <FormLabel>Terms</FormLabel>
                <FormControl><Input {...field}/></FormControl>
                <FormMessage/>
              </FormItem>
            }/>

            <DialogFooter>
              <Button variant="outline" onClick={()=>onOpenChange(false)}>Cancel</Button>
              <Button type="submit" disabled={updateMutation.isPending}>Save</Button>
            </DialogFooter>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  )
}
