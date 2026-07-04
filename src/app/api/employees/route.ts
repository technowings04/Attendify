import { NextRequest, NextResponse } from "next/server";
import { db } from "@/db";
import { employees, departments } from "@/db/schema";
import { eq, ilike, or, desc, sql } from "drizzle-orm";

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const search = searchParams.get("search");
    const status = searchParams.get("status");
    const departmentId = searchParams.get("departmentId");

    let query = db
      .select({
        id: employees.id,
        employeeId: employees.employeeId,
        firstName: employees.firstName,
        lastName: employees.lastName,
        email: employees.email,
        phone: employees.phone,
        position: employees.position,
        departmentId: employees.departmentId,
        departmentName: departments.name,
        status: employees.status,
        hireDate: employees.hireDate,
        baseSalary: employees.baseSalary,
        hourlyRate: employees.hourlyRate,
        bankAccount: employees.bankAccount,
        taxId: employees.taxId,
        address: employees.address,
        avatarUrl: employees.avatarUrl,
        createdAt: employees.createdAt,
      })
      .from(employees)
      .leftJoin(departments, eq(employees.departmentId, departments.id))
      .orderBy(desc(employees.createdAt))
      .$dynamic();

    const conditions = [];
    if (search) {
      conditions.push(
        or(
          ilike(employees.firstName, `%${search}%`),
          ilike(employees.lastName, `%${search}%`),
          ilike(employees.email, `%${search}%`),
          ilike(employees.employeeId, `%${search}%`)
        )
      );
    }
    if (status) {
      conditions.push(eq(employees.status, status as "active" | "inactive" | "on_leave" | "terminated"));
    }
    if (departmentId) {
      conditions.push(eq(employees.departmentId, parseInt(departmentId)));
    }

    if (conditions.length > 0) {
      for (const cond of conditions) {
        if (cond) query = query.where(cond);
      }
    }

    const result = await query;
    return NextResponse.json(result);
  } catch (error) {
    console.error("Error fetching employees:", error);
    return NextResponse.json({ error: "Failed to fetch employees" }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const [employee] = await db.insert(employees).values({
      employeeId: body.employeeId,
      firstName: body.firstName,
      lastName: body.lastName,
      email: body.email,
      phone: body.phone,
      position: body.position,
      departmentId: body.departmentId ? parseInt(body.departmentId) : null,
      status: body.status || "active",
      hireDate: body.hireDate,
      baseSalary: body.baseSalary,
      hourlyRate: body.hourlyRate,
      bankAccount: body.bankAccount,
      taxId: body.taxId,
      address: body.address,
    }).returning();

    return NextResponse.json(employee, { status: 201 });
  } catch (error) {
    console.error("Error creating employee:", error);
    return NextResponse.json({ error: "Failed to create employee" }, { status: 500 });
  }
}
