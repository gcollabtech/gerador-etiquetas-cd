-- ====================================================================
-- MÓDULO FISCAL & CADASTRO DE FORNECEDORES (NF-e 3.10 / 4.00)
-- Projeto Supabase: https://jnfvvcvoubimkdwrasro.supabase.co
-- ====================================================================

-- 1. Cadastro de Fornecedores (Emitentes dos XMLs e cadastro manual)
CREATE TABLE IF NOT EXISTS public.fornecedores (
  id TEXT PRIMARY KEY DEFAULT gen_random_uuid()::text,
  cnpj_cpf TEXT NOT NULL,
  cnpj_cpf_limpo TEXT NOT NULL UNIQUE,
  razao_social TEXT NOT NULL,
  nome_fantasia TEXT,
  inscricao_estadual TEXT,
  inscricao_estadual_st TEXT,
  inscricao_municipal TEXT,
  cnae TEXT,
  crt TEXT,
  logradouro TEXT,
  numero TEXT,
  complemento TEXT,
  bairro TEXT,
  codigo_municipio TEXT,
  municipio TEXT,
  uf TEXT,
  cep TEXT,
  codigo_pais TEXT,
  pais TEXT,
  telefone TEXT,
  email TEXT,
  contato TEXT,
  observacoes TEXT,
  status TEXT NOT NULL DEFAULT 'ativo',
  origem TEXT NOT NULL DEFAULT 'xml',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_fornecedores_razao ON public.fornecedores (razao_social);
CREATE INDEX IF NOT EXISTS idx_fornecedores_uf ON public.fornecedores (uf);
CREATE INDEX IF NOT EXISTS idx_fornecedores_created_at ON public.fornecedores (created_at DESC);

ALTER TABLE public.fornecedores ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "Acesso total fornecedores" ON public.fornecedores;
CREATE POLICY "Acesso total fornecedores" ON public.fornecedores
  FOR ALL USING (true) WITH CHECK (true);

-- 2. Enriquecer tabela produtos com campos fiscais e vínculo ao fornecedor
ALTER TABLE public.produtos ADD COLUMN IF NOT EXISTS ncm TEXT;
ALTER TABLE public.produtos ADD COLUMN IF NOT EXISTS cest TEXT;
ALTER TABLE public.produtos ADD COLUMN IF NOT EXISTS cfop_padrao TEXT;
ALTER TABLE public.produtos ADD COLUMN IF NOT EXISTS unidade_medida TEXT;
ALTER TABLE public.produtos ADD COLUMN IF NOT EXISTS origem_mercadoria TEXT;
ALTER TABLE public.produtos ADD COLUMN IF NOT EXISTS cst_csosn_icms TEXT;
ALTER TABLE public.produtos ADD COLUMN IF NOT EXISTS aliq_icms NUMERIC(8,4);
ALTER TABLE public.produtos ADD COLUMN IF NOT EXISTS cst_ipi TEXT;
ALTER TABLE public.produtos ADD COLUMN IF NOT EXISTS aliq_ipi NUMERIC(8,4);
ALTER TABLE public.produtos ADD COLUMN IF NOT EXISTS cst_pis TEXT;
ALTER TABLE public.produtos ADD COLUMN IF NOT EXISTS aliq_pis NUMERIC(8,4);
ALTER TABLE public.produtos ADD COLUMN IF NOT EXISTS cst_cofins TEXT;
ALTER TABLE public.produtos ADD COLUMN IF NOT EXISTS aliq_cofins NUMERIC(8,4);
ALTER TABLE public.produtos ADD COLUMN IF NOT EXISTS valor_unitario_ultima_compra NUMERIC(15,4);
ALTER TABLE public.produtos ADD COLUMN IF NOT EXISTS fornecedor_id TEXT REFERENCES public.fornecedores(id) ON DELETE SET NULL;
ALTER TABLE public.produtos ADD COLUMN IF NOT EXISTS fornecedor_nome TEXT;

CREATE INDEX IF NOT EXISTS idx_produtos_ncm ON public.produtos (ncm);
CREATE INDEX IF NOT EXISTS idx_produtos_fornecedor_id ON public.produtos (fornecedor_id);

-- 3. Cabeçalho Fiscal de Notas Fiscais Eletrônicas (NF-e / XML)
CREATE TABLE IF NOT EXISTS public.fiscal_notas (
  id TEXT PRIMARY KEY DEFAULT gen_random_uuid()::text,
  chave_nfe TEXT NOT NULL UNIQUE,
  fornecedor_id TEXT REFERENCES public.fornecedores(id) ON DELETE SET NULL,
  numero_nfe TEXT NOT NULL,
  serie TEXT,
  modelo TEXT,
  natureza_operacao TEXT,
  tipo_nf TEXT,
  id_destino TEXT,
  finalidade TEXT,
  codigo_uf TEXT,
  codigo_municipio_fg TEXT,
  ambiente TEXT,
  data_emissao TIMESTAMPTZ,
  data_saida_entrada TIMESTAMPTZ,
  emitente_cnpj_cpf TEXT,
  emitente_razao_social TEXT,
  emitente_uf TEXT,
  emitente_ie TEXT,
  emitente_crt TEXT,
  destinatario_cnpj_cpf TEXT,
  destinatario_razao_social TEXT,
  destinatario_ie TEXT,
  destinatario_uf TEXT,
  destinatario_municipio TEXT,
  v_bc NUMERIC(15,2) NOT NULL DEFAULT 0,
  v_icms NUMERIC(15,2) NOT NULL DEFAULT 0,
  v_icms_deson NUMERIC(15,2) NOT NULL DEFAULT 0,
  v_fcp NUMERIC(15,2) NOT NULL DEFAULT 0,
  v_bc_st NUMERIC(15,2) NOT NULL DEFAULT 0,
  v_st NUMERIC(15,2) NOT NULL DEFAULT 0,
  v_fcp_st NUMERIC(15,2) NOT NULL DEFAULT 0,
  v_fcp_st_ret NUMERIC(15,2) NOT NULL DEFAULT 0,
  v_prod NUMERIC(15,2) NOT NULL DEFAULT 0,
  v_frete NUMERIC(15,2) NOT NULL DEFAULT 0,
  v_seg NUMERIC(15,2) NOT NULL DEFAULT 0,
  v_desc NUMERIC(15,2) NOT NULL DEFAULT 0,
  v_ii NUMERIC(15,2) NOT NULL DEFAULT 0,
  v_ipi NUMERIC(15,2) NOT NULL DEFAULT 0,
  v_ipi_devol NUMERIC(15,2) NOT NULL DEFAULT 0,
  v_pis NUMERIC(15,2) NOT NULL DEFAULT 0,
  v_cofins NUMERIC(15,2) NOT NULL DEFAULT 0,
  v_outro NUMERIC(15,2) NOT NULL DEFAULT 0,
  v_nf NUMERIC(15,2) NOT NULL DEFAULT 0,
  v_tot_trib NUMERIC(15,2) NOT NULL DEFAULT 0,
  mod_frete TEXT,
  transportadora_cnpj_cpf TEXT,
  transportadora_nome TEXT,
  veiculo_placa TEXT,
  veiculo_uf TEXT,
  volumes_qtd NUMERIC(15,3),
  volumes_especie TEXT,
  peso_liquido NUMERIC(15,3),
  peso_bruto NUMERIC(15,3),
  pedido_compra TEXT,
  fatura_numero TEXT,
  fatura_valor_liquido NUMERIC(15,2),
  duplicatas_json JSONB DEFAULT '[]'::jsonb,
  pagamentos_json JSONB DEFAULT '[]'::jsonb,
  info_complementar TEXT,
  info_fisco TEXT,
  protocolo_sefaz TEXT,
  cstat_sefaz TEXT,
  xmotivo_sefaz TEXT,
  status_sefaz TEXT NOT NULL DEFAULT 'autorizada',
  nome_arquivo_xml TEXT,
  qtd_itens INTEGER NOT NULL DEFAULT 0,
  xml_original TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_fiscal_notas_fornecedor_id ON public.fiscal_notas (fornecedor_id);
CREATE INDEX IF NOT EXISTS idx_fiscal_notas_numero ON public.fiscal_notas (numero_nfe);
CREATE INDEX IF NOT EXISTS idx_fiscal_notas_emissao ON public.fiscal_notas (data_emissao DESC);
CREATE INDEX IF NOT EXISTS idx_fiscal_notas_created_at ON public.fiscal_notas (created_at DESC);

ALTER TABLE public.fiscal_notas ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "Acesso total fiscal_notas" ON public.fiscal_notas;
CREATE POLICY "Acesso total fiscal_notas" ON public.fiscal_notas
  FOR ALL USING (true) WITH CHECK (true);

-- 4. Itens Fiscais da NF-e com Todos os Impostos Associados ao Produto
CREATE TABLE IF NOT EXISTS public.fiscal_nota_itens (
  id TEXT PRIMARY KEY DEFAULT gen_random_uuid()::text,
  fiscal_nota_id TEXT NOT NULL REFERENCES public.fiscal_notas(id) ON DELETE CASCADE,
  produto_id TEXT REFERENCES public.produtos(id) ON DELETE SET NULL,
  n_item INTEGER NOT NULL,
  cod_produto TEXT NOT NULL,
  descricao TEXT NOT NULL,
  ean TEXT,
  ean_trib TEXT,
  ncm TEXT,
  cest TEXT,
  extipi TEXT,
  cfop TEXT,
  u_com TEXT,
  q_com NUMERIC(15,4) NOT NULL DEFAULT 0,
  v_un_com NUMERIC(15,6) NOT NULL DEFAULT 0,
  v_prod NUMERIC(15,2) NOT NULL DEFAULT 0,
  u_trib TEXT,
  q_trib NUMERIC(15,4),
  v_un_trib NUMERIC(15,6),
  v_frete NUMERIC(15,2) NOT NULL DEFAULT 0,
  v_seg NUMERIC(15,2) NOT NULL DEFAULT 0,
  v_desc NUMERIC(15,2) NOT NULL DEFAULT 0,
  v_outro NUMERIC(15,2) NOT NULL DEFAULT 0,
  ind_tot TEXT,
  x_ped TEXT,
  n_item_ped TEXT,
  lote TEXT,
  data_fabricacao TEXT,
  data_validade TEXT,
  v_tot_trib NUMERIC(15,2) NOT NULL DEFAULT 0,
  icms_orig TEXT,
  icms_cst_csosn TEXT,
  icms_mod_bc TEXT,
  icms_p_red_bc NUMERIC(8,4),
  icms_v_bc NUMERIC(15,2) NOT NULL DEFAULT 0,
  icms_p_icms NUMERIC(8,4) NOT NULL DEFAULT 0,
  icms_v_icms NUMERIC(15,2) NOT NULL DEFAULT 0,
  icms_v_bc_st NUMERIC(15,2) NOT NULL DEFAULT 0,
  icms_p_mva_st NUMERIC(8,4),
  icms_p_icms_st NUMERIC(8,4),
  icms_v_icms_st NUMERIC(15,2) NOT NULL DEFAULT 0,
  icms_p_fcp NUMERIC(8,4),
  icms_v_fcp NUMERIC(15,2) NOT NULL DEFAULT 0,
  icms_v_fcp_st NUMERIC(15,2) NOT NULL DEFAULT 0,
  icms_p_cred_sn NUMERIC(8,4),
  icms_v_cred_icms_sn NUMERIC(15,2) NOT NULL DEFAULT 0,
  icms_v_icms_deson NUMERIC(15,2) NOT NULL DEFAULT 0,
  ipi_cst TEXT,
  ipi_c_enq TEXT,
  ipi_v_bc NUMERIC(15,2) NOT NULL DEFAULT 0,
  ipi_p_ipi NUMERIC(8,4) NOT NULL DEFAULT 0,
  ipi_v_ipi NUMERIC(15,2) NOT NULL DEFAULT 0,
  pis_cst TEXT,
  pis_v_bc NUMERIC(15,2) NOT NULL DEFAULT 0,
  pis_p_pis NUMERIC(8,4) NOT NULL DEFAULT 0,
  pis_v_pis NUMERIC(15,2) NOT NULL DEFAULT 0,
  cofins_cst TEXT,
  cofins_v_bc NUMERIC(15,2) NOT NULL DEFAULT 0,
  cofins_p_cofins NUMERIC(8,4) NOT NULL DEFAULT 0,
  cofins_v_cofins NUMERIC(15,2) NOT NULL DEFAULT 0,
  ii_v_bc NUMERIC(15,2) NOT NULL DEFAULT 0,
  ii_v_ii NUMERIC(15,2) NOT NULL DEFAULT 0,
  difal_v_icms_uf_dest NUMERIC(15,2) NOT NULL DEFAULT 0,
  difal_v_fcp_uf_dest NUMERIC(15,2) NOT NULL DEFAULT 0,
  impostos_extras_json JSONB DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_fiscal_itens_nota_id ON public.fiscal_nota_itens (fiscal_nota_id);
CREATE INDEX IF NOT EXISTS idx_fiscal_itens_produto_id ON public.fiscal_nota_itens (produto_id);
CREATE INDEX IF NOT EXISTS idx_fiscal_itens_ncm ON public.fiscal_nota_itens (ncm);
CREATE INDEX IF NOT EXISTS idx_fiscal_itens_cfop ON public.fiscal_nota_itens (cfop);

ALTER TABLE public.fiscal_nota_itens ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "Acesso total fiscal_nota_itens" ON public.fiscal_nota_itens;
CREATE POLICY "Acesso total fiscal_nota_itens" ON public.fiscal_nota_itens
  FOR ALL USING (true) WITH CHECK (true);

-- 5. Suporte aos modelos NF-e (55), NFS-e (Serviços) e NFC-e (65)
ALTER TABLE public.fiscal_notas ADD COLUMN IF NOT EXISTS tipo_documento TEXT NOT NULL DEFAULT 'NFE';
ALTER TABLE public.fiscal_notas ADD COLUMN IF NOT EXISTS codigo_verificacao TEXT;
ALTER TABLE public.fiscal_notas ADD COLUMN IF NOT EXISTS codigo_servico TEXT;
ALTER TABLE public.fiscal_notas ADD COLUMN IF NOT EXISTS competencia TEXT;
ALTER TABLE public.fiscal_notas ADD COLUMN IF NOT EXISTS discriminacao_servico TEXT;
ALTER TABLE public.fiscal_notas ADD COLUMN IF NOT EXISTS v_servicos NUMERIC(15,2) NOT NULL DEFAULT 0;
ALTER TABLE public.fiscal_notas ADD COLUMN IF NOT EXISTS v_deducoes NUMERIC(15,2) NOT NULL DEFAULT 0;
ALTER TABLE public.fiscal_notas ADD COLUMN IF NOT EXISTS v_bc_iss NUMERIC(15,2) NOT NULL DEFAULT 0;
ALTER TABLE public.fiscal_notas ADD COLUMN IF NOT EXISTS aliq_iss NUMERIC(8,4) NOT NULL DEFAULT 0;
ALTER TABLE public.fiscal_notas ADD COLUMN IF NOT EXISTS v_iss NUMERIC(15,2) NOT NULL DEFAULT 0;
ALTER TABLE public.fiscal_notas ADD COLUMN IF NOT EXISTS iss_retido BOOLEAN NOT NULL DEFAULT FALSE;
ALTER TABLE public.fiscal_notas ADD COLUMN IF NOT EXISTS v_iss_retido NUMERIC(15,2) NOT NULL DEFAULT 0;
ALTER TABLE public.fiscal_notas ADD COLUMN IF NOT EXISTS v_inss NUMERIC(15,2) NOT NULL DEFAULT 0;
ALTER TABLE public.fiscal_notas ADD COLUMN IF NOT EXISTS v_irrf NUMERIC(15,2) NOT NULL DEFAULT 0;
ALTER TABLE public.fiscal_notas ADD COLUMN IF NOT EXISTS v_csll NUMERIC(15,2) NOT NULL DEFAULT 0;
ALTER TABLE public.fiscal_notas ADD COLUMN IF NOT EXISTS v_outras_retencoes NUMERIC(15,2) NOT NULL DEFAULT 0;
ALTER TABLE public.fiscal_notas ADD COLUMN IF NOT EXISTS v_liquido_nfse NUMERIC(15,2) NOT NULL DEFAULT 0;
ALTER TABLE public.fiscal_notas ADD COLUMN IF NOT EXISTS qrcode_url TEXT;
ALTER TABLE public.fiscal_notas ADD COLUMN IF NOT EXISTS v_troco NUMERIC(15,2) NOT NULL DEFAULT 0;
CREATE INDEX IF NOT EXISTS idx_fiscal_notas_tipo_doc ON public.fiscal_notas (tipo_documento);

ALTER TABLE public.fiscal_nota_itens ADD COLUMN IF NOT EXISTS codigo_servico TEXT;
ALTER TABLE public.fiscal_nota_itens ADD COLUMN IF NOT EXISTS iss_v_bc NUMERIC(15,2) NOT NULL DEFAULT 0;
ALTER TABLE public.fiscal_nota_itens ADD COLUMN IF NOT EXISTS iss_aliq NUMERIC(8,4) NOT NULL DEFAULT 0;
ALTER TABLE public.fiscal_nota_itens ADD COLUMN IF NOT EXISTS iss_v_iss NUMERIC(15,2) NOT NULL DEFAULT 0;
ALTER TABLE public.fiscal_nota_itens ADD COLUMN IF NOT EXISTS iss_retido BOOLEAN NOT NULL DEFAULT FALSE;
ALTER TABLE public.fiscal_nota_itens ADD COLUMN IF NOT EXISTS v_inss NUMERIC(15,2) NOT NULL DEFAULT 0;
ALTER TABLE public.fiscal_nota_itens ADD COLUMN IF NOT EXISTS v_irrf NUMERIC(15,2) NOT NULL DEFAULT 0;
ALTER TABLE public.fiscal_nota_itens ADD COLUMN IF NOT EXISTS v_csll NUMERIC(15,2) NOT NULL DEFAULT 0;

ALTER TABLE public.produtos ADD COLUMN IF NOT EXISTS tipo_item TEXT NOT NULL DEFAULT 'produto';
ALTER TABLE public.produtos ADD COLUMN IF NOT EXISTS codigo_servico TEXT;
ALTER TABLE public.produtos ADD COLUMN IF NOT EXISTS aliq_iss NUMERIC(8,4);
CREATE INDEX IF NOT EXISTS idx_produtos_tipo_item ON public.produtos (tipo_item);
