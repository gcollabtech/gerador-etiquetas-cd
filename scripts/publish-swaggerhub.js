#!/usr/bin/env node

/**
 * Script de publicação automática da especificação OpenAPI 3.0 no SwaggerHub.
 *
 * Como usar:
 *   node scripts/publish-swaggerhub.js --owner SEU_USUARIO_SWAGGERHUB --key SUA_API_KEY_SWAGGERHUB
 *
 * Ou via variáveis de ambiente:
 *   SWAGGERHUB_OWNER="seu_usuario" SWAGGERHUB_API_KEY="sua_chave" node scripts/publish-swaggerhub.js
 */

const fs = require("fs");
const path = require("path");
const https = require("https");

const args = process.argv.slice(2);
function getArg(name) {
  const idx = args.indexOf(`--${name}`);
  if (idx !== -1 && args[idx + 1]) return args[idx + 1];
  return undefined;
}

const owner = getArg("owner") || process.env.SWAGGERHUB_OWNER;
const apiKey = getArg("key") || process.env.SWAGGERHUB_API_KEY;
const apiName = getArg("api") || process.env.SWAGGERHUB_API_NAME || "collablog-wms-api";
const version = getArg("version") || "1.0.0";
const isPrivate = getArg("private") === "true";

if (!owner || !apiKey) {
  console.log(`
==========================================================================
PUBLICADOR SWAGGERHUB — COLLABLOG API REST
==========================================================================

Para publicar a especificação no SwaggerHub automaticamente, informe:
  --owner   Seu nome de usuário ou organização no SwaggerHub
  --key     Sua chave de API do SwaggerHub (obtida em Settings -> API Keys)
  [--api]   Nome da API no SwaggerHub (padrão: collablog-wms-api)
  [--version] Versão (padrão: 1.0.0)

Exemplo:
  node scripts/publish-swaggerhub.js --owner meugrupo --key abc12345-xxxx-xxxx

Ou defina as variáveis de ambiente:
  SWAGGERHUB_OWNER="meu_usuario"
  SWAGGERHUB_API_KEY="minha_chave"
==========================================================================
`);
  process.exit(1);
}

const openApiPath = path.join(__dirname, "..", "public", "openapi.json");
if (!fs.existsSync(openApiPath)) {
  console.error("Erro: arquivo public/openapi.json não encontrado.");
  process.exit(1);
}

const openApiContent = fs.readFileSync(openApiPath, "utf-8");

console.log(`\nEnviando especificação OpenAPI para SwaggerHub...`);
console.log(`- Organização / Owner: ${owner}`);
console.log(`- Nome da API: ${apiName}`);
console.log(`- Versão: ${version}`);

const targetUrl = new URL(
  `https://api.swaggerhub.com/apis/${encodeURIComponent(owner)}/${encodeURIComponent(apiName)}?isPrivate=${isPrivate}&version=${encodeURIComponent(version)}`
);

const req = https.request(
  targetUrl,
  {
    method: "POST",
    headers: {
      Authorization: apiKey,
      "Content-Type": "application/json",
      "Content-Length": Buffer.byteLength(openApiContent),
    },
  },
  (res) => {
    let responseBody = "";
    res.on("data", (chunk) => {
      responseBody += chunk;
    });

    res.on("end", () => {
      if (res.statusCode >= 200 && res.statusCode < 300) {
        console.log(`\n✅ Sucesso! A API foi publicada com sucesso no SwaggerHub.`);
        console.log(`Acesse em: https://app.swaggerhub.com/apis/${owner}/${apiName}/${version}\n`);
      } else {
        console.error(`\n❌ Falha ao publicar no SwaggerHub (Status ${res.statusCode}):`);
        console.error(responseBody);
        console.error(`\nDica: Verifique se o Owner "${owner}" está correto e se sua API Key tem permissão de escrita.\n`);
      }
    });
  }
);

req.on("error", (err) => {
  console.error("\n❌ Erro de conexão com a API do SwaggerHub:", err.message);
});

req.write(openApiContent);
req.end();
