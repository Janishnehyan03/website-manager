import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";

export async function PUT(req: Request, context: any) {
  const { params } = context;
  const id = params?.id?.toString();

  if (!id) {
    return NextResponse.json(
      { error: "Project ID is required in the URL" },
      { status: 400 }
    );
  }

  try {
    const data = await req.json();
    const project = await prisma.project.update({
      where: { id },
      data: {
        title: data.title,
        description: data.description,
        status: data.status,
        clientId: data.clientId,
      },
    });

    return NextResponse.json(project, { status:200 });
  } catch (error) {
    console.error("Error updating project:", error);
    return NextResponse.json(
      { error: "Failed to update project" },
      { status: 500 }
    );
  }
}

export async function GET(req: Request, context: any) {
  const { params } = context;
  const id = params?.id?.toString();

  try {
    const project = await prisma.project.findUnique({
      where: { id },
      include: {
        client: true,
      },
    });

    if (!project) {
      return NextResponse.json({ error: "Project not found" }, { status: 404 });
    }

    return NextResponse.json(project, { status: 200 });
  } catch (error) {
    console.error("Error fetching project:", error);
    return NextResponse.json(
      { error: "Failed to fetch project" },
      { status: 500 }
    );
  }
}
