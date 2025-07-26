import { NextResponse } from 'next/server'
import { prisma } from '@/lib/db'

export async function GET() {
  try {
    const now = new Date()
    const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1)
    
    // Get all fixed payments with their payment histories
    const fixedPaymentsWithHistories = await prisma.fixedPayment.findMany({
      include: {
        paymentHistories: true
      }
    })

    // Calculate stats based on the relationship between fixed payments and their histories
    let totalRevenue = 0
    let pendingAmount = 0
    let overdueAmount = 0
    let monthlyRevenue = 0

    fixedPaymentsWithHistories.forEach(fixedPayment => {
      // Calculate total paid amount for this fixed payment
      const totalPaidForThisPayment = fixedPayment.paymentHistories.reduce(
        (sum, history) => sum + history.amount, 
        0
      )

      // Add to total revenue
      totalRevenue += totalPaidForThisPayment

      // Calculate monthly revenue
      const monthlyPayments = fixedPayment.paymentHistories.filter(
        history => history.paymentDate >= startOfMonth
      )
      monthlyRevenue += monthlyPayments.reduce((sum, payment) => sum + payment.amount, 0)

      // Calculate remaining amount for this fixed payment
      const remainingAmount = fixedPayment.amount - totalPaidForThisPayment

      if (remainingAmount > 0) {
        // Still has outstanding balance
        if (fixedPayment.status === 'PENDING' || fixedPayment.status === 'PARTIAL') {
          pendingAmount += remainingAmount
        }

        // Check if overdue
        if (fixedPayment.dueDate < now && fixedPayment.status !== 'PAID') {
          overdueAmount += remainingAmount
        }
      }
    })

    const stats = {
      totalRevenue,
      pendingAmount,
      monthlyRevenue,
      overdueAmount,
      
      // Additional useful stats
      totalInvoiced: fixedPaymentsWithHistories.reduce((sum, fp) => sum + fp.amount, 0),
      totalOutstanding: pendingAmount,
      collectionRate: fixedPaymentsWithHistories.length > 0 
        ? Math.round((totalRevenue / fixedPaymentsWithHistories.reduce((sum, fp) => sum + fp.amount, 0)) * 100)
        : 0
    }

    return NextResponse.json(stats)
  } catch (error) {
    console.error('Error fetching payment stats:', error)
    return NextResponse.json(
      { error: 'Failed to fetch payment stats' },
      { status: 500 }
    )
  }
}
