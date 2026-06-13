import { NextRequest, NextResponse } from "next/server";
import { getMaterialById, updateMaterial, deleteMaterial } from "@/lib/material-data";
import { getSessionUser } from "@/lib/auth-utils";

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const user = getSessionUser(request);
  if (!user || (user.role !== "warehouse_manager" && user.role !== "technician")) {
    return NextResponse.json({ error: "无权访问" }, { status: 403 });
  }

  const { id } = await params;
  const material = await getMaterialById(id);
  if (!material) {
    return NextResponse.json({ error: "材料不存在" }, { status: 404 });
  }
  return NextResponse.json(material);
}

export async function PATCH(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const user = getSessionUser(request);
  if (!user || user.role !== "warehouse_manager") {
    return NextResponse.json({ error: "仅仓库管理员可修改材料" }, { status: 403 });
  }

  const { id } = await params;
  const existing = await getMaterialById(id);
  if (!existing) {
    return NextResponse.json({ error: "材料不存在" }, { status: 404 });
  }

  const body = await request.json();
  const updated = await updateMaterial(id, body);
  return NextResponse.json(updated);
}

export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const user = getSessionUser(request);
  if (!user || user.role !== "warehouse_manager") {
    return NextResponse.json({ error: "仅仓库管理员可删除材料" }, { status: 403 });
  }

  const { id } = await params;
  const deleted = await deleteMaterial(id);
  if (!deleted) {
    return NextResponse.json({ error: "材料不存在" }, { status: 404 });
  }
  return NextResponse.json({ success: true });
}
