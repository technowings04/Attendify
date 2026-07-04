import { NextResponse } from "next/server";
import { db } from "@/db";
import { payroll } from "@/db/schema";
import { sql, eq, and } from "drizzle-orm";

export async function GET() {
  try {
    const now = new Date();
    const currentMonth = now.getMonth() + 1;
    const currentYear = now.getFullYear();

    const [monthlyTotal] = await db
      .select({
        totalNet: sql<string>`coalesce(sum(${payroll.netSalary}), 0)`,
        totalBase: sql<string>`coalesce(sum(${payroll.baseSalary}), 0)`,
        totalOvertimePay: sql<string>`coalesce(sum(${payroll.overtimePay}), 0)`,
        totalBonus: sql<string>`coalesce(sum(${payroll.bonus}), 0)`,
        totalDeductions: sql<string>`coalesce(sum(${payroll.deductions}), 0)`,
        totalTax: sql<string>`coalesce(sum(${payroll.taxAmount}), 0)`,
        totalInsurance: sql<string>`coalesce(sum(${payroll.insuranceDeduction}), 0)`,
        count: sql<number>`count(*)::int`,
      })
      .from(payroll)
      .where(and(eq(payroll.month, currentMonth), eq(payroll.year, currentYear)));

    const monthlySummary = await db
      .select({
        month: payroll.month,
        year: payroll.year,
        totalNet: sql<string>`sum(${payroll.netSalary})`,
        count: sql<number>`count(*)::int`,
      })
      .from(payroll)
      .where(eq(payroll.year, currentYear))
      .groupBy(payroll.month, payroll.year)
      .orderBy(payroll.month);

    return NextResponse.json({ currentMonth: monthlyTotal, monthlySummary });
  } catch (error) {
    console.error("Error fetching payroll stats:", error);
    return NextResponse.json({ error: "Failed to fetch payroll stats" }, { status: 500 });
  }
}
