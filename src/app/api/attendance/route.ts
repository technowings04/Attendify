import { NextRequest, NextResponse } from "next/server";
import { db } from "@/db";
import { attendance, employees } from "@/db/schema";
import { eq, desc, and, gte, lte, sql } from "drizzle-orm";

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const date = searchParams.get("date");
    const employeeId = searchParams.get("employeeId");
    const startDate = searchParams.get("startDate");
    const endDate = searchParams.get("endDate");

    let query = db
      .select({
        id: attendance.id,
        employeeId: attendance.employeeId,
        employeeName: sql<string>`${employees.firstName} || ' ' || ${employees.lastName}`,
        employeeCode: employees.employeeId,
        position: employees.position,
        date: attendance.date,
        checkIn: attendance.checkIn,
        checkOut: attendance.checkOut,
        status: attendance.status,
        hoursWorked: attendance.hoursWorked,
        overtimeHours: attendance.overtimeHours,
        notes: attendance.notes,
      })
      .from(attendance)
      .innerJoin(employees, eq(attendance.employeeId, employees.id))
      .orderBy(desc(attendance.date), desc(attendance.createdAt))
      .$dynamic();

    if (date) {
      query = query.where(eq(attendance.date, date));
    }
    if (employeeId) {
      query = query.where(eq(attendance.employeeId, parseInt(employeeId)));
    }
    if (startDate && endDate) {
      query = query.where(and(gte(attendance.date, startDate), lte(attendance.date, endDate)));
    }

    const result = await query.limit(500);
    return NextResponse.json(result);
  } catch (error) {
    console.error("Error fetching attendance:", error);
    return NextResponse.json({ error: "Failed to fetch attendance" }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const [record] = await db.insert(attendance).values({
      employeeId: parseInt(body.employeeId),
      date: body.date,
      checkIn: body.checkIn || null,
      checkOut: body.checkOut || null,
      status: body.status,
      hoursWorked: body.hoursWorked || "0",
      overtimeHours: body.overtimeHours || "0",
      notes: body.notes,
    }).returning();

    return NextResponse.json(record, { status: 201 });
  } catch (error) {
    console.error("Error creating attendance:", error);
    return NextResponse.json({ error: "Failed to create attendance" }, { status: 500 });
  }
}
