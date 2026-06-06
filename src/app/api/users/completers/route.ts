import { NextRequest, NextResponse } from "next/server";
import { getUsersByRole } from "@/lib/user-data";
import { getSessionUser } from "@/lib/auth-utils";

export async function GET(request: NextRequest) {
  const user = getSessionUser(request);
  if (!user) {
    return NextResponse.json({ error: "未登录" }, { status: 401 });
  }

  const technicians = getUsersByRole("technician");
  return NextResponse.json(
    technicians.map((u) => ({ id: u.id, displayName: u.displayName }))
  );
}
