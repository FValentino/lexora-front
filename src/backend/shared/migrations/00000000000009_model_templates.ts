import type { MigrationInterface, QueryRunner } from "typeorm";

export class ModelTemplates00000000000009 implements MigrationInterface {
    name = "ModelTemplates00000000000009";

    async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`
            ALTER TABLE public.models
                ADD COLUMN template_file_id UUID UNIQUE,
                ADD COLUMN template_storage_key TEXT UNIQUE,
                ADD COLUMN template_file_name VARCHAR(255),
                ADD COLUMN template_content_type VARCHAR(100),
                ADD COLUMN template_size_bytes INTEGER
        `);
        await queryRunner.query(`
            ALTER TABLE public.models
            ADD CONSTRAINT models_template_file_metadata_check
            CHECK (
                (
                    template_file_id IS NULL
                    AND template_storage_key IS NULL
                    AND template_file_name IS NULL
                    AND template_content_type IS NULL
                    AND template_size_bytes IS NULL
                )
                OR
                (
                    template_file_id IS NOT NULL
                    AND template_storage_key IS NOT NULL
                    AND template_file_name IS NOT NULL
                    AND template_content_type IS NOT NULL
                    AND template_content_type IN (
                        'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
                        'application/pdf',
                        'text/plain'
                    )
                    AND template_size_bytes IS NOT NULL
                    AND template_size_bytes > 0
                    AND template_size_bytes <= 10485760
                )
            )
        `);
        await queryRunner.query(`
            ALTER TABLE public.models
            ADD CONSTRAINT models_template_kind_check
            CHECK (template_file_id IS NULL OR library_kind = 'tramite')
        `);
    }

    async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE public.models DROP CONSTRAINT IF EXISTS models_template_kind_check`);
        await queryRunner.query(`ALTER TABLE public.models DROP CONSTRAINT IF EXISTS models_template_file_metadata_check`);
        await queryRunner.query(`ALTER TABLE public.models DROP COLUMN IF EXISTS template_size_bytes`);
        await queryRunner.query(`ALTER TABLE public.models DROP COLUMN IF EXISTS template_content_type`);
        await queryRunner.query(`ALTER TABLE public.models DROP COLUMN IF EXISTS template_file_name`);
        await queryRunner.query(`ALTER TABLE public.models DROP COLUMN IF EXISTS template_storage_key`);
        await queryRunner.query(`ALTER TABLE public.models DROP COLUMN IF EXISTS template_file_id`);
    }
}
