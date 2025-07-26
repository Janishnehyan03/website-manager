import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";

export async function GET() {
  try {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const tomorrow = new Date(today);
    tomorrow.setDate(tomorrow.getDate() + 1);

    const [todayTasks, inProgress, totalActive, overdue] = await Promise.all([
      prisma.todo.findMany({
        where: {
          dueDate: {
            gte: today,
            lt: tomorrow,
          },
        },
        take: 5,
        orderBy: { priority: "desc" },
      }),
      prisma.todo.count({
        where: { status: "IN_PROGRESS" },
      }),
      prisma.todo.count({
        where: {
          status: {
            in: ["BACKLOG", "TODO", "IN_PROGRESS", "REVIEW", "TESTING"],
          },
        },
      }),
      prisma.todo.count({
        where: {
          dueDate: { lt: new Date() },
          status: { not: "DONE" },
        },
      }),
    ]);

    return NextResponse.json({
      todayTasks,
      inProgress,
      totalActive,
      overdue,
    });
  } catch (error) {
    return NextResponse.json(
      { error: "Failed to fetch todo overview" },
      { status: 500 }
    );
  }
}
