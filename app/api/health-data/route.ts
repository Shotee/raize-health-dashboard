import { NextRequest, NextResponse } from "next/server";
import { supabase } from "@/lib/supabase";
import type { HealthAutoExportPayload } from "@/types/health-auto-export";

/**
 * POST /api/health-data
 * Receives Health Auto Export JSON payload and stores it in Supabase.
 * This can also be used as a proxy/alternative to the Supabase Edge Function.
 */
export async function POST(request: NextRequest) {
  try {
    const payload: HealthAutoExportPayload = await request.json();

    if (!payload.data) {
      return NextResponse.json(
        { error: "Invalid payload: missing data field" },
        { status: 400 }
      );
    }

    const { data, error } = await supabase
      .from("health_data")
      .insert({
        payload: payload.data,
        received_at: new Date().toISOString(),
        source: "health-auto-export",
      });

    if (error) {
      console.error("Supabase insert error:", error);
      return NextResponse.json(
        { error: "Failed to store health data" },
        { status: 500 }
      );
    }

    return NextResponse.json({ success: true, data });
  } catch (err) {
    console.error("Health data API error:", err);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}

/**
 * GET /api/health-data
 * Fetches the latest health data from Supabase.
 */
export async function GET() {
  try {
    const { data, error } = await supabase
      .from("health_data")
      .select("*")
      .order("received_at", { ascending: false })
      .limit(1)
      .single();

    if (error) {
      console.error("Supabase fetch error:", error);
      return NextResponse.json(
        { error: "Failed to fetch health data" },
        { status: 500 }
      );
    }

    return NextResponse.json({ success: true, data });
  } catch (err) {
    console.error("Health data API error:", err);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}
