import { NextRequest, NextResponse } from "next/server";
import { db } from "@/db";
import { payroll, employees } from "@/db/schema";
import { eq, desc, and, sql } from "drizzle-orm";

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const month = searchParams.get("month");
    const year = searchParams.get("year");
    const status = searchParams.get("status");

    let query = db
      .select({
        id: payroll.id,
        employeeId: payroll.employeeId,
        employeeName: sql<string>`${employees.firstName} || ' ' || ${employees.lastName}`,
        employeeCode: employees.employeeId,
        position: employees.position,
        month: payroll.month,
        year: payroll.year,
        baseSalary: payroll.baseSalary,
        workingDays: payroll.workingDays,
        daysWorked: payroll.daysWorked,
        overtimeHours: payroll.overtimeHours,
        overtimePay: payroll.overtimePay,
        bonus: payroll.bonus,
        deductions: payroll.deductions,
        taxAmount: payroll.taxAmount,
        insuranceDeduction: payroll.insuranceDeduction,
        netSalary: payroll.netSalary,
        status: payroll.status,
        paidAt: payroll.paidAt,
        createdAt: payroll.createdAt,
      })
      .from(payroll)
      .innerJoin(employees, eq(payroll.employeeId, employees.id))
      .orderBy(desc(payroll.year), desc(payroll.month))
      .$dynamic();

    const conditions = [];
    if (month) conditions.push(eq(payroll.month, parseInt(month)));
    if (year) conditions.push(eq(payroll.year, parseInt(year)));
    if (status) conditions.push(eq(payroll.status, status as "draft" | "processed" | "paid"));
    if (conditions.length > 0) {
      query = query.where(and(...conditions));
    }

    const result = await query;
    return NextResponse.json(result);
  } catch (error) {
    console.error("Error fetching payroll:", error);
    return NextResponse.json({ error: "Failed to fetch payroll" }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const [record] = await db.insert(payroll).values({
      employeeId: parseInt(body.employeeId),
      month: parseInt(body.month),
      year: parseInt(body.year),
      baseSalary: body.baseSalary,
      workingDays: parseInt(body.workingDays),
      daysWorked: parseInt(body.daysWorked),
      overtimeHours: body.overtimeHours || "0",
      overtimePay: body.overtimePay || "0",
      bonus: body.bonus || "0",
      deductions: body.deductions || "0",
      taxAmount: body.taxAmount || "0",
      insuranceDeduction: body.insuranceDeduction || "0",
      netSalary: body.netSalary,
      status: body.status || "draft",
    }).returning();
    return NextResponse.json(record, { status: 201 });
  } catch (error) {
    return NextResponse.json({ error: "Failed to create payroll" }, { status: 500 });
  }
}
