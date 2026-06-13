import { NextRequest, NextResponse } from "next/server";
import { getMaterials, createMaterial } from "@/lib/material-data";
import { getSessionUser } from "@/lib/auth-utils";

export async function GET(request: NextRequest) {
  const user = getSessionUser(request);
  if (!user || (user.role !== "warehouse_manager" && user.role !== "technician")) {
    return NextResponse.json({ error: "无权访问" }, { status: 403 });
  }

  const { searchParams } = new URL(request.url);
  const category = searchParams.get("category");
  const keyword = searchParams.get("keyword")?.toLowerCase();

  let materials = await getMaterials();

  if (category) {
    materials = materials.filter((m) => m.category === category);
  }
  if (keyword) {
    materials = materials.filter(
      (m) =>
        m.name.toLowerCase().includes(keyword) ||
        m.location.toLowerCase().includes(keyword)
    );
  }

  return NextResponse.json(materials);
}

export async function POST(request: NextRequest) {
  const user = getSessionUser(request);
  if (!user || user.role !== "warehouse_manager") {
    return NextResponse.json({ error: "仅仓库管理员可创建材料" }, { status: 403 });
  }

  const body = await request.json();
  const { name, category, unit, quantity, unitPrice, minStock, location } = body;

  if (!name || !category || !unit) {
    return NextResponse.json({ error: "名称、分类和单位不能为空" }, { status: 400 });
  }

  const material = await createMaterial({
    name,
    category,
    unit,
    quantity: quantity ?? 0,
    unitPrice: unitPrice ?? 0,
    minStock: minStock ?? 0,
    location: location ?? "",
  });

  return NextResponse.json(material, { status: 201 });
}
