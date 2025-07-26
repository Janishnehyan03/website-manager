import { NextResponse } from 'next/server'
import { prisma } from '@/lib/db'

export async function GET(
  request: Request,
  { params }: { params: { id: string } }
) {
  try {
    const paymentId = params.id

    const payment = await prisma.fixedPayment.findUnique({
      where: { id: paymentId },
      include: {
        project: {
          include: {
            client: true
          }
        },
        paymentHistories: true
      }
    })

    if (!payment) {
      return NextResponse.json(
        { error: 'Payment not found' },
        { status: 404 }
      )
    }

    return NextResponse.json(payment)
  } catch (error) {
    console.error('Error fetching payment:', error)
    return NextResponse.json(
      { error: 'Failed to fetch payment' },
      { status: 500 }
    )
  }
}

export async function PUT(
  request: Request,
  { params }: { params: { id: string } }
) {
  try {
    const body = await request.json()
    const paymentId = params.id

    const updatedPayment = await prisma.fixedPayment.update({
      where: { id: paymentId },
      data: {
        amount: body.amount,
        currency: body.currency,
        paymentTerms: body.paymentTerms,
        dueDate: new Date(body.dueDate),
        status: body.status,
        projectId: body.projectId,
      },
      include: {
        project: {
          include: {
            client: true
          }
        },
        paymentHistories: true
      }
    })

    return NextResponse.json(updatedPayment)
  } catch (error) {
    console.error('Error updating payment:', error)
    return NextResponse.json(
      { error: 'Failed to update payment' },
      { status: 500 }
    )
  }
}

export async function DELETE(
  request: Request,
  { params }: { params: { id: string } }
) {
  try {
    const paymentId = params.id

    // Check if payment exists and has payment history
    const payment = await prisma.fixedPayment.findUnique({
      where: { id: paymentId },
      include: {
        paymentHistories: true
      }
    })

    if (!payment) {
      return NextResponse.json(
        { error: 'Payment not found' },
        { status: 404 }
      )
    }

    // If payment has history, you might want to handle this differently
    // For now, we'll delete the payment histories first, then the payment
    if (payment.paymentHistories.length > 0) {
      await prisma.paymentHistory.deleteMany({
        where: { fixedPaymentId: paymentId }
      })
    }

    await prisma.fixedPayment.delete({
      where: { id: paymentId }
    })

    return NextResponse.json({ message: 'Payment deleted successfully' })
  } catch (error) {
    console.error('Error deleting payment:', error)
    return NextResponse.json(
      { error: 'Failed to delete payment' },
      { status: 500 }
    )
  }
}
