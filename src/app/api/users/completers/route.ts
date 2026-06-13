import { NextRequest, NextResponse } from "next/server";
import { getUsersByRole } from "@/lib/user-data";
import { getSessionUser } from "@/lib/auth-utils";

export async function GET(request: NextRequest) {
  const user = await getSessionUser(request);
  if (!user) {
    return NextResponse.json({ error: "未登录" }, { status: 401 });
  }

  const technicians = await getUsersByRole("technician");
  return NextResponse.json(
    technicians.map((u) => ({ id: u.id, displayName: u.displayName }))
  );
}
