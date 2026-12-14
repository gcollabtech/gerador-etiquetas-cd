import { parseNfeXml, ParsedXmlNfeResult } from "./nfeXmlParser";
import { syncMissingProductsToCatalog, SyncProductMatchInfo } from "./serverProducts";
import { upsertFornecedorFromXml, saveFiscalNotaFromXml } from "./serverFiscal";
import { Fornecedor, FiscalNota } from "./fiscalTypes";
import { Produto } from "./productTypes";

export interface UnifiedXmlPersistResult {
  parsed: ParsedXmlNfeResult;
  fornecedor: Fornecedor | null;
  fornecedorNovo: boolean;
  fiscalNota: FiscalNota;
  fiscalNotaAtualizada: boolean;
  itensFiscaisSalvos: number;
  novosProdutos: Produto[];
  produtosJaExistentes: number;
  totalCatalogo: number;
  statusMap: Map<string, SyncProductMatchInfo>;
}

/**
 * Pipeline único de ingestão de XML NF-e (utilizado tanto no Módulo 02 Recebimento
 * quanto no Módulo Fiscal):
 * 1. Faz o parse completo do XML (cabeçalho, emitente, destinatário, totais, transporte, cobrança, itens e impostos).
 * 2. Cadastra ou atualiza o Fornecedor (emitente) em `public.fornecedores`.
 * 3. Cadastra produtos novos e enriquece os dados fiscais de produtos existentes em `public.produtos`.
 * 4. Grava a NF-e completa e todos os itens/impostos em `public.fiscal_notas` e `public.fiscal_nota_itens`.
 */
export async function processAndPersistNfeXml(
  xmlContent: string,
  nomeArquivo: string
): Promise<UnifiedXmlPersistResult> {
  const parsed = parseNfeXml(xmlContent);

  // 1. Fornecedor (emitente)
  let fornecedor: Fornecedor | null = null;
  let fornecedorNovo = false;
  if (parsed.emitente.cnpj_cpf_limpo) {
    const resForn = await upsertFornecedorFromXml(parsed.emitente);
    fornecedor = resForn.fornecedor;
    fornecedorNovo = resForn.isNew;
  }

  // 2. Produtos / Serviços (Cadastro Único enriquecido com NCM, CEST, CFOP, ISS, Impostos e Fornecedor)
  const syncResult = await syncMissingProductsToCatalog(
    parsed.itens.map((item) => ({
      key: String(item.nItem),
      cod_produto: item.cod_produto,
      descricao: item.descricao,
      ean: item.ean,
      barra: item.barra,
      tipo_produto: item.tipo_item === "servico" ? "SE" : "AC",
      tipo_item: item.tipo_item,
      codigo_servico: item.codigo_servico || item.impostos.codigo_servico,
      aliq_iss: item.impostos.iss_aliq || undefined,
      ncm: item.ncm,
      cest: item.cest,
      cfop_padrao: item.cfop,
      unidade_medida: item.unidade_medida,
      origem_mercadoria: item.impostos.icms_orig,
      cst_csosn_icms: item.impostos.icms_cst_csosn,
      aliq_icms: item.impostos.icms_p_icms,
      cst_ipi: item.impostos.ipi_cst,
      aliq_ipi: item.impostos.ipi_p_ipi,
      cst_pis: item.impostos.pis_cst,
      aliq_pis: item.impostos.pis_p_pis,
      cst_cofins: item.impostos.cofins_cst,
      aliq_cofins: item.impostos.cofins_p_cofins,
      valor_unitario_ultima_compra: item.valor_unitario,
      fornecedor_id: fornecedor?.id || null,
      fornecedor_nome: fornecedor?.razao_social || parsed.fornecedor_nome,
    }))
  );

  const produtoIdByItemKey = new Map<string, string | undefined>();
  for (const [k, info] of syncResult.statusMap.entries()) {
    produtoIdByItemKey.set(k, info.produtoId);
  }

  // 3. Dados Fiscais completos (Cabeçalho NF-e + Itens & Impostos associados aos produtos)
  const fiscalSaved = await saveFiscalNotaFromXml({
    parsed,
    xmlOriginal: xmlContent,
    nomeArquivo,
    fornecedorId: fornecedor?.id || null,
    produtoIdByItemKey,
  });

  return {
    parsed,
    fornecedor,
    fornecedorNovo,
    fiscalNota: fiscalSaved.nota,
    fiscalNotaAtualizada: fiscalSaved.isUpdate,
    itensFiscaisSalvos: fiscalSaved.itensSalvos,
    novosProdutos: syncResult.novosProdutos,
    produtosJaExistentes: syncResult.produtosJaExistentes,
    totalCatalogo: syncResult.totalCatalogo,
    statusMap: syncResult.statusMap,
  };
}
