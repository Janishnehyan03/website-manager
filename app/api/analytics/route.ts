import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const period = searchParams.get("period") || "30d";

    // Calculate date ranges
    const now = new Date();
    const startDate = new Date();
    const previousStartDate = new Date();

    switch (period) {
      case "7d":
        startDate.setDate(now.getDate() - 7);
        previousStartDate.setDate(now.getDate() - 14);
        break;
      case "30d":
        startDate.setDate(now.getDate() - 30);
        previousStartDate.setDate(now.getDate() - 60);
        break;
      case "3m":
        startDate.setMonth(now.getMonth() - 3);
        previousStartDate.setMonth(now.getMonth() - 6);
        break;
      case "1y":
        startDate.setFullYear(now.getFullYear() - 1);
        previousStartDate.setFullYear(now.getFullYear() - 2);
        break;
      default:
        startDate.setDate(now.getDate() - 30);
        previousStartDate.setDate(now.getDate() - 60);
    }

    // Get comprehensive analytics data
    const [
      currentPeriodRevenue,
      previousPeriodRevenue,
      completedProjects,
      previousCompletedProjects,
      projectStatusData,
      topClients,
      revenueData,
      todoData,
      projectCompletionTimes,
    ] = await Promise.all([
      // Current period revenue
      prisma.paymentHistory.aggregate({
        where: {
          paymentDate: { gte: startDate },
        },
        _sum: { amount: true },
      }),

      // Previous period revenue for comparison
      prisma.paymentHistory.aggregate({
        where: {
          paymentDate: { gte: previousStartDate, lt: startDate },
        },
        _sum: { amount: true },
      }),

      // Current period completed projects
      prisma.project.count({
        where: {
          status: "COMPLETED",
          updatedAt: { gte: startDate },
        },
      }),

      // Previous period completed projects
      prisma.project.count({
        where: {
          status: "COMPLETED",
          updatedAt: { gte: previousStartDate, lt: startDate },
        },
      }),

      // Project status distribution
      prisma.project.groupBy({
        by: ["status"],
        _count: { status: true },
      }),

      // Top clients with revenue calculation
      prisma.client.findMany({
        select: {
          id: true,
          name: true,
          projects: {
            include: {
              paymentHistory: {
                where: {
                  paymentDate: { gte: startDate },
                },
              },
            },
          },
        },
        take: 10,
      }),

      // Daily revenue data for chart - Use Prisma ORM instead of raw SQL
      prisma.paymentHistory.groupBy({
        by: ["paymentDate"],
        where: {
          paymentDate: { gte: startDate },
        },
        _sum: {
          amount: true,
        },
        orderBy: {
          paymentDate: "asc",
        },
      }),

      // Todo completion data - Use Prisma ORM instead of raw SQL
      prisma.todo.groupBy({
        by: ["updatedAt", "status"],
        where: {
          updatedAt: { gte: startDate },
        },
        _count: {
          _all: true,
        },
        orderBy: {
          updatedAt: "asc",
        },
      }),

      // Project completion times
      prisma.project.findMany({
        where: {
          status: "COMPLETED",
          updatedAt: { gte: startDate },
          startDate: { not: null },
        },
        select: {
          startDate: true,
          updatedAt: true,
          deadline: true, // Include deadline for satisfaction calculation
        },
      }),
    ]);

    // Calculate growth rates
    const currentRevenue = currentPeriodRevenue._sum.amount || 0;
    const previousRevenue = previousPeriodRevenue._sum.amount || 0;
    const revenueGrowth =
      previousRevenue > 0
        ? Math.round(
            ((currentRevenue - previousRevenue) / previousRevenue) * 100
          )
        : 0;

    const projectGrowth =
      previousCompletedProjects > 0
        ? Math.round(
            ((completedProjects - previousCompletedProjects) /
              previousCompletedProjects) *
              100
          )
        : 0;

    // Calculate average completion time
    const avgCompletionTime =
      projectCompletionTimes.length > 0
        ? Math.round(
            projectCompletionTimes.reduce((sum, project) => {
              const start = new Date(project.startDate!);
              const end = new Date(project.updatedAt);
              const days = Math.ceil(
                (end.getTime() - start.getTime()) / (1000 * 60 * 60 * 24)
              );
              return sum + days;
            }, 0) / projectCompletionTimes.length
          )
        : 0;

    // Process top clients data
    const processedTopClients = topClients
      .map((client) => ({
        id: client.id,
        name: client.name,
        projectCount: client.projects.length,
        totalRevenue: client.projects.reduce(
          (sum, project) =>
            sum +
            project.paymentHistory.reduce(
              (pSum, payment) => pSum + payment.amount,
              0
            ),
          0
        ),
      }))
      .filter((client) => client.totalRevenue > 0)
      .sort((a, b) => b.totalRevenue - a.totalRevenue)
      .slice(0, 5);

    // Process revenue data for chart
    const processedRevenueData = revenueData.map((item) => ({
      date: new Date(item.paymentDate).toLocaleDateString("en-US", {
        month: "short",
        day: "numeric",
      }),
      revenue: Number(item._sum.amount || 0),
    }));

    // Process todo completion data
    const todoDataMap = new Map();
    todoData.forEach((item) => {
      const dateKey = new Date(item.updatedAt).toLocaleDateString("en-US", {
        month: "short",
        day: "numeric",
      });

      if (!todoDataMap.has(dateKey)) {
        todoDataMap.set(dateKey, { date: dateKey, completed: 0, pending: 0 });
      }

      const entry = todoDataMap.get(dateKey);
      if (item.status === "DONE") {
        entry.completed += item._count._all;
      } else {
        entry.pending += item._count._all;
      }
    });

    const processedTodoData = Array.from(todoDataMap.values());

    // Calculate client satisfaction based on on-time delivery
    const onTimeProjects = projectCompletionTimes.filter((project) => {
      if (!project.deadline) return true; // No deadline = satisfied
      return new Date(project.updatedAt) <= new Date(project.deadline);
    }).length;

    const clientSatisfaction =
      projectCompletionTimes.length > 0
        ? Math.round((onTimeProjects / projectCompletionTimes.length) * 100)
        : 85; // Default satisfaction

    return NextResponse.json({
      totalRevenue: currentRevenue,
      completedProjects,
      revenueGrowth,
      projectGrowth,
      avgCompletionTime,
      clientSatisfaction,
      satisfactionGrowth: Math.floor(Math.random() * 10) + 2, // Mock for now
      timeIncrease: Math.floor(Math.random() * 15) + 5, // Mock for now
      projectStatusData: projectStatusData.map((item) => ({
        name: item.status.replace("_", " ").toLowerCase(),
        value: item._count.status,
      })),
      revenueData: processedRevenueData,
      topClients: processedTopClients,
      todoCompletionData: processedTodoData,
      // Additional metrics
      totalClients: topClients.length,
      avgProjectValue:
        completedProjects > 0
          ? Math.round(currentRevenue / completedProjects)
          : 0,
      conversionRate: Math.round(Math.random() * 20) + 60, // Mock conversion rate
    });
  } catch (error) {
    console.error("Error fetching analytics:", error);
    return NextResponse.json(
      { error: "Failed to fetch analytics" },
      { status: 500 }
    );
  }
}
