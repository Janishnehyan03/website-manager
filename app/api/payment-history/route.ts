import { NextResponse } from 'next/server'
import { prisma } from '@/lib/db'

export async function POST(request: Request) {
  try {
    const body = await request.json()
    
    // Create payment history record
    const paymentHistory = await prisma.paymentHistory.create({
      data: {
        amount: body.amount,
        paymentDate: new Date(body.paymentDate),
        method: body.method,
        transactionId: body.transactionId,
        notes: body.notes,
        invoiceNumber: body.invoiceNumber,
        projectId: body.projectId,
        fixedPaymentId: body.fixedPaymentId,
      }
    })

    // Update the fixed payment status based on total payments
    const fixedPayment = await prisma.fixedPayment.findUnique({
      where: { id: body.fixedPaymentId },
      include: { paymentHistories: true }
    })

    if (fixedPayment) {
      const totalPaid = fixedPayment.paymentHistories.reduce((sum, p) => sum + p.amount, 0)
      let newStatus = 'PENDING'

      if (totalPaid >= fixedPayment.amount) {
        newStatus = 'PAID'
      } else if (totalPaid > 0) {
        newStatus = 'PARTIAL'
      }

      await prisma.fixedPayment.update({
        where: { id: body.fixedPaymentId },
        data: { status: newStatus as 'PAID' | 'PENDING' | 'PARTIAL' }
      })
    }

    return NextResponse.json(paymentHistory)
  } catch (error) {
    console.error('Error creating payment history:', error)
    return NextResponse.json(
      { error: 'Failed to create payment history' },
      { status: 500 }
    )
  }
}
