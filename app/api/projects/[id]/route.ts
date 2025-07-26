import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";

export async function PUT(request: Request) {
  try {
    const { pathname } = new URL(request.url);
    const idMatch = pathname.match(/\/projects\/([^\/]+)/);
    const id = idMatch ? idMatch[1] : undefined;
    if (!id) {
      return NextResponse.json(
        { error: "Project ID is required in the URL" },
        { status: 400 }
      );
    }
    const data = await request.json();
    console.log("Updating project with data:", data);
    const project = await prisma.project.update({
      where: { id },
      data: {
        title: data.title,
        description: data.description,
        status: data.status,
        clientId: data.clientId,
      },
    });

    return NextResponse.json(project);
  } catch (error) {
    console.error("Error updating project:", error);
    return NextResponse.json(
      { error: "Failed to update project" },
      { status: 500 }
    );
  }
}
