import { NextResponse } from "next/server";
import { PrismaClient } from "@prisma/client";
import { getServerSession } from "next-auth";

const prisma = new PrismaClient();

export async function POST(req: Request) {
  try {
    const session = await getServerSession();
    if (!session?.user?.email) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { action } = await req.json();
    
    const user = await prisma.user.findUnique({ 
      where: { email: session.user.email } 
    });

    if (!user) {
      return NextResponse.json({ error: "User profile not found" }, { status: 404 });
    }

    const now = new Date();

    if (action === "IN") {
      const record = await prisma.attendance.create({
        data: { userId: user.id, checkIn: now, status: "PRESENT" },
      });
      return NextResponse.json(record);
    }

    const activeRecord = await prisma.attendance.findFirst({
      where: { userId: user.id, checkOut: null },
      orderBy: { checkIn: "desc" },
    });

    if (!activeRecord) {
      return NextResponse.json({ error: "No active shift found" }, { status: 400 });
    }

    let updateData = {};
    if (action === "OUT") updateData = { checkOut: now, status: "PRESENT" };
    else if (action === "BREAK_START") updateData = { status: "ON_BREAK" };
    else if (action === "BREAK_END") updateData = { status: "PRESENT" };

    const updated = await prisma.attendance.update({
      where: { id: activeRecord.id },
      data: updateData,
    });

    return NextResponse.json(updated);

  } catch (error: any) {
    console.error("Attendance API Error:", error);
    // CRITICAL: Always return a JSON object, even on crash
    return NextResponse.json(
      { error: error.message || "Database connection failed" }, 
      { status: 500 }
    );
  }
}