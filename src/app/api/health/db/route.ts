import { NextResponse } from "next/server";
import { getSupabaseAdmin } from "@/lib/db/client";

export async function GET(): Promise<NextResponse> {
  if (process.env.NODE_ENV !== "development") {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }

  try {
    const supabase = getSupabaseAdmin();
    const { error } = await supabase
      .from("reports")
      .select("id", { head: true })
      .limit(1);

    if (error) {
      return NextResponse.json(
        { connected: false, error: "Database query failed." },
        { status: 500 }
      );
    }

    return NextResponse.json(
      { connected: true, database: "supabase" },
      { status: 200 }
    );
  } catch {
    return NextResponse.json(
      { connected: false, error: "Database connection failed." },
      { status: 500 }
    );
  }
}
