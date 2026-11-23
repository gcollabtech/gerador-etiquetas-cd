"use client";

import { useEffect, useState } from "react";
import Script from "next/script";
import Link from "next/link";
import { ArrowLeft, Download, ExternalLink, ShieldCheck, Sparkles } from "lucide-react";

export default function SwaggerDocsPage() {
  const [swaggerReady, setSwaggerReady] = useState(false);

  useEffect(() => {
    // Check if SwaggerUIBundle is available
    if (typeof window !== "undefined" && (window as any).SwaggerUIBundle) {
      initSwagger();
    }
  }, [swaggerReady]);

  const initSwagger = () => {
    if (typeof window !== "undefined" && (window as any).SwaggerUIBundle) {
      (window as any).SwaggerUIBundle({
        url: "/openapi.json",
        dom_id: "#swagger-ui",
        deepLinking: true,
        presets: [
          (window as any).SwaggerUIBundle.presets.apis,
          (window as any).SwaggerUIStandalonePreset,
        ],
        layout: "BaseLayout",
      });
    }
  };

  return (
    <div className="min-h-screen bg-[#fafafa] text-gray-900">
      {/* Styles for Swagger UI */}
      <link
        rel="stylesheet"
        href="https://unpkg.com/swagger-ui-dist@5.11.0/swagger-ui.css"
      />

      {/* Top Banner */}
      <header className="bg-[#111] text-white border-b border-gray-800 px-6 py-4 flex flex-col sm:flex-row items-center justify-between gap-4 sticky top-0 z-50 shadow-md">
        <div className="flex items-center gap-3">
          <Link
            href="/"
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white/10 hover:bg-white/20 text-xs font-semibold text-white transition-all"
          >
            <ArrowLeft size={14} />
            <span>Voltar ao Portal</span>
          </Link>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="font-heading text-base font-black tracking-tight text-white">
                CollabLog — Swagger & OpenAPI 3.0
              </h1>
              <span className="px-2 py-0.5 rounded-full text-[10px] font-mono font-bold bg-[#FF6400] text-black">
                47 APIs REST
              </span>
            </div>
            <p className="text-[11px] text-gray-400">
              Documentação interativa de todos os módulos WMS, etiquetas, catálogo e relatórios
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <a
            href="/openapi.json"
            download="collablog-openapi.json"
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-xs font-bold text-white transition-all shadow-sm"
            title="Baixar especificação OpenAPI 3.0 em JSON"
          >
            <Download size={13} />
            <span>Baixar openapi.json</span>
          </a>

          <a
            href="https://app.swaggerhub.com"
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg bg-[#FF6400] hover:bg-[#e05800] text-xs font-bold text-black transition-all shadow-sm"
            title="Abrir SwaggerHub para importar a especificação"
          >
            <ExternalLink size={13} />
            <span>Abrir SwaggerHub</span>
          </a>
        </div>
      </header>

      {/* Scripts */}
      <Script
        src="https://unpkg.com/swagger-ui-dist@5.11.0/swagger-ui-bundle.js"
        onLoad={() => {
          setSwaggerReady(true);
          initSwagger();
        }}
      />
      <Script
        src="https://unpkg.com/swagger-ui-dist@5.11.0/swagger-ui-standalone-preset.js"
        onLoad={() => {
          initSwagger();
        }}
      />

      {/* Container Swagger UI */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 py-6">
        <div id="swagger-ui" className="bg-white rounded-2xl p-6 shadow-sm border border-gray-200" />
      </main>
    </div>
  );
}
