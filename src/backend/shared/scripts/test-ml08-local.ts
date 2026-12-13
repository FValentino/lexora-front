import assert from "node:assert/strict";
import { NextRequest, type NextResponse } from "next/server";
import JSZip from "jszip";
import type { Model } from "@/types/model";
import type { Source } from "@/types/source";
import { env } from "../config/env";
import { AppDataSource } from "../config/data-source";
import { POST as login } from "@/app/api/v1/auth/login/route";
import { GET as getCategories } from "@/app/api/v1/categories/route";
import { GET as getJurisdictions } from "@/app/api/v1/jurisdictions/route";
import { POST as createModel, GET as getModels } from "@/app/api/v1/models/route";
import { GET as getModel, PATCH as updateModel } from "@/app/api/v1/models/[modelId]/route";
import { PATCH as updateVisibility } from "@/app/api/v1/models/[modelId]/visibility/route";
import { GET as getModelSources, PATCH as replaceModelSources } from "@/app/api/v1/models/[modelId]/sources/route";
import { GET as downloadModelDocx } from "@/app/api/v1/models/[modelId]/docx/route";
import { GET as getSources, POST as createSource } from "@/app/api/v1/sources/route";

function assertLocalDevelopmentDatabase(): void {
  const databaseUrl = new URL(env.DATABASE_URL);

  assert.equal(env.NODE_ENV, "development", "This smoke test only runs in development.");
  assert.ok(
    databaseUrl.hostname === "127.0.0.1" || databaseUrl.hostname === "localhost",
    "Refusing to run against a non-local database.",
  );
  assert.equal(databaseUrl.port, "5433", "Refusing to run unless DATABASE_URL targets local port 5433.");
  assert.ok(env.DEV_ADMIN_PASSWORD, "Set DEV_ADMIN_PASSWORD in .env.development.");
}

async function loginAsAdmin(): Promise<string> {
  const response = await login(new NextRequest("http://localhost/api/v1/auth/login", {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({ email: "admin@lexora.com", password: env.DEV_ADMIN_PASSWORD }),
  }));

  assert.equal(response.status, 200, "Local admin login failed.");
  const token = (response as NextResponse).cookies.get("lexora_session")?.value;
  assert.ok(token, "Login response did not set a session cookie.");
  return token;
}

function request(
  path: string,
  token: string,
  method = "GET",
  body?: unknown,
): NextRequest {
  return new NextRequest(`http://localhost${path}`, {
    method,
    headers: {
      cookie: `lexora_session=${token}`,
      ...(body === undefined ? {} : { "content-type": "application/json" }),
    },
    ...(body === undefined ? {} : { body: JSON.stringify(body) }),
  });
}

