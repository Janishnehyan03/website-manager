import { NextResponse } from 'next/server'
import { prisma } from '@/lib/db'

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url)
    const search = searchParams.get('search')
    const status = searchParams.get('status')
    
    const where: Record<string, unknown> = {}
    
    if (search) {
      where.OR = [
        { project: { title: { contains: search, mode: 'insensitive' } } },
        { project: { client: { name: { contains: search, mode: 'insensitive' } } } }
      ]
    }
    
    if (status) {
      where.status = status
    }

    const payments = await prisma.fixedPayment.findMany({
      where,
      include: {
        project: {
          include: {
            client: true
          }
        },
        paymentHistories: {
          orderBy: {
            paymentDate: 'desc'
          }
        }
      },
      orderBy: {
        createdAt: 'desc'
      }
    })

    // Calculate additional info for each payment
    const enhancedPayments = payments.map(payment => {
      const totalPaid = payment.paymentHistories.reduce((sum, history) => sum + history.amount, 0)
      const remainingAmount = payment.amount - totalPaid
      const paymentProgress = payment.amount > 0 ? (totalPaid / payment.amount) * 100 : 0

      return {
        ...payment,
        totalPaid,
        remainingAmount,
        paymentProgress: Math.round(paymentProgress),
        isOverdue: payment.dueDate < new Date() && payment.status !== 'PAID'
      }
    })

    return NextResponse.json(enhancedPayments)
  } catch (error) {
    console.error('Error fetching payments:', error)
    return NextResponse.json(
      { error: 'Failed to fetch payments' },
      { status: 500 }
    )
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json()
    
    const payment = await prisma.fixedPayment.create({
      data: {
        amount: body.amount,
        currency: body.currency || 'USD',
        paymentTerms: body.paymentTerms,
        dueDate: new Date(body.dueDate),
        status: body.status || 'PENDING',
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

    return NextResponse.json(payment)
  } catch (error) {
    console.error('Error creating payment:', error)
    return NextResponse.json(
      { error: 'Failed to create payment' },
      { status: 500 }
    )
  }
}
