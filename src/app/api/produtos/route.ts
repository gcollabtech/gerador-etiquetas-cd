import { NextRequest, NextResponse } from "next/server";
import {
  getProducts,
  saveProduct,
  updateProduct,
  bulkSaveProducts,
  deleteProduct,
  bulkDeleteProducts,
} from "@/lib/serverProducts";
import { Produto } from "@/lib/productTypes";

export const dynamic = "force-dynamic";

const NO_STORE_HEADERS = {
  "Cache-Control": "no-store, no-cache, must-revalidate",
};

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const search = searchParams.get("search") || undefined;
    const cod_produto = searchParams.get("cod_produto") || undefined;
    const descricao = searchParams.get("descricao") || undefined;
    const ean = searchParams.get("ean") || undefined;
    const barra = searchParams.get("barra") || undefined;
    const ncm = searchParams.get("ncm") || undefined;
    const fornecedor = searchParams.get("fornecedor") || undefined;
    const tipo_produto = searchParams.get("tipo_produto") || undefined;

    const products = await getProducts({
      search,
      cod_produto,
      descricao,
      ean,
      barra,
      ncm,
      fornecedor,
      tipo_produto,
    });
    return NextResponse.json(
      {
        success: true,
        count: products.length,
        products,
      },
      { headers: NO_STORE_HEADERS }
    );
  } catch (err: any) {
    console.error("GET /api/produtos erro:", err);
    return NextResponse.json(
      { success: false, error: err.message || "Erro ao consultar produtos" },
      { status: 500, headers: NO_STORE_HEADERS }
    );
  }
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();

    // Importação em massa via array
    if (Array.isArray(body.products) && body.products.length > 0) {
      const validItems: Partial<Produto>[] = [];

      for (const item of body.products) {
        if (!item.descricao) continue;
        if (!item.ean && !item.barra) continue;

        validItems.push({
          id: item.id,
          cod_produto: String(item.cod_produto || "").trim(),
          descricao: String(item.descricao || "").trim().toUpperCase(),
          ean: item.ean ? String(item.ean).replace(/\D/g, "") : "",
          barra: item.barra ? String(item.barra).trim().toUpperCase() : "",
          tipo_produto: item.tipo_produto,
        });
      }

      if (validItems.length === 0) {
        return NextResponse.json(
          { success: false, error: "Nenhum produto com descrição e código de barras válido encontrado para salvar." },
          { status: 400, headers: NO_STORE_HEADERS }
        );
      }

      const result = await bulkSaveProducts(validItems);
      return NextResponse.json(
        {
          success: true,
          count: result.count,
          products: result.saved,
          message: `${result.count} produto(s) gravado(s) com sucesso no cadastro único!`,
        },
        { headers: NO_STORE_HEADERS }
      );
    }

    // Gravação de item individual
    const item = body.product || body;
    if (!item.descricao) {
      return NextResponse.json(
        { success: false, error: "A descrição do produto é obrigatória." },
        { status: 400, headers: NO_STORE_HEADERS }
      );
    }
    if (!item.ean && !item.barra) {
      return NextResponse.json(
        { success: false, error: "Informe o código EAN-13 ou a Barra alfanumérica do produto." },
        { status: 400, headers: NO_STORE_HEADERS }
      );
    }

    const saved = await saveProduct(
      {
        id: item.id,
        cod_produto: item.cod_produto,
        descricao: item.descricao,
        ean: item.ean,
        barra: item.barra,
        tipo_produto: item.tipo_produto,
      },
      { rejectDuplicateSku: !item.id }
    );

    return NextResponse.json(
      {
        success: true,
        product: saved,
        message: "Produto cadastrado com sucesso no cadastro único!",
      },
      { headers: NO_STORE_HEADERS }
    );
  } catch (err: any) {
    console.error("POST /api/produtos erro:", err);
    const isConflict = typeof err?.message === "string" && err.message.includes("Já existe um produto");
    return NextResponse.json(
      { success: false, error: err.message || "Erro ao salvar produto(s)" },
      { status: isConflict ? 409 : 500, headers: NO_STORE_HEADERS }
    );
  }
}

export async function PUT(req: NextRequest) {
  try {
    const body = await req.json();
    const item = body.product || body;
    const id = String(item.id || "").trim();

    if (!id) {
      return NextResponse.json(
        { success: false, error: "Informe o ID do produto para alteração." },
        { status: 400, headers: NO_STORE_HEADERS }
      );
    }
    if (!item.descricao || !String(item.descricao).trim()) {
      return NextResponse.json(
        { success: false, error: "A descrição do produto é obrigatória." },
        { status: 400, headers: NO_STORE_HEADERS }
      );
    }
    if (!item.ean && !item.barra) {
      return NextResponse.json(
        { success: false, error: "Informe o código EAN-13 ou a Barra alfanumérica do produto." },
        { status: 400, headers: NO_STORE_HEADERS }
      );
    }

    const updated = await updateProduct(id, {
      cod_produto: item.cod_produto,
      descricao: item.descricao,
      ean: item.ean ?? "",
      barra: item.barra ?? "",
      tipo_produto: item.tipo_produto,
      ncm: item.ncm,
      cest: item.cest,
      cfop_padrao: item.cfop_padrao,
      unidade_medida: item.unidade_medida,
      origem_mercadoria: item.origem_mercadoria,
      cst_csosn_icms: item.cst_csosn_icms,
      aliq_icms: item.aliq_icms,
      cst_ipi: item.cst_ipi,
      aliq_ipi: item.aliq_ipi,
      cst_pis: item.cst_pis,
      aliq_pis: item.aliq_pis,
      cst_cofins: item.cst_cofins,
      aliq_cofins: item.aliq_cofins,
      valor_unitario_ultima_compra: item.valor_unitario_ultima_compra,
      fornecedor_id: item.fornecedor_id,
      fornecedor_nome: item.fornecedor_nome,
    });

    return NextResponse.json(
      {
        success: true,
        product: updated,
        message: "Produto atualizado com sucesso no cadastro único!",
      },
      { headers: NO_STORE_HEADERS }
    );
  } catch (err: any) {
    console.error("PUT /api/produtos erro:", err);
    const msg = err?.message || "Erro ao atualizar produto";
    const status = msg.includes("não encontrado")
      ? 404
      : msg.includes("já está em uso")
      ? 409
      : 400;
    return NextResponse.json(
      { success: false, error: msg },
      { status, headers: NO_STORE_HEADERS }
    );
  }
}

export async function DELETE(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const id = searchParams.get("id");

    if (id) {
      await deleteProduct(id);
      return NextResponse.json(
        {
          success: true,
          deleted: 1,
          message: "Produto excluído com sucesso.",
        },
        { headers: NO_STORE_HEADERS }
      );
    }

    const body = await req.json().catch(() => ({}));
    if (Array.isArray(body.ids) && body.ids.length > 0) {
      const count = await bulkDeleteProducts(body.ids);
      return NextResponse.json(
        {
          success: true,
          deleted: count,
          message: `${count} produto(s) excluído(s) com sucesso.`,
        },
        { headers: NO_STORE_HEADERS }
      );
    }

    return NextResponse.json(
      { success: false, error: "Informe o 'id' ou lista de 'ids' a excluir." },
      { status: 400, headers: NO_STORE_HEADERS }
    );
  } catch (err: any) {
    console.error("DELETE /api/produtos erro:", err);
    return NextResponse.json(
      { success: false, error: err.message || "Erro ao excluir produto(s)" },
      { status: 500, headers: NO_STORE_HEADERS }
    );
  }
}
