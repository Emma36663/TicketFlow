import { NextRequest, NextResponse } from "next/server";
import { getAssets, createAsset } from "@/lib/asset-data";
import { getSessionUser } from "@/lib/auth-utils";

export async function GET(request: NextRequest) {
  const user = getSessionUser(request);
  if (!user || user.role !== "property_manager") {
    return NextResponse.json(
      { error: "仅资产管理员可访问" },
      { status: 403 }
    );
  }

  const { searchParams } = new URL(request.url);
  const typeFilter = searchParams.get("type");
  const statusFilter = searchParams.get("status");

  let assets = getAssets();

  if (typeFilter) {
    assets = assets.filter((a) => a.type === typeFilter);
  }
  if (statusFilter) {
    assets = assets.filter((a) => a.status === statusFilter);
  }

  return NextResponse.json(assets);
}

export async function POST(request: NextRequest) {
  const user = getSessionUser(request);
  if (!user || user.role !== "property_manager") {
    return NextResponse.json(
      { error: "仅资产管理员可创建资产" },
      { status: 403 }
    );
  }

  const body = await request.json();
  const { name, type, location, status, nextMaintenanceDate } = body;

  if (!name) {
    return NextResponse.json(
      { error: "资产名称不能为空" },
      { status: 400 }
    );
  }
  if (!type) {
    return NextResponse.json(
      { error: "资产类型不能为空" },
      { status: 400 }
    );
  }
  if (!location) {
    return NextResponse.json(
      { error: "资产位置不能为空" },
      { status: 400 }
    );
  }

  const asset = createAsset({
    name,
    type,
    location,
    status: status || "normal",
    nextMaintenanceDate: nextMaintenanceDate || "",
    lastMaintenanceDate: "",
  });

  return NextResponse.json(asset, { status: 201 });
}
