import { connection } from "next/server";
import { prisma } from "@/shared/infrastructure/prisma";

export async function GET() {
  // better-sqlite3 é síncrono: sem isto a consulta rodaria no prerender.
  await connection();
  const headers = { "cache-control": "no-store" };

  try {
    // Consulta uma tabela real: "SELECT 1" passaria num arquivo de banco vazio.
    await prisma.task.findFirst({ select: { id: true } });
    return Response.json({ status: "ok" }, { headers });
  } catch (error) {
    console.error("Health check failed", error);
    return Response.json({ status: "error" }, { status: 503, headers });
  }
}
