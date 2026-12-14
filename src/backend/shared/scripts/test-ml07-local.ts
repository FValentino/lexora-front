import assert from "node:assert/strict";
import { NextRequest, type NextResponse } from "next/server";
import { env } from "../config/env";
import { AppDataSource } from "../config/data-source";
import { GET as getCategories } from "@/app/api/v1/categories/route";
import { GET as getJurisdictions } from "@/app/api/v1/jurisdictions/route";
import { GET as getModels } from "@/app/api/v1/models/route";
import { GET as getModel } from "@/app/api/v1/models/[modelId]/route";
import { GET as getModelSources } from "@/app/api/v1/models/[modelId]/sources/route";
import { GET as getSources } from "@/app/api/v1/sources/route";
import { GET as getSource } from "@/app/api/v1/sources/[sourceId]/route";
import { POST as login } from "@/app/api/v1/auth/login/route";

interface ModelListItem {
    id: string;
    slug: string;
    status: string;
    categoryId: string;
    jurisdictionId: string;
}

interface SourceItem {
    id: string;
    title: string;
}

function assertLocalDevelopmentDatabase(): void {
    const databaseUrl = new URL(env.DATABASE_URL);

    assert.equal(env.NODE_ENV, "development", "This smoke test only runs in development.");
    assert.ok(
        databaseUrl.hostname === "127.0.0.1" || databaseUrl.hostname === "localhost",
        "Refusing to run against a non-local database host.",
    );
    assert.equal(databaseUrl.port, "5433", "Refusing to run unless DATABASE_URL targets local port 5433.");
}

async function loginAs(email: string, password: string): Promise<string> {
    const response = await login(new NextRequest("http://localhost/api/v1/auth/login", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ email, password }),
    }));

    assert.equal(response.status, 200, `Login failed for ${email}.`);
    const cookie = (response as NextResponse).cookies.get("lexora_session");
    assert.ok(cookie?.value, "Login response did not set a session cookie.");
    return cookie.value;
}

function authenticatedRequest(path: string, token: string): NextRequest {
    return new NextRequest(`http://localhost${path}`, {
        headers: { cookie: `lexora_session=${token}` },
    });
}

