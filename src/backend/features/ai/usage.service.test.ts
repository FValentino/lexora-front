import assert from "node:assert/strict";
import { test } from "node:test";

process.env.DATABASE_URL = "postgresql://test:test@localhost:5432/test";
process.env.JWT_SECRET = "test-ai-usage-secret";

const { estimateTokenReservation, updateReturnedOneRow } = await import("./usage.service");

test("token reservations account for prompt size and the configured output ceiling", () => {
  const shortPrompt = estimateTokenReservation("¿Qué es?", "evidencia breve", 200);
  const largerPrompt = estimateTokenReservation("¿Qué es?", "evidencia ".repeat(1_000), 200);
  const largerOutput = estimateTokenReservation("¿Qué es?", "evidencia breve", 400);

  assert.ok(largerPrompt > shortPrompt);
  assert.ok(largerOutput > shortPrompt);
});

test("recognizes TypeORM's PostgreSQL UPDATE RETURNING result tuple", () => {
  assert.equal(updateReturnedOneRow([[{ id: "17" }], 1]), true);
  assert.equal(updateReturnedOneRow([[], 0]), false);
  assert.equal(updateReturnedOneRow([[{ id: "17" }], 0]), false);
});
