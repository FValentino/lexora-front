import { randomUUID } from "node:crypto";
import { mkdir, readFile, rm, writeFile } from "node:fs/promises";
import { resolve } from "node:path";
import { fileURLToPath } from "node:url";
import type { PoolClient } from "pg";
import { env } from "../config/env";
import { pool } from "../config/database";
import { assertDemoResetAllowed } from "./demo-reset-policy";

const UUID_PATTERN = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

function localStoragePath(id: string): string {
    if (!UUID_PATTERN.test(id)) {
        throw new Error("Se encontró un identificador de archivo inválido; se cancela el reset.");
    }

    return resolve(process.cwd(), env.LOCAL_STORAGE_PATH, id);
}

async function removeLocalObjects(ids: string[]): Promise<void> {
    for (const id of new Set(ids)) {
        await rm(localStoragePath(id), { force: true });
    }
}

async function resetDemoData(): Promise<void> {
    assertDemoResetAllowed({
        nodeEnv: env.NODE_ENV,
        databaseUrl: env.DATABASE_URL,
        storageDriver: env.STORAGE_DRIVER,
        confirmation: process.env.DEMO_DATA_RESET_CONFIRM,
    });

    const sourcePdf = await readFile(
        fileURLToPath(new URL("../fixtures/demo-source.pdf", import.meta.url)),
    );
    const casePdf = await readFile(
        fileURLToPath(new URL("../fixtures/demo-case-document.pdf", import.meta.url)),
    );
    const storageRoot = resolve(process.cwd(), env.LOCAL_STORAGE_PATH);
    await mkdir(storageRoot, { recursive: true });

    const sourceId = randomUUID();
    const documentId = randomUUID();
    const sourcePath = localStoragePath(sourceId);
    const documentPath = localStoragePath(documentId);
    await writeFile(sourcePath, sourcePdf, { flag: "wx" });
    try {
        await writeFile(documentPath, casePdf, { flag: "wx" });
    } catch (error) {
        await rm(sourcePath, { force: true });
        throw error;
    }

    let oldStorageIds: string[] = [];
    let committed = false;
    let transactionStarted = false;
    let client: PoolClient | null = null;

    try {
        client = await pool.connect();
        await client.query("BEGIN");
        transactionStarted = true;
        const users = await client.query<{ id: string; is_platform_admin: boolean }>(
            `
            SELECT id, is_platform_admin
            FROM public.users
            WHERE is_active = TRUE
            ORDER BY is_platform_admin DESC, created_at ASC, id ASC
            `,
        );
        if (users.rows.length === 0) {
            throw new Error("No hay usuarios activos. Creá un usuario local antes del reset demo.");
        }

        const ownerId = users.rows[0].id;
        const storedObjects = await client.query<{ id: string }>(
            `
            SELECT id::text AS id
            FROM public.sources
            WHERE storage_key IS NOT NULL
            UNION
            SELECT id::text AS id
            FROM public.documents
            `,
        );
        oldStorageIds = storedObjects.rows.map((row) => row.id);

        await client.query(`DELETE FROM public.ai_usage_events`);
        await client.query(`DELETE FROM public.search_logs`);
        await client.query(`DELETE FROM public.documents`);
        await client.query(`DELETE FROM public.case_members`);
        await client.query(`DELETE FROM public.model_sources`);
        await client.query(`DELETE FROM public.category_sources`);
        await client.query(`DELETE FROM public.models`);
        await client.query(`DELETE FROM public.cases`);
        await client.query(`DELETE FROM public.sources`);
        await client.query(`DELETE FROM public.categories`);
        await client.query(`
            DELETE FROM public.jurisdictions j
            WHERE NOT EXISTS (
                SELECT 1
                FROM public.users u
                WHERE u.jurisdiction_id = j.id
            )
        `);

        const existingJurisdiction = await client.query<{ id: string }>(
            `
            SELECT id
            FROM public.jurisdictions
            WHERE name = 'Corrientes' AND scope = 'provincial'
            ORDER BY created_at ASC, id ASC
            LIMIT 1
            `,
        );
        const jurisdictionId = existingJurisdiction.rows[0]?.id ?? (
            await client.query<{ id: string }>(
                `
                INSERT INTO public.jurisdictions (name, scope)
                VALUES ('Corrientes', 'provincial')
                RETURNING id
                `,
            )
        ).rows[0].id;

        const rootCategoryId = randomUUID();
        const categoryId = randomUUID();
        await client.query(
            `
            INSERT INTO public.categories (id, name, slug, kind)
            VALUES ($1, 'Derecho de prueba', 'demo-derecho-prueba', 'rama')
            `,
            [rootCategoryId],
        );
        await client.query(
            `
            INSERT INTO public.categories (id, parent_id, name, slug, kind)
            VALUES ($1, $2, 'Procedimientos ficticios', 'demo-procedimientos-ficticios', 'tramite')
            `,
            [categoryId, rootCategoryId],
        );

        await client.query(
            `
            INSERT INTO public.sources (
                id, type, title, issuer, jurisdiction_id, notes, visibility, created_by,
                storage_key, file_name, content_type, size_bytes, status
            )
            VALUES (
                $1, 'bibliografia', 'Fuente sintética de prueba — protocolo del expediente demo',
                'Lexora — material ficticio', $2,
                'Documento creado solo para probar la extracción de texto y las citas de la IA.',
                'institution', $3, $4, 'protocolo-expediente-demo.pdf',
                'application/pdf', $5, 'disponible'
            )
            `,
            [
                sourceId,
                jurisdictionId,
                ownerId,
                `sources/${sourceId}/protocolo-expediente-demo.pdf`,
                sourcePdf.byteLength,
            ],
        );

        const linkSourceId = randomUUID();
        await client.query(
            `
            INSERT INTO public.sources (
                id, type, title, issuer, url, jurisdiction_id, notes, visibility, created_by
            )
            VALUES (
                $1, 'link', 'Wikipedia — Derecho civil (enlace de prueba)',
                'Wikipedia', 'https://es.wikipedia.org/wiki/Derecho_civil', $2,
                'Enlace de demostración: el asistente actual no descarga ni consulta páginas web.',
                'institution', $3
            )
            `,
            [linkSourceId, jurisdictionId, ownerId],
        );

        const modelId = randomUUID();
        await client.query(
            `
            INSERT INTO public.models (
                id, title, slug, summary, purpose, when_to_use, limitations,
                requirements, documentation, content_md, library_kind, visibility,
                category_id, jurisdiction_id, status, reviewed_at, reviewed_by, created_by
            )
            VALUES (
                $1,
                'DEMO — Modelo de solicitud de informe ficticio',
                'demo-solicitud-informe-ficticio',
                'Modelo sintético para probar la ficha, las fuentes y el asistente con citas.',
                'Mostrar cómo Lexora responde basándose en el contenido de una ficha y una fuente PDF.',
                'Usar exclusivamente para probar el flujo de demostración en desarrollo.',
                'Es material ficticio: no representa una norma vigente ni constituye asesoramiento jurídico.',
                'Completar el nombre del solicitante y el identificador del expediente en el ejemplo.',
                'Consultar la fuente PDF sintética asociada. El enlace externo no es consultado por el asistente.',
                $2,
                'modelo', 'institution', $3, $4, 'revisado', NOW(), $5, $5
            )
            `,
            [
                modelId,
                `# Solicitud de informe — ejemplo ficticio

## Finalidad
Este modelo de demostración sirve para probar el asistente de Lexora. No es un formulario oficial ni una recomendación legal.

## Datos que debe incluir el ejemplo
- Nombre completo del solicitante.
- Identificación precisa del expediente o documento pedido.
- Fecha de presentación y número de seguimiento, si ya fueron asignados.

## Presentación y plazo de prueba
La fuente PDF sintética indica que la solicitud se presenta ante la Mesa de Entradas de Prueba y que la respuesta se emite dentro de cinco días hábiles.

## Revisión
Si falta el identificador del expediente, la mesa de prueba debe pedir una aclaración antes de continuar.

## Advertencia
Todos los nombres de oficinas, reglas y plazos de este contenido son inventados para la prueba local.`,
                categoryId,
                jurisdictionId,
                ownerId,
            ],
        );

        await client.query(
            `INSERT INTO public.model_sources (model_id, source_id) VALUES ($1, $2), ($1, $3)`,
            [modelId, sourceId, linkSourceId],
        );
        await client.query(
            `INSERT INTO public.category_sources (category_id, source_id) VALUES ($1, $2), ($1, $3)`,
            [categoryId, sourceId, linkSourceId],
        );

        const openCaseId = randomUUID();
        const archivedCaseId = randomUUID();
        await client.query(
            `
            INSERT INTO public.cases (id, title, description, status, created_by)
            VALUES
                ($1, 'DEMO — Incumplimiento contractual ficticio',
                    'Caso completamente sintético para probar la lista, el detalle y los documentos.',
                    'abierto', $3),
                ($2, 'DEMO — Consulta archivada',
                    'Caso de prueba archivado para verificar filtros y estados.',
                    'archivado', $3)
            `,
            [openCaseId, archivedCaseId, ownerId],
        );
        for (const caseId of [openCaseId, archivedCaseId]) {
            await client.query(
                `
                INSERT INTO public.case_members (case_id, user_id, member_role, added_by)
                SELECT $1, u.id,
                    CASE WHEN u.id = $2 THEN 'owner' ELSE 'collaborator' END,
                    $2
                FROM public.users u
                WHERE u.is_active = TRUE
                `,
                [caseId, ownerId],
            );
        }

        await client.query(
            `
            INSERT INTO public.documents (
                id, case_id, file_name, content_type, size_bytes, storage_key, status, uploaded_by
            )
            VALUES (
                $1, $2, 'resumen-caso-ficticio.pdf', 'application/pdf', $3,
                $4, 'disponible', $5
            )
            `,
            [
                documentId,
                openCaseId,
                casePdf.byteLength,
                `cases/${openCaseId}/${documentId}`,
                ownerId,
            ],
        );

        await client.query("COMMIT");
        transactionStarted = false;
        committed = true;
        console.log(
            `Datos demo listos; casos compartidos con ${users.rows.length} usuarios activos. ` +
            "2 casos, 1 modelo, 2 fuentes y 1 documento sintético.",
        );
    } catch (error) {
        if (client && transactionStarted) {
            try {
                await client.query("ROLLBACK");
            } catch (rollbackError) {
                console.error("No se pudo revertir la transacción del reset demo:", rollbackError);
            }
        }
        if (!committed) {
            try {
                await removeLocalObjects([sourceId, documentId]);
            } catch (cleanupError) {
                console.error("No se pudieron limpiar los archivos demo temporales:", cleanupError);
            }
        }
        throw error;
    } finally {
        client?.release();
        await pool.end();
    }

    try {
        await removeLocalObjects(oldStorageIds.filter((id) => id !== sourceId && id !== documentId));
    } catch (error) {
        throw new Error(
            "Los datos demo se cargaron, pero no se pudieron limpiar todos los archivos locales anteriores.",
            { cause: error },
        );
    }
}

resetDemoData().catch(async (error: unknown) => {
    console.error("No se pudieron cargar los datos demo:", error);
    process.exitCode = 1;
});
