import { NextRequest, NextResponse } from "next/server";
import { db } from "@/db";
import { holidays } from "@/db/schema";
import { desc } from "drizzle-orm";

export async function GET() {
  try {
    const result = await db.select().from(holidays).orderBy(holidays.date);
    return NextResponse.json(result);
  } catch (error) {
    return NextResponse.json({ error: "Failed to fetch holidays" }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const [holiday] = await db.insert(holidays).values({
      name: body.name,
      date: body.date,
      isRecurring: body.isRecurring || false,
    }).returning();
    return NextResponse.json(holiday, { status: 201 });
  } catch (error) {
    return NextResponse.json({ error: "Failed to create holiday" }, { status: 500 });
  }
}
