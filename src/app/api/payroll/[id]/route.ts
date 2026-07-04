import { NextRequest, NextResponse } from "next/server";
import { db } from "@/db";
import { payroll } from "@/db/schema";
import { eq } from "drizzle-orm";

export async function PUT(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params;
    const body = await request.json();
    const updateData: Record<string, unknown> = {};
    if (body.status) updateData.status = body.status;
    if (body.bonus !== undefined) updateData.bonus = body.bonus;
    if (body.deductions !== undefined) updateData.deductions = body.deductions;
    if (body.netSalary !== undefined) updateData.netSalary = body.netSalary;
    if (body.status === "paid") updateData.paidAt = new Date();
    
    const [updated] = await db.update(payroll).set(updateData).where(eq(payroll.id, parseInt(id))).returning();
    return NextResponse.json(updated);
  } catch (error) {
    return NextResponse.json({ error: "Failed to update payroll" }, { status: 500 });
  }
}

export async function DELETE(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params;
    await db.delete(payroll).where(eq(payroll.id, parseInt(id)));
    return NextResponse.json({ success: true });
  } catch (error) {
    return NextResponse.json({ error: "Failed to delete payroll" }, { status: 500 });
  }
}
