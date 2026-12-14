import assert from "node:assert/strict";
import test from "node:test";
import { slugifyModelTitle } from "./modelSlug";

test("generates a slug from a Spanish model title", () => {
  assert.equal(
    slugifyModelTitle("  Acción: Modelo de Hábeas Corpus  "),
    "accion-modelo-de-habeas-corpus",
  );
});

test("returns an empty slug when the title has no letters or numbers", () => {
  assert.equal(slugifyModelTitle("— !!!"), "");
});
