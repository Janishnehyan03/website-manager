import { prisma } from "@/lib/db";
import { NextResponse } from "next/server";

export async function GET(req: Request, context: any) {
  const { params } = context;

  const client = await prisma.client.findUnique({
    where: { id: params.id.toString() },
  });

  if (!client) {
    return NextResponse.json({ error: "Client not found" }, { status: 404 });
  }

  return NextResponse.json(client, { status: 200 });
}

export async function PUT(req: Request, context: any) {
  const { params } = context;
  const body = await req.json();

  try {
    const client = await prisma.client.update({
      where: { id: params.id.toString() },
      data: body,
    });

    return NextResponse.json(client, { status: 200 });
  } catch (error) {
    console.error("Error updating client:", error);
    return NextResponse.json(
      { error: "Failed to update client" },
      { status: 500 }
    );
  }
}