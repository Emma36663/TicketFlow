import { NextRequest, NextResponse } from "next/server";
import { getRecords, createRecord, adjustStock } from "@/lib/material-data";
import { getMaterialById } from "@/lib/material-data";
import { getSessionUser } from "@/lib/auth-utils";
import { getTicketById, updateTicket } from "@/lib/ticket-data";

export async function GET(request: NextRequest) {
  const user = getSessionUser(request);
  if (!user || user.role !== "warehouse_manager") {
    return NextResponse.json({ error: "仅仓库管理员可访问" }, { status: 403 });
  }

  const { searchParams } = new URL(request.url);
  const type = searchParams.get("type");
  const materialId = searchParams.get("materialId");

  let records = getRecords();

  if (type) {
    records = records.filter((r) => r.type === type);
  }
  if (materialId) {
    records = records.filter((r) => r.materialId === materialId);
  }

  // Sort by newest first
  records.sort((a, b) => b.createdAt.localeCompare(a.createdAt));

  return NextResponse.json(records);
}

export async function POST(request: NextRequest) {
  const user = getSessionUser(request);
  if (!user || user.role !== "warehouse_manager") {
    return NextResponse.json({ error: "仅仓库管理员可操作" }, { status: 403 });
  }

  const body = await request.json();
  const { materialId, type, quantity, ticketId, remark } = body;

  if (!materialId || !type || !quantity) {
    return NextResponse.json({ error: "材料、类型和数量不能为空" }, { status: 400 });
  }
  if (quantity <= 0) {
    return NextResponse.json({ error: "数量必须大于0" }, { status: 400 });
  }

  const material = getMaterialById(materialId);
  if (!material) {
    return NextResponse.json({ error: "材料不存在" }, { status: 404 });
  }

  const totalCost = Math.round(material.unitPrice * quantity * 100) / 100;

  // For outbound: check stock and adjust
  if (type === "outbound") {
    if (material.quantity < quantity) {
      return NextResponse.json(
        { error: `库存不足，当前库存: ${material.quantity} ${material.unit}` },
        { status: 400 }
      );
    }
    const adjusted = adjustStock(materialId, -quantity);
    if (!adjusted) {
      return NextResponse.json({ error: "库存调整失败" }, { status: 500 });
    }

    // If linked to a ticket, update the ticket's materialCost
    if (ticketId) {
      const ticket = getTicketById(ticketId);
      if (ticket) {
        const newMaterialCost = (ticket.materialCost || 0) + totalCost;
        updateTicket(ticketId, { materialCost: Math.round(newMaterialCost * 100) / 100 });
      }
    }
  } else {
    // For inbound: add to stock
    adjustStock(materialId, quantity);
  }

  const record = createRecord({
    materialId,
    materialName: material.name,
    type,
    quantity,
    unitPrice: material.unitPrice,
    totalCost,
    ticketId: ticketId || undefined,
    remark: remark || "",
    operator: user.displayName,
  });

  return NextResponse.json(record, { status: 201 });
}
