import type { MigrationInterface, QueryRunner } from "typeorm";

export class Documents00000000000005 implements MigrationInterface {
    name = "Documents00000000000005";

    async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`
            CREATE TABLE IF NOT EXISTS public.documents (
                id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
                case_id UUID NOT NULL REFERENCES public.cases(id) ON DELETE CASCADE,
                file_name VARCHAR(255) NOT NULL,
                content_type VARCHAR(100) NOT NULL,
                size_bytes INTEGER NOT NULL
                    CHECK (size_bytes > 0 AND size_bytes <= 10485760),
                storage_key TEXT NOT NULL UNIQUE,
                status VARCHAR(20) NOT NULL DEFAULT 'pendiente'
                    CHECK (status IN ('pendiente', 'disponible', 'eliminado')),
                uploaded_by UUID NOT NULL REFERENCES public.users(id),
                created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
                updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
            )
        `);

        await queryRunner.query(`
            CREATE INDEX IF NOT EXISTS documents_case_status_created_idx
            ON public.documents(case_id, status, created_at DESC)
        `);
    }

    async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`DROP INDEX IF EXISTS public.documents_case_status_created_idx`);
        await queryRunner.query(`DROP TABLE IF EXISTS public.documents`);
    }
}
