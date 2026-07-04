import { NextResponse } from "next/server";
import { db } from "@/db";
import { attendance, employees } from "@/db/schema";
import { eq, sql, and, gte, lte } from "drizzle-orm";

export async function GET() {
  try {
    const today = new Date().toISOString().split("T")[0];
    const thirtyDaysAgo = new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString().split("T")[0];

    // Today's stats
    const todayStats = await db
      .select({
        status: attendance.status,
        count: sql<number>`count(*)::int`,
      })
      .from(attendance)
      .where(eq(attendance.date, today))
      .groupBy(attendance.status);

    // Total active employees
    const [{ count: totalEmployees }] = await db
      .select({ count: sql<number>`count(*)::int` })
      .from(employees)
      .where(eq(employees.status, "active"));

    // Weekly attendance rate (last 7 working days)
    const sevenDaysAgo = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toISOString().split("T")[0];
    const weeklyData = await db
      .select({
        date: attendance.date,
        present: sql<number>`count(*) filter (where ${attendance.status} in ('present', 'late'))::int`,
        total: sql<number>`count(*)::int`,
      })
      .from(attendance)
      .where(and(gte(attendance.date, sevenDaysAgo), lte(attendance.date, today)))
      .groupBy(attendance.date)
      .orderBy(attendance.date);

    // Monthly department-wise attendance
    const deptAttendance = await db.execute(sql`
      SELECT d.name as department, 
        count(*) filter (where a.status in ('present', 'late'))::int as present_days,
        count(*)::int as total_days
      FROM attendance a 
      JOIN employees e ON a.employee_id = e.id 
      JOIN departments d ON e.department_id = d.id
      WHERE a.date >= ${thirtyDaysAgo}
      GROUP BY d.name
    `);

    return NextResponse.json({
      today: {
        present: todayStats.find((s) => s.status === "present")?.count || 0,
        late: todayStats.find((s) => s.status === "late")?.count || 0,
        absent: todayStats.find((s) => s.status === "absent")?.count || 0,
        onLeave: todayStats.find((s) => s.status === "on_leave")?.count || 0,
        halfDay: todayStats.find((s) => s.status === "half_day")?.count || 0,
      },
      totalEmployees,
      weeklyData,
      deptAttendance,
    });
  } catch (error) {
    console.error("Error fetching stats:", error);
    return NextResponse.json({ error: "Failed to fetch stats" }, { status: 500 });
  }
}
