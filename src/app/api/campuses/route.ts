import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const all = searchParams.get("all");

  try {
    if (all) {
      const campuses = await prisma.campus.findMany({
        where: { isActive: true },
        orderBy: { state: "asc" },
      });
      return NextResponse.json(campuses);
    }

    const campuses = await prisma.campus.findMany({
      orderBy: { state: "asc" },
      include: { _count: { select: { vendors: true } } },
    });
    return NextResponse.json(campuses);
  } catch (error) {
    return NextResponse.json({ error: "Failed to fetch campuses" }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  try {
    const { name, city, state } = await request.json();
    const campus = await prisma.campus.create({
      data: { name, city, state },
    });
    return NextResponse.json(campus, { status: 201 });
  } catch (error) {
    return NextResponse.json({ error: "Failed to create campus" }, { status: 500 });
  }
}
