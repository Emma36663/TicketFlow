import { NextResponse } from "next/server";
import { getUsersByRole } from "@/lib/user-data";

export async function GET() {
  const completers = getUsersByRole("technician");
  return NextResponse.json(completers.map((u) => ({ id: u.id, displayName: u.displayName })));
}
