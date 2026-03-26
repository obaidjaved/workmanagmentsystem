import { NextResponse } from "next/server";
import { PrismaClient } from "@prisma/client";
import { getServerSession } from "next-auth";
import { startOfWeek, endOfWeek } from "date-fns";

const prisma = new PrismaClient();

export async function GET() {
  try {
    const session = await getServerSession();
    if (!session?.user?.email) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    // Find the current active session
    const activeRecord = await prisma.attendance.findFirst({
      where: { 
        user: { email: session.user.email }, 
        checkOut: null 
      },
      orderBy: { checkIn: "desc" },
    });

    return NextResponse.json({ 
      status: activeRecord?.status || "IDLE",
      checkIn: activeRecord?.checkIn || null // Feeds the live timer
    });
  } catch (error) {
    return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
  }
}