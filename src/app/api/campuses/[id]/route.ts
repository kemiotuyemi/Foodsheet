import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function PATCH(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  try {
    const { name, city, state, isActive } = await request.json();
    const campus = await prisma.campus.update({
      where: { id },
      data: {
        ...(name !== undefined && { name }),
        ...(city !== undefined && { city }),
        ...(state !== undefined && { state }),
        ...(isActive !== undefined && { isActive }),
      },
    });
    return NextResponse.json(campus);
  } catch (error) {
    return NextResponse.json({ error: "Failed to update campus" }, { status: 500 });
  }
}

export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  try {
    await prisma.campus.delete({ where: { id } });
    return NextResponse.json({ success: true });
  } catch (error) {
    return NextResponse.json({ error: "Failed to delete campus" }, { status: 500 });
  }
}
