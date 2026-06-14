import { NextResponse } from "next/server";

const appointments: any[] = [];

export async function PATCH(
  request: Request,
  { params }: { params: { id: string } }
) {
  try {
    const body = await request.json();
    return NextResponse.json({ id: params.id, ...body, updatedAt: new Date().toISOString() });
  } catch {
    return NextResponse.json({ error: "Invalid request" }, { status: 400 });
  }
}

export async function DELETE(
  _request: Request,
  { params }: { params: { id: string } }
) {
  return NextResponse.json({ success: true, id: params.id });
}