async function main(): Promise<void> {
    assertLocalDevelopmentDatabase();
    assert.ok(env.DEV_ADMIN_PASSWORD, "Set DEV_ADMIN_PASSWORD in .env.development.");
    assert.ok(env.DEV_USER_PASSWORD, "Set DEV_USER_PASSWORD in .env.development.");

    try {
        const unauthenticatedListResponse = await getModels(
            new NextRequest("http://localhost/api/v1/models"),
        );
        assert.equal(unauthenticatedListResponse.status, 401);

        const adminToken = await loginAs("admin@lexora.com", env.DEV_ADMIN_PASSWORD);
        const userToken = await loginAs("user@lexora.com", env.DEV_USER_PASSWORD);

        const categoriesResponse = await getCategories(
            authenticatedRequest("/api/v1/categories", adminToken),
        );
        assert.equal(categoriesResponse.status, 200);
        const categoriesBody = await categoriesResponse.json() as {
            items: Array<{ id: string; slug: string; children?: Array<{ slug: string }> }>;
        };
        assert.ok(categoriesBody.items.some((category) => category.slug === "ml-07-pruebas"));

        const treeResponse = await getCategories(
            authenticatedRequest("/api/v1/categories?tree=true", adminToken),
        );
        assert.equal(treeResponse.status, 200);
        const treeBody = await treeResponse.json() as {
            items: Array<{ slug: string; children?: Array<{ slug: string }> }>;
        };
        assert.ok(treeBody.items
            .find((category) => category.slug === "ml-07-pruebas")
            ?.children?.some((category) => category.slug === "ml-07-modelo-demo"));

        const jurisdictionsResponse = await getJurisdictions(
            authenticatedRequest("/api/v1/jurisdictions", adminToken),
        );
        assert.equal(jurisdictionsResponse.status, 200);
        const jurisdictionsBody = await jurisdictionsResponse.json() as {
            items: Array<{ id: string; name: string }>;
        };
        const corrientes = jurisdictionsBody.items.find((item) => item.name === "Corrientes");
        assert.ok(corrientes);

        const listResponse = await getModels(
            authenticatedRequest("/api/v1/models?limit=100", adminToken),
        );
        assert.equal(listResponse.status, 200);
        const listBody = await listResponse.json() as {
            items: ModelListItem[];
            total: number;
            page: number;
            limit: number;
            totalPages: number;
        };
        const reviewedModel = listBody.items.find((item) => item.slug === "ml-07-demo-revisado");
        assert.ok(reviewedModel);
        assert.ok(listBody.items.some((item) => item.slug === "ml-07-demo-borrador"));
        assert.ok(listBody.items.some((item) => item.slug === "ml-07-demo-privado"));
        assert.ok(listBody.total >= listBody.items.length);

        const filteredResponse = await getModels(authenticatedRequest(
            `/api/v1/models?q=demostración&categoryId=${reviewedModel.categoryId}` +
            `&jurisdictionId=${corrientes.id}&reviewStatus=revisado`,
            adminToken,
        ));
        assert.equal(filteredResponse.status, 200);
        const filteredBody = await filteredResponse.json() as { items: ModelListItem[] };
        assert.deepEqual(filteredBody.items.map((item) => item.slug), ["ml-07-demo-revisado"]);

        const pagedResponse = await getModels(
            authenticatedRequest("/api/v1/models?limit=1&page=2", adminToken),
        );
        assert.equal(pagedResponse.status, 200);
        const pagedBody = await pagedResponse.json() as {
            items: ModelListItem[];
            page: number;
            limit: number;
        };
        assert.equal(pagedBody.page, 2);
        assert.equal(pagedBody.limit, 1);
        assert.equal(pagedBody.items.length, 1);

        const userListResponse = await getModels(
            authenticatedRequest("/api/v1/models?limit=100", userToken),
        );
        assert.equal(userListResponse.status, 200);
        const userListBody = await userListResponse.json() as { items: ModelListItem[] };
        assert.equal(userListBody.items.some((item) => item.slug === "ml-07-demo-privado"), false);
        assert.equal(userListBody.items.some((item) => item.slug === "ml-07-demo-revisado"), true);
        const privateModel = listBody.items.find((item) => item.slug === "ml-07-demo-privado");
        assert.ok(privateModel);
        const privateDetailResponse = await getModel(
            authenticatedRequest(`/api/v1/models/${privateModel.id}`, userToken),
            { params: Promise.resolve({ modelId: privateModel.id }) },
        );
        assert.equal(privateDetailResponse.status, 404);

        const detailResponse = await getModel(
            authenticatedRequest(`/api/v1/models/${reviewedModel.id}`, adminToken),
            { params: Promise.resolve({ modelId: reviewedModel.id }) },
        );
        assert.equal(detailResponse.status, 200);
        const detailBody = await detailResponse.json() as {
            reviewerName: string | null;
            sources: SourceItem[];
            contentMd: string;
        };
        assert.equal(detailBody.reviewerName, "Administrador Lexora");
        assert.match(detailBody.contentMd, /Contenido sintético de prueba local/);
        assert.ok(detailBody.sources.some((source) => source.title === "Fuente sintética ML-07"));

        const modelSourcesResponse = await getModelSources(
            authenticatedRequest(`/api/v1/models/${reviewedModel.id}/sources`, adminToken),
            { params: Promise.resolve({ modelId: reviewedModel.id }) },
        );
        assert.equal(modelSourcesResponse.status, 200);
        const modelSourcesBody = await modelSourcesResponse.json() as { items: SourceItem[] };
        const source = modelSourcesBody.items.find((item) => item.title === "Fuente sintética ML-07");
        assert.ok(source);

        const sourcesResponse = await getSources(
            authenticatedRequest("/api/v1/sources?q=Fuente%20sintética%20ML-07", adminToken),
        );
        assert.equal(sourcesResponse.status, 200);
        const sourcesBody = await sourcesResponse.json() as {
            items: SourceItem[];
            total: number;
            page: number;
            limit: number;
            totalPages: number;
        };
        assert.equal(sourcesBody.items.some((item) => item.id === source.id), true);

        const categorySourcesResponse = await getSources(
            authenticatedRequest(`/api/v1/sources?categoryId=${reviewedModel.categoryId}`, adminToken),
        );
        assert.equal(categorySourcesResponse.status, 200);
        const categorySourcesBody = await categorySourcesResponse.json() as { items: SourceItem[] };
        assert.equal(categorySourcesBody.items.some((item) => item.id === source.id), true);

        const sourceResponse = await getSource(
            authenticatedRequest(`/api/v1/sources/${source.id}`, adminToken),
            { params: Promise.resolve({ sourceId: source.id }) },
        );
        assert.equal(sourceResponse.status, 200);
        const sourceBody = await sourceResponse.json() as SourceItem;
        assert.equal(sourceBody.id, source.id);

        console.log("ML-07 local read-path smoke test passed.");
        console.log("- Login, authentication requirement, and private-model access control");
        console.log("- Catalogs, list filters, pagination, and private visibility");
        console.log("- Detail, reviewer name, associated sources, and category source inheritance");
    } finally {
        if (AppDataSource.isInitialized) {
            await AppDataSource.destroy();
        }
    }
}

main().catch((error: unknown) => {
    console.error("ML-07 local read-path smoke test failed:", error);
    process.exitCode = 1;
});
