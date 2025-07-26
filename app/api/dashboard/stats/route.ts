import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";

export async function GET() {
  try {
    const [activeProjects, totalClients, pendingTodos, monthlyRevenue] =
      await Promise.all([
        prisma.project.count({
          where: { status: "ACTIVE" },
        }),
        prisma.client.count(),
        prisma.todo.count({
          where: {
            status: {
              in: ["BACKLOG", "TODO", "IN_PROGRESS", "REVIEW", "TESTING"],
            },
          },
        }),
        prisma.paymentHistory.aggregate({
          where: {
            paymentDate: {
              gte: new Date(new Date().getFullYear(), new Date().getMonth(), 1),
            },
          },
          _sum: { amount: true },
        }),
      ]);

    return NextResponse.json({
      activeProjects,
      totalClients,
      pendingTodos,
      monthlyRevenue: monthlyRevenue._sum.amount || 0,
    });
  } catch (error) {
    return NextResponse.json(
      { error: "Failed to fetch dashboard stats" },
      { status: 500 }
    );
  }
}
