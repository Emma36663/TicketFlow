import { NextRequest, NextResponse } from "next/server";
import { getAssetById, updateAsset, deleteAsset } from "@/lib/asset-data";
import { getUserById } from "@/lib/user-data";

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const sessionId = request.cookies.get("tf_session")?.value;
  if (!sessionId) {
    return NextResponse.json({ error: "未登录" }, { status: 401 });
  }
  const user = getUserById(sessionId);
  if (!user) {
    return NextResponse.json({ error: "未登录" }, { status: 401 });
  }

  const { id } = await params;
  const asset = getAssetById(id);
  if (!asset) {
    return NextResponse.json({ error: "资产不存在" }, { status: 404 });
  }
  return NextResponse.json(asset);
}

export async function PATCH(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const sessionId = request.cookies.get("tf_session")?.value;
  if (!sessionId) {
    return NextResponse.json({ error: "未登录" }, { status: 401 });
  }
  const user = getUserById(sessionId);
  if (!user || user.role !== "property_manager") {
    return NextResponse.json({ error: "仅资产管理员可修改资产" }, { status: 403 });
  }

  const { id } = await params;
  const body = await request.json();
  const existing = getAssetById(id);
  if (!existing) {
    return NextResponse.json({ error: "资产不存在" }, { status: 404 });
  }

  const updated = updateAsset(id, body);
  return NextResponse.json(updated);
}

export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const sessionId = request.cookies.get("tf_session")?.value;
  if (!sessionId) {
    return NextResponse.json({ error: "未登录" }, { status: 401 });
  }
  const user = getUserById(sessionId);
  if (!user || user.role !== "property_manager") {
    return NextResponse.json({ error: "仅资产管理员可删除资产" }, { status: 403 });
  }

  const { id } = await params;
  const deleted = deleteAsset(id);
  if (!deleted) {
    return NextResponse.json({ error: "资产不存在" }, { status: 404 });
  }
  return NextResponse.json({ success: true });
}
