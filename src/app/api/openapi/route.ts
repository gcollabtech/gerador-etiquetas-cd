import { NextResponse } from "next/server";
import fs from "fs";
import path from "path";

export async function GET() {
  try {
    const filePath = path.join(process.cwd(), "public", "openapi.json");
    if (!fs.existsSync(filePath)) {
      return NextResponse.json({ error: "Arquivo openapi.json não encontrado" }, { status: 404 });
    }
    const content = fs.readFileSync(filePath, "utf-8");
    const json = JSON.parse(content);
    return NextResponse.json(json, {
      headers: {
        "Access-Control-Allow-Origin": "*",
        "Access-Control-Allow-Methods": "GET, OPTIONS",
        "Cache-Control": "public, max-age=3600",
      },
    });
  } catch (err: any) {
    return NextResponse.json({ error: err.message || "Erro ao ler especificação OpenAPI" }, { status: 500 });
  }
}
