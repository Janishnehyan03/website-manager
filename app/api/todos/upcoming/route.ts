import { NextResponse } from 'next/server'
import { prisma } from '@/lib/db'

export async function GET() {
  try {
    const today = new Date()
    today.setHours(0, 0, 0, 0)

    const sevenDaysOut = new Date(today)
    sevenDaysOut.setDate(sevenDaysOut.getDate() + 7)

    const upcoming = await prisma.todo.findMany({
      where: {
        dueDate: { gte: today, lte: sevenDaysOut },
        status: { not: 'DONE' },
      },
      orderBy: [{ dueDate: 'asc' }, { priority: 'desc' }],
      include: {
        project: { include: { client: true } },
      },
      take: 8,
    })

    return NextResponse.json(upcoming)
  } catch (e) {
    console.error(e)
    return NextResponse.json(
      { error: 'Failed to fetch upcoming deadlines' },
      { status: 500 }
    )
  }
}
