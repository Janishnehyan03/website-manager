import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const projectId = searchParams.get("projectId");
    const status = searchParams.get("status");

    const where: any = {};
    if (projectId) where.projectId = projectId;
    if (status) where.status = status;

    const todos = await prisma.todo.findMany({
      where,
      include: {
        project: {
          include: {
            client: true,
          },
        },
      },
      orderBy: [{ priority: "desc" }, { createdAt: "desc" }],
    });

    return NextResponse.json(todos);
  } catch (error) {
    return NextResponse.json(
      { error: "Failed to fetch todos" },
      { status: 500 }
    );
  }
}

export async function POST(request: Request) {

  if (!request.body) {
    return NextResponse.json(
      { error: "No request body found" },
      { status: 400 }
    );
  }

  try {
    const body = await request.json();

    const {
      imageUrls = [],  // default to empty array
      videoUrls = [],  // default to empty array
      tags = [],
      dependencies = [],
      ...rest
    } = body;

    const todo = await prisma.todo.create({
      data: {
        ...rest,
        tags,
        dependencies,
        imageUrls,
        videoUrls,
      },
      include: {
        project: {
          include: {
            client: true,
          },
        },
      },
    });

    return NextResponse.json(todo);
  } catch (error) {
    console.error("Error creating todo:", error);
    return NextResponse.json(
      { error: "Failed to create todo" },
      { status: 500 }
    );
  }
}