async function main(): Promise<void> {
  assertLocalDevelopmentDatabase();

  let modelId: string | null = null;
  let sourceId: string | null = null;

  try {
    const token = await loginAsAdmin();
    const [categoriesResponse, jurisdictionsResponse] = await Promise.all([
      getCategories(request("/api/v1/categories", token)),
      getJurisdictions(request("/api/v1/jurisdictions", token)),
    ]);

    assert.equal(categoriesResponse.status, 200);
    assert.equal(jurisdictionsResponse.status, 200);

    const categories = await categoriesResponse.json() as { items: Array<{ id: string }> };
    const jurisdictions = await jurisdictionsResponse.json() as { items: Array<{ id: string }> };
    const uniqueId = crypto.randomUUID();
    const slug = `ml-08-smoke-${uniqueId}`;

    const createdModelResponse = await createModel(
      request("/api/v1/models", token, "POST", {
        title: `ML-08 smoke ${uniqueId}`,
        slug,
        summary: "Fixture efímero para validar la integración de ML-08.",
        purpose: "Verificar creación, edición, fuentes y exportación.",
        contentMd: "# Contenido inicial\n\nTexto **importante** y *destacado*.",
        visibility: "institution",
        categoryId: categories.items[0]?.id ?? null,
        jurisdictionId: jurisdictions.items[0]?.id ?? null,
      }),
    );

    assert.equal(createdModelResponse.status, 201);
    const model = await createdModelResponse.json() as Model;
    modelId = model.id;

    const updatedModelResponse = await updateModel(
      request(`/api/v1/models/${modelId}`, token, "PATCH", {
        summary: "Resumen actualizado por la prueba local.",
        contentMd: "# Contenido actualizado\n\nTexto **importante** y *destacado*.",
      }),
      { params: Promise.resolve({ modelId }) },
    );

    assert.equal(updatedModelResponse.status, 200);
    const updatedModel = await updatedModelResponse.json() as Model;
    assert.equal(updatedModel.summary, "Resumen actualizado por la prueba local.");

    const visibilityResponse = await updateVisibility(
      request(`/api/v1/models/${modelId}/visibility`, token, "PATCH", { visibility: "private" }),
      { params: Promise.resolve({ modelId }) },
    );

    assert.equal(visibilityResponse.status, 200);
    assert.equal((await visibilityResponse.json() as Model).visibility, "private");

    const listResponse = await getModels(request("/api/v1/models?limit=100", token));
    assert.equal(listResponse.status, 200);
    const modelList = await listResponse.json() as {
      items: Array<Pick<Model, "id" | "categoryId" | "jurisdictionId" | "updatedAt">>;
    };
    const listedModel = modelList.items.find((item) => item.id === modelId);
    assert.ok(listedModel, "Created model is missing from the persisted list.");
    assert.equal(listedModel.categoryId, categories.items[0]?.id ?? null);
    assert.equal(listedModel.jurisdictionId, jurisdictions.items[0]?.id ?? null);
    assert.ok(listedModel.updatedAt);

    const sourceUrl = `https://example.test/ml-08/${uniqueId}`;
    const createdSourceResponse = await createSource(
      request("/api/v1/sources", token, "POST", {
        title: `Fuente ML-08 ${uniqueId}`,
        type: "legislacion",
        issuer: "Fixture local",
        url: sourceUrl,
      }),
    );

    assert.equal(createdSourceResponse.status, 201);
    const sourceBody = await createdSourceResponse.json() as { data: Source };
    sourceId = sourceBody.data.id;

    const duplicateSourceResponse = await createSource(
      request("/api/v1/sources", token, "POST", {
        title: `Duplicado ML-08 ${uniqueId}`,
        type: "legislacion",
        url: sourceUrl,
      }),
    );

    assert.equal(duplicateSourceResponse.status, 409);

    const sourceSearchResponse = await getSources(
      request(`/api/v1/sources?q=${encodeURIComponent(uniqueId)}&limit=100`, token),
    );
    assert.equal(sourceSearchResponse.status, 200);
    const sourceSearch = await sourceSearchResponse.json() as { data: { items: Source[] } };
    assert.ok(sourceSearch.data.items.some((source) => source.id === sourceId));

    const associateResponse = await replaceModelSources(
      request(`/api/v1/models/${modelId}/sources`, token, "PATCH", { sourceIds: [sourceId] }),
      { params: Promise.resolve({ modelId }) },
    );
    assert.equal(associateResponse.status, 200);

    const modelSourcesResponse = await getModelSources(
      request(`/api/v1/models/${modelId}/sources`, token),
      { params: Promise.resolve({ modelId }) },
    );
    assert.equal(modelSourcesResponse.status, 200);
    const modelSources = await modelSourcesResponse.json() as { items: Source[] };
    assert.ok(modelSources.items.some((source) => source.id === sourceId));

    const detailResponse = await getModel(
      request(`/api/v1/models/${modelId}`, token),
      { params: Promise.resolve({ modelId }) },
    );
    assert.equal(detailResponse.status, 200);

    const exportResponse = await downloadModelDocx(
      request(`/api/v1/models/${modelId}/docx`, token),
      { params: Promise.resolve({ modelId }) },
    );
    assert.equal(exportResponse.status, 200);
    assert.match(
      exportResponse.headers.get("Content-Type") ?? "",
      /application\/vnd\.openxmlformats-officedocument\.wordprocessingml\.document/,
    );

    const docx = await JSZip.loadAsync(Buffer.from(await exportResponse.arrayBuffer()));
    assert.ok(docx.file("word/document.xml"));
    console.log("ML-08 local integration smoke test passed.");
    console.log("- Authenticated model create/edit and visibility persistence");
    console.log("- Catalogs, source search/create/deduplication, and model association");
    console.log("- DOCX download includes a valid Word document package");
  } finally {
    if (AppDataSource.isInitialized) {
      if (modelId) {
        await AppDataSource.query("DELETE FROM public.model_sources WHERE model_id = $1", [modelId]);
        await AppDataSource.query("DELETE FROM public.models WHERE id = $1", [modelId]);
      }
      if (sourceId) {
        await AppDataSource.query("DELETE FROM public.model_sources WHERE source_id = $1", [sourceId]);
        await AppDataSource.query("DELETE FROM public.sources WHERE id = $1", [sourceId]);
      }
      await AppDataSource.destroy();
    }
  }
}

main().catch((error: unknown) => {
  console.error("ML-08 local integration smoke test failed:", error);
  process.exitCode = 1;
});
