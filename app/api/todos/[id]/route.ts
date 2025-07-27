import { prisma } from "@/lib/db";
import { NextResponse } from "next/server";

export async function PATCH(req: Request, context: any) {
  const { params } = context;
  try {
    const body = await req.json();
    const { id } = params;

    const todo = await prisma.todo.update({
      where: { id: id.toString() },
      data: {
        ...body,
        tags: body.tags || [],
        dependencies: body.dependencies || [],
      },
      include: {
        project: {
          include: {
            client: true,
          },
        },
      },
    });

    return NextResponse.json(todo, { status: 200 });
  } catch (error) {
    return NextResponse.json(
      { error: "Failed to update todo" },
      { status: 500 }
    );
  }
}

export async function DELETE(req: Request, context: any) {
  const { params } = context;
  try {
    const { id } = params;

    const todo = await prisma.todo.delete({
      where: { id: id.toString() },
    });

    return NextResponse.json(todo, { status: 200 });
  } catch (error) {
    return NextResponse.json(
      { error: "Failed to delete todo" },
      { status: 500 }
    );
  }
}
