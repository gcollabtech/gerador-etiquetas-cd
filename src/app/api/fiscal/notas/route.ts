import { NextRequest, NextResponse } from "next/server";
import { getFiscalNotas, getFiscalNotaById, deleteFiscalNota } from "@/lib/serverFiscal";

export const dynamic = "force-dynamic";

const NO_STORE = { "Cache-Control": "no-store, no-cache, must-revalidate" };

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const id = searchParams.get("id");
    if (id) {
      const nota = await getFiscalNotaById(id);
      if (!nota) {
        return NextResponse.json(
          { success: false, error: "Nota fiscal não encontrada." },
          { status: 404, headers: NO_STORE }
        );
      }
      return NextResponse.json({ success: true, nota }, { headers: NO_STORE });
    }

    const search = searchParams.get("search") || undefined;
    const fornecedorId = searchParams.get("fornecedorId") || undefined;
    const notas = await getFiscalNotas(search, fornecedorId);
    return NextResponse.json(
      { success: true, count: notas.length, notas },
      { headers: NO_STORE }
    );
  } catch (err: any) {
    console.error("GET /api/fiscal/notas erro:", err);
    return NextResponse.json(
      { success: false, error: err.message || "Erro ao consultar notas fiscais." },
      { status: 500, headers: NO_STORE }
    );
  }
}

export async function DELETE(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const id = searchParams.get("id");
    if (!id) {
      return NextResponse.json(
        { success: false, error: "Informe o ID da nota fiscal a excluir." },
        { status: 400, headers: NO_STORE }
      );
    }
    await deleteFiscalNota(id);
    return NextResponse.json(
      { success: true, message: "Nota fiscal removida com sucesso." },
      { headers: NO_STORE }
    );
  } catch (err: any) {
    return NextResponse.json(
      { success: false, error: err.message || "Erro ao excluir nota fiscal." },
      { status: 500, headers: NO_STORE }
    );
  }
}
