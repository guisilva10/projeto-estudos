import type { PrismaClient } from "@/generated/prisma/client";
import type { RateLimiter } from "../domain/rate-limiter";

const MAX_REQUESTS = 10;
const WINDOW_IN_MS = 60_000;

export class PrismaRateLimiter implements RateLimiter {
  constructor(private readonly prisma: PrismaClient) {}

  async isAllowed(key: string): Promise<boolean> {
    const now = Date.now();
    const windowNumber = Math.floor(now / WINDOW_IN_MS);
    const windowKey = `${key}:${windowNumber}`;

    await this.prisma.rateLimit.deleteMany({
      where: { expiresAt: { lt: new Date(now) } },
    });

    const { count } = await this.prisma.rateLimit.upsert({
      where: { key: windowKey },
      create: {
        key: windowKey,
        count: 1,
        expiresAt: new Date((windowNumber + 1) * WINDOW_IN_MS),
      },
      update: { count: { increment: 1 } },
    });

    return count <= MAX_REQUESTS;
  }
}
