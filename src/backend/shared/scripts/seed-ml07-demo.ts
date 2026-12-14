import assert from "node:assert/strict";
import { env } from "../config/env";
import { pool } from "../config/database";

function assertLocalDevelopmentDatabase(): void {
    const databaseUrl = new URL(env.DATABASE_URL);

    assert.equal(env.NODE_ENV, "development", "This seed only runs in development.");
    assert.ok(
        databaseUrl.hostname === "127.0.0.1" || databaseUrl.hostname === "localhost",
        "Refusing to seed a non-local database host.",
    );
    assert.equal(databaseUrl.port, "5433", "Refusing to seed unless DATABASE_URL targets local port 5433.");
}

async function seed(): Promise<void> {
    assertLocalDevelopmentDatabase();
    const client = await pool.connect();

    try {
        await client.query("BEGIN");

        const users = await client.query<{ id: string }>(
            `SELECT id FROM public.users WHERE email = $1`,
            ["admin@lexora.com"],
        );
        assert.ok(users.rows[0], "Run pnpm seed:users before seeding the ML-07 fixtures.");
        const adminId = users.rows[0].id;

        const jurisdictions = await client.query<{ id: string }>(
            `SELECT id FROM public.jurisdictions WHERE name = $1 ORDER BY created_at LIMIT 1`,
            ["Corrientes"],
        );
        assert.ok(jurisdictions.rows[0], "Run pnpm migration:run before seeding the ML-07 fixtures.");
        const jurisdictionId = jurisdictions.rows[0].id;

        const rootCategory = await client.query<{ id: string }>(
            `
            INSERT INTO public.categories (name, slug, kind)
            VALUES ($1, $2, $3)
            ON CONFLICT (slug) DO UPDATE SET name = EXCLUDED.name, kind = EXCLUDED.kind
            RETURNING id
            `,
            ["ML-07 Pruebas", "ml-07-pruebas", "rama"],
        );
        const rootCategoryId = rootCategory.rows[0].id;

        const childCategory = await client.query<{ id: string }>(
            `
            INSERT INTO public.categories (name, slug, kind, parent_id)
            VALUES ($1, $2, $3, $4)
            ON CONFLICT (slug) DO UPDATE SET
                name = EXCLUDED.name, kind = EXCLUDED.kind, parent_id = EXCLUDED.parent_id
            RETURNING id
            `,
            ["Modelo de demostración", "ml-07-modelo-demo", "tramite", rootCategoryId],
        );
        const categoryId = childCategory.rows[0].id;

        const reviewedModel = await client.query<{ id: string }>(
            `
            INSERT INTO public.models (
                title, slug, summary, purpose, when_to_use, limitations,
                requirements, documentation, content_md, visibility,
                category_id, jurisdiction_id, status, reviewed_at, reviewed_by, created_by
            )
            VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, NOW(), $14, $14)
            ON CONFLICT (slug) DO UPDATE SET
                title = EXCLUDED.title,
                summary = EXCLUDED.summary,
                purpose = EXCLUDED.purpose,
                when_to_use = EXCLUDED.when_to_use,
                limitations = EXCLUDED.limitations,
                requirements = EXCLUDED.requirements,
                documentation = EXCLUDED.documentation,
                content_md = EXCLUDED.content_md,
                visibility = EXCLUDED.visibility,
                category_id = EXCLUDED.category_id,
                jurisdiction_id = EXCLUDED.jurisdiction_id,
                status = EXCLUDED.status,
                reviewed_at = EXCLUDED.reviewed_at,
                reviewed_by = EXCLUDED.reviewed_by,
                updated_at = NOW()
            RETURNING id
            `,
            [
                "ML-07 — Modelo de demostración revisado",
                "ml-07-demo-revisado",
                "Modelo ficticio para probar búsqueda, filtros y ficha de detalle.",
                "Verificar localmente la navegación de la biblioteca.",
                "Usar solo como fixture de prueba local.",
                "No es un documento jurídico real.",
                "- Requisito ficticio A\n- Requisito ficticio B",
                "- Documento ficticio de apoyo",
                "# Modelo de demostración\n\nContenido sintético de prueba local para Lexora.",
                "institution",
                categoryId,
                jurisdictionId,
                "revisado",
                adminId,
            ],
        );

        await client.query(
            `
            INSERT INTO public.models (
                title, slug, summary, purpose, content_md, visibility,
                category_id, jurisdiction_id, status, created_by
            )
            VALUES ($1, $2, $3, $4, $5, 'institution', $6, $7, 'borrador', $8)
            ON CONFLICT (slug) DO UPDATE SET
                title = EXCLUDED.title,
                summary = EXCLUDED.summary,
                purpose = EXCLUDED.purpose,
                content_md = EXCLUDED.content_md,
                visibility = EXCLUDED.visibility,
                category_id = EXCLUDED.category_id,
                jurisdiction_id = EXCLUDED.jurisdiction_id,
                status = EXCLUDED.status,
                updated_at = NOW()
            `,
            [
                "ML-07 — Modelo de demostración borrador",
                "ml-07-demo-borrador",
                "Fixture para probar el filtro de borradores.",
                "Probar filtros y estados de revisión.",
                "# Borrador de demostración\n\nContenido sintético de prueba local.",
                categoryId,
                jurisdictionId,
                adminId,
            ],
        );

        await client.query(
            `
            INSERT INTO public.models (
                title, slug, summary, purpose, content_md, visibility,
                category_id, jurisdiction_id, status, created_by
            )
            VALUES ($1, $2, $3, $4, $5, 'private', $6, $7, 'pendiente_revision', $8)
            ON CONFLICT (slug) DO UPDATE SET
                title = EXCLUDED.title,
                summary = EXCLUDED.summary,
                purpose = EXCLUDED.purpose,
                content_md = EXCLUDED.content_md,
                visibility = EXCLUDED.visibility,
                category_id = EXCLUDED.category_id,
                jurisdiction_id = EXCLUDED.jurisdiction_id,
                status = EXCLUDED.status,
                updated_at = NOW()
            `,
            [
                "ML-07 — Modelo privado de prueba",
                "ml-07-demo-privado",
                "Fixture privado del administrador para comprobar visibilidad.",
                "Probar que otros usuarios no reciban modelos privados ajenos.",
                "# Modelo privado de prueba\n\nContenido sintético no sensible.",
                categoryId,
                jurisdictionId,
                adminId,
            ],
        );

        const existingSource = await client.query<{ id: string }>(
            `
            SELECT id FROM public.sources
            WHERE title = $1 AND created_by = $2
            ORDER BY created_at LIMIT 1
            `,
            ["Fuente sintética ML-07", adminId],
        );
        const source = existingSource.rows[0]
            ? await client.query<{ id: string }>(
                `
                UPDATE public.sources
                SET issuer = $2, url = $3, jurisdiction_id = $4, notes = $5, visibility = 'institution'
                WHERE id = $1
                RETURNING id
                `,
                [
                    existingSource.rows[0].id,
                    "Lexora — fixture local",
                    "https://example.com/lexora-ml07-test",
                    jurisdictionId,
                    "Fuente ficticia creada solo para verificar la ficha de detalle.",
                ],
            )
            : await client.query<{ id: string }>(
                `
                INSERT INTO public.sources (
                    type, title, issuer, url, jurisdiction_id, notes, visibility, created_by
                )
                VALUES ('link', $1, $2, $3, $4, $5, 'institution', $6)
                RETURNING id
                `,
                [
                    "Fuente sintética ML-07",
                    "Lexora — fixture local",
                    "https://example.com/lexora-ml07-test",
                    jurisdictionId,
                    "Fuente ficticia creada solo para verificar la ficha de detalle.",
                    adminId,
                ],
            );

        await client.query(
            `
            INSERT INTO public.model_sources (model_id, source_id)
            VALUES ($1, $2)
            ON CONFLICT ON CONSTRAINT model_sources_pkey DO NOTHING
            `,
            [reviewedModel.rows[0].id, source.rows[0].id],
        );

        await client.query(
            `
            INSERT INTO public.category_sources (category_id, source_id)
            VALUES ($1, $2)
            ON CONFLICT DO NOTHING
            `,
            [rootCategoryId, source.rows[0].id],
        );

        await client.query("COMMIT");
        console.log("Fixtures sintéticos ML-07 listos en la base local.");
    } catch (error) {
        await client.query("ROLLBACK");
        throw error;
    } finally {
        client.release();
        await pool.end();
    }
}

seed().catch((error: unknown) => {
    console.error("No se pudieron cargar los fixtures ML-07:", error);
    process.exitCode = 1;
});
