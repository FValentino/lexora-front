
import { AppDataSource } from "../../../shared/config/data-source";
import { Category } from "../entities/Category";
import { assertCategoryHierarchy, buildCategoryTree, categoryDepthWithParent } from "./category-tree";

interface CreateCategoryData {
    name: string;
    slug: string;
    kind: "rama" | "tramite" | "tipo";
    parentId?: string | null;
}

interface UpdateCategoryData {
    name?: string;
    position?: number;
}

const categoryRepository = AppDataSource.getRepository(Category);


export async function getCategories(parentId?: string, tree: boolean = false) {
    const categories = await categoryRepository.find({
        order: {
            name: "ASC"
        }
    });

    if (tree) {
        return buildCategoryTree(categories);
    }

    if (parentId) {
        return categories.filter(category => category.parentId === parentId);
    }

    return categories;
}


export async function createCategory(data: CreateCategoryData) {
    const hierarchy = await categoryRepository.find({
        select: { id: true, parentId: true },
    });
    assertCategoryHierarchy(hierarchy);

    categoryDepthWithParent(data.parentId ?? null, hierarchy);

    try {
        const category = categoryRepository.create({
            name: data.name,
            slug: data.slug,
            kind: data.kind,
            parentId: data.parentId ?? null
        });

        return await categoryRepository.save(category);
    } catch (error: any) {
        if (error.driverError?.code === "23505") {
            throw new Error("CATEGORY_SLUG_ALREADY_EXISTS");
        }

        if (error.driverError?.code === "23503") {
            throw new Error("CATEGORY_PARENT_NOT_FOUND");
        }

        throw error;
    }
}



export async function updateCategory(categoryId: string, data: UpdateCategoryData) {
    const category = await categoryRepository.findOneBy({
        id: categoryId
    });

    if (!category) {
        throw new Error("CATEGORY_NOT_FOUND");
    }

    if (data.name !== undefined) {
        category.name = data.name;
    }

    try {
        return await categoryRepository.save(category);
    } catch (error: any) {
        if (error.driverError?.code === "23505") {
            throw new Error("CATEGORY_NAME_ALREADY_EXISTS");
        }

        throw error;
    }
}


export async function deleteCategory(categoryId: string): Promise<void> {
    const category = await categoryRepository.findOneBy({
        id: categoryId
    });

    if (!category) {
        throw new Error("CATEGORY_NOT_FOUND");
    }

    const childrenCount = await categoryRepository.countBy({
        parentId: categoryId
    });

    if (childrenCount > 0) {
        throw new Error("CATEGORY_HAS_CHILDREN");
    }

    const usageRows = await AppDataSource.query<
        Array<{ models_count: string; sources_count: string }>
    >(
        `SELECT
            (SELECT COUNT(*) FROM public.models WHERE category_id = $1) AS models_count,
            (SELECT COUNT(*) FROM public.category_sources WHERE category_id = $1) AS sources_count`,
        [categoryId]
    );

    const usage = usageRows[0];

    if (usage && (Number(usage.models_count) > 0 || Number(usage.sources_count) > 0)) {
        throw new Error("CATEGORY_IN_USE");
    }

    await categoryRepository.delete({
        id: categoryId
    });
}
