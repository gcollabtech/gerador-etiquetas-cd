import { NextRequest, NextResponse } from "next/server";
import {
  getFornecedores,
  createFornecedor,
  updateFornecedor,
  deleteFornecedor,
} from "@/lib/serverFiscal";

export const dynamic = "force-dynamic";

const NO_STORE = { "Cache-Control": "no-store, no-cache, must-revalidate" };

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const search = searchParams.get("search") || undefined;
    const fornecedores = await getFornecedores(search);
    return NextResponse.json(
      { success: true, count: fornecedores.length, fornecedores },
      { headers: NO_STORE }
    );
  } catch (err: any) {
    console.error("GET /api/fornecedores erro:", err);
    return NextResponse.json(
      { success: false, error: err.message || "Erro ao consultar fornecedores." },
      { status: 500, headers: NO_STORE }
    );
  }
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const data = body.fornecedor || body;
    const saved = await createFornecedor(data);
    return NextResponse.json(
      { success: true, fornecedor: saved, message: "Fornecedor cadastrado com sucesso!" },
      { headers: NO_STORE }
    );
  } catch (err: any) {
    const msg = err?.message || "Erro ao cadastrar fornecedor.";
    const status = msg.includes("Já existe") ? 409 : 400;
    return NextResponse.json({ success: false, error: msg }, { status, headers: NO_STORE });
  }
}

export async function PUT(req: NextRequest) {
  try {
    const body = await req.json();
    const data = body.fornecedor || body;
    const id = String(data.id || "").trim();
    if (!id) {
      return NextResponse.json(
        { success: false, error: "Informe o ID do fornecedor para alteração." },
        { status: 400, headers: NO_STORE }
      );
    }
    const updated = await updateFornecedor(id, data);
    return NextResponse.json(
      { success: true, fornecedor: updated, message: "Fornecedor atualizado com sucesso!" },
      { headers: NO_STORE }
    );
  } catch (err: any) {
    const msg = err?.message || "Erro ao atualizar fornecedor.";
    const status = msg.includes("não encontrado") ? 404 : msg.includes("já pertence") ? 409 : 400;
    return NextResponse.json({ success: false, error: msg }, { status, headers: NO_STORE });
  }
}

export async function DELETE(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const id = searchParams.get("id");
    if (!id) {
      return NextResponse.json(
        { success: false, error: "Informe o ID do fornecedor a excluir." },
        { status: 400, headers: NO_STORE }
      );
    }
    await deleteFornecedor(id);
    return NextResponse.json(
      { success: true, message: "Fornecedor excluído com sucesso." },
      { headers: NO_STORE }
    );
  } catch (err: any) {
    return NextResponse.json(
      { success: false, error: err.message || "Erro ao excluir fornecedor." },
      { status: 500, headers: NO_STORE }
    );
  }
}
