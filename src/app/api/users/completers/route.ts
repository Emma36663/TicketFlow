import { NextResponse } from "next/server";
import { getUsersByRole } from "@/lib/user-data";

export async function GET() {
  const technicians = getUsersByRole("technician");
  return NextResponse.json(technicians.map((u) => ({ id: u.id, displayName: u.displayName })));
}
