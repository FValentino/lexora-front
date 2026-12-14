import type { MigrationInterface, QueryRunner } from "typeorm";

export class CategorySources00000000000006 implements MigrationInterface {
    name = "CategorySources00000000000006";

    async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`
            CREATE TABLE IF NOT EXISTS public.category_sources (
                category_id UUID NOT NULL REFERENCES public.categories(id) ON DELETE CASCADE,
                source_id UUID NOT NULL REFERENCES public.sources(id) ON DELETE CASCADE,
                created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
                PRIMARY KEY (category_id, source_id)
            )
        `);

        await queryRunner.query(`
            CREATE INDEX IF NOT EXISTS category_sources_source_id_idx
            ON public.category_sources(source_id)
        `);

        await queryRunner.query(`
            INSERT INTO public.category_sources (category_id, source_id)
            SELECT DISTINCT m.category_id, ms.source_id
            FROM public.model_sources ms
            INNER JOIN public.models m ON m.id = ms.model_id
            WHERE m.category_id IS NOT NULL
            ON CONFLICT DO NOTHING
        `);
    }

    async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`DROP INDEX IF EXISTS public.category_sources_source_id_idx`);
        await queryRunner.query(`DROP TABLE IF EXISTS public.category_sources`);
    }
}
