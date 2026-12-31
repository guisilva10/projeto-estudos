import type { PrismaClient } from "@/generated/prisma/client";
import type { RateLimiter } from "../domain/rate-limiter";

const WINDOW_IN_MS = 60_000;

export class PrismaRateLimiter implements RateLimiter {
  constructor(
    private readonly prisma: PrismaClient,
    private readonly scope: string,
    private readonly maxRequests: number,
  ) {}

  async isAllowed(key: string): Promise<boolean> {
    const now = Date.now();
    const windowNumber = Math.floor(now / WINDOW_IN_MS);
    const windowKey = `${this.scope}:${key}:${windowNumber}`;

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

    return count <= this.maxRequests;
  }
}
