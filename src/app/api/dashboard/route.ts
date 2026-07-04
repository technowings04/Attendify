import { NextResponse } from "next/server";
import { db } from "@/db";
import { employees, attendance, leaveRequests, payroll, departments } from "@/db/schema";
import { eq, sql, and, gte, lte, desc } from "drizzle-orm";

export async function GET() {
  try {
    const today = new Date().toISOString().split("T")[0];
    const currentMonth = new Date().getMonth() + 1;
    const currentYear = new Date().getFullYear();

    // Employee counts
    const [empCounts] = await db.select({
      total: sql<number>`count(*)::int`,
      active: sql<number>`count(*) filter (where ${employees.status} = 'active')::int`,
      onLeave: sql<number>`count(*) filter (where ${employees.status} = 'on_leave')::int`,
    }).from(employees);

    // Today's attendance
    const [todayAttendance] = await db.select({
      present: sql<number>`count(*) filter (where ${attendance.status} = 'present')::int`,
      late: sql<number>`count(*) filter (where ${attendance.status} = 'late')::int`,
      absent: sql<number>`count(*) filter (where ${attendance.status} = 'absent')::int`,
      halfDay: sql<number>`count(*) filter (where ${attendance.status} = 'half_day')::int`,
      onLeave: sql<number>`count(*) filter (where ${attendance.status} = 'on_leave')::int`,
    }).from(attendance).where(eq(attendance.date, today));

    // Pending leaves
    const [pendingLeaves] = await db.select({
      count: sql<number>`count(*)::int`,
    }).from(leaveRequests).where(eq(leaveRequests.status, "pending"));

    // This month payroll total
    const [payrollTotal] = await db.select({
      total: sql<string>`coalesce(sum(${payroll.netSalary}), 0)`,
      processed: sql<number>`count(*) filter (where ${payroll.status} = 'paid')::int`,
      pending: sql<number>`count(*) filter (where ${payroll.status} in ('draft', 'processed'))::int`,
    }).from(payroll).where(and(eq(payroll.month, currentMonth), eq(payroll.year, currentYear)));

    // Department distribution
    const deptDist = await db.select({
      name: departments.name,
      count: sql<number>`count(${employees.id})::int`,
    }).from(departments)
      .leftJoin(employees, eq(departments.id, employees.departmentId))
      .groupBy(departments.name);

    // Recent attendance (last 7 days trend)
    const sevenDaysAgo = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toISOString().split("T")[0];
    const attendanceTrend = await db.select({
      date: attendance.date,
      present: sql<number>`count(*) filter (where ${attendance.status} in ('present', 'late'))::int`,
      absent: sql<number>`count(*) filter (where ${attendance.status} = 'absent')::int`,
      total: sql<number>`count(*)::int`,
    }).from(attendance)
      .where(and(gte(attendance.date, sevenDaysAgo), lte(attendance.date, today)))
      .groupBy(attendance.date)
      .orderBy(attendance.date);

    // Recent leave requests
    const recentLeaves = await db.select({
      id: leaveRequests.id,
      employeeName: sql<string>`${employees.firstName} || ' ' || ${employees.lastName}`,
      leaveType: leaveRequests.leaveType,
      startDate: leaveRequests.startDate,
      endDate: leaveRequests.endDate,
      totalDays: leaveRequests.totalDays,
      status: leaveRequests.status,
    }).from(leaveRequests)
      .innerJoin(employees, eq(leaveRequests.employeeId, employees.id))
      .orderBy(desc(leaveRequests.createdAt))
      .limit(5);

    return NextResponse.json({
      employees: empCounts,
      todayAttendance: todayAttendance || { present: 0, late: 0, absent: 0, halfDay: 0, onLeave: 0 },
      pendingLeaves: pendingLeaves?.count || 0,
      payroll: {
        total: payrollTotal?.total || "0",
        processed: payrollTotal?.processed || 0,
        pending: payrollTotal?.pending || 0,
      },
      departmentDistribution: deptDist,
      attendanceTrend,
      recentLeaves,
    });
  } catch (error) {
    console.error("Dashboard error:", error);
    return NextResponse.json({ error: "Failed to fetch dashboard" }, { status: 500 });
  }
}
