import type { MigrationInterface, QueryRunner } from "typeorm";

export class LibraryResources00000000000007 implements MigrationInterface {
    name = "LibraryResources00000000000007";

    async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`
            ALTER TABLE public.sources
                ADD COLUMN IF NOT EXISTS storage_key TEXT UNIQUE,
                ADD COLUMN IF NOT EXISTS file_name VARCHAR(255),
                ADD COLUMN IF NOT EXISTS content_type VARCHAR(100),
                ADD COLUMN IF NOT EXISTS size_bytes INTEGER,
                ADD COLUMN IF NOT EXISTS status VARCHAR(20) NOT NULL DEFAULT 'disponible'
        `);

        await queryRunner.query(`
            ALTER TABLE public.sources
            ADD CONSTRAINT sources_status_check
            CHECK (status IN ('pendiente', 'disponible'))
        `);

        await queryRunner.query(`
            ALTER TABLE public.sources
            ADD CONSTRAINT sources_file_metadata_check
            CHECK (
                (storage_key IS NULL AND file_name IS NULL AND content_type IS NULL AND size_bytes IS NULL)
                OR
                (storage_key IS NOT NULL AND file_name IS NOT NULL AND content_type IS NOT NULL
                    AND size_bytes > 0 AND size_bytes <= 10485760)
            )
        `);

        await queryRunner.query(`
            ALTER TABLE public.models
            ADD COLUMN IF NOT EXISTS library_kind VARCHAR(20) NOT NULL DEFAULT 'modelo'
        `);

        await queryRunner.query(`
            ALTER TABLE public.models
            ADD CONSTRAINT models_library_kind_check
            CHECK (library_kind IN ('modelo', 'tramite', 'reporte'))
        `);
    }

    async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE public.models DROP CONSTRAINT IF EXISTS models_library_kind_check`);
        await queryRunner.query(`ALTER TABLE public.models DROP COLUMN IF EXISTS library_kind`);
        await queryRunner.query(`ALTER TABLE public.sources DROP CONSTRAINT IF EXISTS sources_file_metadata_check`);
        await queryRunner.query(`ALTER TABLE public.sources DROP CONSTRAINT IF EXISTS sources_status_check`);
        await queryRunner.query(`ALTER TABLE public.sources DROP COLUMN IF EXISTS status`);
        await queryRunner.query(`ALTER TABLE public.sources DROP COLUMN IF EXISTS size_bytes`);
        await queryRunner.query(`ALTER TABLE public.sources DROP COLUMN IF EXISTS content_type`);
        await queryRunner.query(`ALTER TABLE public.sources DROP COLUMN IF EXISTS file_name`);
        await queryRunner.query(`ALTER TABLE public.sources DROP COLUMN IF EXISTS storage_key`);
    }
}
