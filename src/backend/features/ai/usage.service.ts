import { AppDataSource } from "@/backend/shared/config/data-source";
import { env } from "@/backend/shared/config/env";

type UsageAggregate = {
  windowCount: number;
  dailyTokens: number;
  retryAfterSeconds: number;
};

export type UsageReservation =
  | { allowed: true; id: string; reservedTokens: number }
  | {
      allowed: false;
      reason: "rate_limit" | "daily_budget";
      retryAfterSeconds: number;
    };

export function estimateTokenReservation(
  question: string,
  serializedEvidence: string,
  maxOutputTokens: number,
): number {
  const promptChars = question.length + serializedEvidence.length + 1_000;
  return Math.ceil(promptChars / 3) + maxOutputTokens;
}

export function updateReturnedOneRow(result: unknown): boolean {
  if (!Array.isArray(result) || result.length !== 2) return false;
  const [rows, affectedCount] = result;
  return Array.isArray(rows) && rows.length === 1 && affectedCount === 1;
}

export async function reserveAiUsage(
  userId: string,
  reservedTokens: number,
): Promise<UsageReservation> {
  const usageDate = new Date().toISOString().slice(0, 10);

  return AppDataSource.transaction(async (manager) => {
    await manager.query(
      `SELECT pg_advisory_xact_lock(hashtextextended($1, 0))`,
      [userId],
    );
    await manager.query(
      `DELETE FROM public.ai_usage_events
       WHERE user_id = $1 AND requested_at < NOW() - INTERVAL '2 days'`,
      [userId],
    );

    const aggregates: UsageAggregate[] = await manager.query(
      `
      SELECT
        COUNT(*) FILTER (
          WHERE requested_at >= NOW() - ($2::int * INTERVAL '1 millisecond')
        )::int AS "windowCount",
        COALESCE(
          SUM(COALESCE(used_tokens, reserved_tokens))
            FILTER (WHERE usage_date = $3::date),
          0
        )::int AS "dailyTokens",
        COALESCE(
          CEIL(EXTRACT(EPOCH FROM (
            MIN(requested_at) FILTER (
              WHERE requested_at >= NOW() - ($2::int * INTERVAL '1 millisecond')
            ) + ($2::int * INTERVAL '1 millisecond') - NOW()
          )))::int,
          0
        ) AS "retryAfterSeconds"
      FROM public.ai_usage_events
      WHERE user_id = $1
      `,
      [userId, env.AI_RATE_LIMIT_WINDOW_MS, usageDate],
    );
    const usage = aggregates[0];

    if (usage.windowCount >= env.AI_RATE_LIMIT_MAX_REQUESTS) {
      return {
        allowed: false,
        reason: "rate_limit",
        retryAfterSeconds: Math.max(1, Number(usage.retryAfterSeconds)),
      };
    }

    if (usage.dailyTokens + reservedTokens > env.AI_DAILY_TOKEN_BUDGET) {
      const nextUtcDay = Date.parse(`${usageDate}T00:00:00.000Z`) + 24 * 60 * 60 * 1_000;
      return {
        allowed: false,
        reason: "daily_budget",
        retryAfterSeconds: Math.max(1, Math.ceil((nextUtcDay - Date.now()) / 1_000)),
      };
    }

    const inserted: Array<{ id: string | number }> = await manager.query(
      `INSERT INTO public.ai_usage_events (user_id, usage_date, reserved_tokens)
       VALUES ($1, $2::date, $3)
       RETURNING id`,
      [userId, usageDate, reservedTokens],
    );

    return {
      allowed: true,
      id: String(inserted[0].id),
      reservedTokens,
    };
  });
}

export async function settleAiUsage(
  reservationId: string,
  usedTokens: number,
): Promise<void> {
  const result: unknown = await AppDataSource.query(
    `UPDATE public.ai_usage_events
     SET used_tokens = $2
     WHERE id = $1 AND used_tokens IS NULL
     RETURNING id`,
    [reservationId, usedTokens],
  );
  if (!updateReturnedOneRow(result)) {
    throw new Error("AI_USAGE_RESERVATION_NOT_FOUND");
  }
}
