import { NextResponse } from 'next/server'
import { prisma } from '@/lib/db'

export async function GET(req: Request, context: any) {
  const { params } = context;

  const payment = await prisma.fixedPayment.findUnique({
    where: { id: params.id.toString() },
    include: {
      project: {
        include: {
          client: true
        }
      },
      paymentHistories: true
    }
  });

  if (!payment) {
    return NextResponse.json({ error: "Payment not found" }, { status: 404 });
  }

  return NextResponse.json(payment, { status: 200 });
}

export async function PUT(request: Request, context: any) {
  const { params } = context;
  try {
    const body = await request.json();

    const updatedPayment = await prisma.fixedPayment.update({
      where: { id: params.id.toString() },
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
    });

    return NextResponse.json(updatedPayment, { status: 200 });
  } catch (error) {
    console.error('Error updating payment:', error);
    return NextResponse.json(
      { error: 'Failed to update payment' },
      { status: 500 }
    );
  }
}

export async function DELETE(request: Request, context: any) {
  const { params } = context;
  try {
    // Check if payment exists and has payment history
    const payment = await prisma.fixedPayment.findUnique({
      where: { id: params.id.toString() },
      include: {
        paymentHistories: true
      }
    });

    if (!payment) {
      return NextResponse.json(
        { error: 'Payment not found' },
        { status: 404 }
      );
    }

    // If payment has history, delete payment histories first
    if (payment.paymentHistories.length > 0) {
      await prisma.paymentHistory.deleteMany({
        where: { fixedPaymentId: params.id.toString() }
      });
    }

    await prisma.fixedPayment.delete({
      where: { id: params.id.toString() }
    });

    return NextResponse.json({ message: 'Payment deleted successfully' }, { status: 200 });
  } catch (error) {
    console.error('Error deleting payment:', error);
    return NextResponse.json(
      { error: 'Failed to delete payment' },
      { status: 500 }
    );
  }
}
