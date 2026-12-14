import { AppDataSource } from "../../../shared/config/data-source";
import { CaseMember } from "../entities/CaseMember";
import type { CaseMemberRole } from "../../../shared/authorization/authorization.service";
import type { CaseStatus } from "@/types/case";

const caseMemberRepository = AppDataSource.getRepository(CaseMember);

interface CaseDetailRow {
    id: string;
    title: string;
    description: string | null;
    status: string;
    createdAt: Date;
    updatedAt: Date;
    ownerId: string;
    ownerEmail: string;
    ownerFullName: string;
    ownerIsPlatformAdmin: boolean;
    ownerActive: boolean;
    ownerCreatedAt: Date;
    memberCount: number;
}

interface CaseMemberRow {
    userId: string;
    role: CaseMemberRole;
    addedAt: Date;
    userEmail: string;
    userFullName: string;
    userIsPlatformAdmin: boolean;
    userActive: boolean;
    userCreatedAt: Date;
}

interface DocumentCountRow {
    count: number;
}

function toUser(row: {
    email: string;
    fullName: string;
    isPlatformAdmin: boolean;
    active: boolean;
    createdAt: Date;
}) {
    return {
        email: row.email,
        fullName: row.fullName,
        isPlatformAdmin: row.isPlatformAdmin,
        active: row.active,
        createdAt: row.createdAt,
    };
}

export async function getCaseMembershipRole(caseId: string, userId: string): Promise<CaseMemberRole | null> {
    const membership = await caseMemberRepository.findOneBy({
        caseId,
        userId
    });

    return membership ? membership.memberRole : null;
}

export async function isCaseMember(caseId: string, userId: string): Promise<boolean> {
    return (await getCaseMembershipRole(caseId, userId)) !== null;
}

export async function listMyCases(params: {
    userId: string;
    page: number;
    limit: number;
    query?: string;
    status?: CaseStatus;
}) {
    const { userId, page, limit, query, status } = params;
    const conditions = ["cm.user_id = $1"];
    const values: unknown[] = [userId];

    if (query) {
        values.push(`%${query}%`);
        conditions.push(`c.title ILIKE $${values.length}`);
    }

    if (status) {
        values.push(status);
        conditions.push(`c.status = $${values.length}`);
    }

    const where = conditions.join(" AND ");
    const countRows = (await AppDataSource.query(
        `
        SELECT COUNT(*)::int AS total
        FROM public.cases c
        INNER JOIN public.case_members cm ON cm.case_id = c.id
        WHERE ${where}
        `,
        values,
    )) as Array<{ total: number }>;

    const total = countRows[0]?.total ?? 0;
    const items = await AppDataSource.query(
        `
        SELECT
            c.id,
            c.title,
            c.status,
            cm.member_role AS "myRole",
            (
                SELECT COUNT(*)::int
                FROM public.case_members members
                WHERE members.case_id = c.id
            ) AS "memberCount",
            (
                SELECT COUNT(*)::int
                FROM public.documents d
                WHERE d.case_id = c.id AND d.status = 'disponible'
            ) AS "documentCount",
            c.created_at AS "createdAt",
            c.updated_at AS "updatedAt"
        FROM public.cases c
        INNER JOIN public.case_members cm ON cm.case_id = c.id
        WHERE ${where}
        ORDER BY c.updated_at DESC, c.id
        LIMIT $${values.length + 1}
        OFFSET $${values.length + 2}
        `,
        [...values, limit, (page - 1) * limit],
    );

    return {
        items,
        total,
        page,
        limit,
        totalPages: Math.ceil(total / limit),
    };
}

export async function createCase(params: {
    userId: string;
    title: string;
    description?: string;
}) {
    const created = await AppDataSource.transaction(async (manager) => {
        const rows = await manager.query(
            `
            INSERT INTO public.cases (title, description, created_by)
            VALUES ($1, $2, $3)
            RETURNING id
            `,
            [params.title, params.description?.trim() || null, params.userId],
        );
        const caseId = rows[0]?.id as string | undefined;

        if (!caseId) {
            throw new Error("CASE_CREATE_FAILED");
        }

        await manager.query(
            `
            INSERT INTO public.case_members (case_id, user_id, member_role, added_by)
            VALUES ($1, $2, 'owner', $2)
            `,
            [caseId, params.userId],
        );

        return caseId;
    });

    return getCaseDetail(created);
}

export async function updateCase(
    caseId: string,
    updates: { title?: string; description?: string; status?: CaseStatus },
) {
    const fields: string[] = [];
    const values: unknown[] = [caseId];

    if (updates.title !== undefined) {
        values.push(updates.title);
        fields.push(`title = $${values.length}`);
    }

    if (updates.description !== undefined) {
        values.push(updates.description.trim() || null);
        fields.push(`description = $${values.length}`);
    }

    if (updates.status !== undefined) {
        values.push(updates.status);
        fields.push(`status = $${values.length}`);
    }

    if (fields.length === 0) {
        return getCaseDetail(caseId);
    }

    values.push(new Date());
    fields.push(`updated_at = $${values.length}`);

    const rows = await AppDataSource.query(
        `
        UPDATE public.cases
        SET ${fields.join(", ")}
        WHERE id = $1
        RETURNING id
        `,
        values,
    );

    return rows.length ? getCaseDetail(caseId) : null;
}

export async function archiveCase(caseId: string): Promise<boolean> {
    const rows = await AppDataSource.query(
        `
        UPDATE public.cases
        SET status = 'archivado', updated_at = NOW()
        WHERE id = $1
        RETURNING id
        `,
        [caseId],
    );

    return rows.length > 0;
}

export async function getCaseMembers(caseId: string) {
    const detail = await getCaseDetail(caseId);
    return detail?.members ?? null;
}

export async function searchCaseMemberCandidates(caseId: string, query: string) {
    return AppDataSource.query(
        `
        SELECT
            u.id,
            u.email,
            u.full_name AS "fullName",
            u.is_platform_admin AS "isPlatformAdmin",
            u.is_active AS "active",
            u.created_at AS "createdAt"
        FROM public.users u
        WHERE u.is_active = TRUE
          AND u.id NOT IN (
              SELECT cm.user_id
              FROM public.case_members cm
              WHERE cm.case_id = $1
          )
          AND (u.email ILIKE $2 OR u.full_name ILIKE $2)
        ORDER BY u.full_name ASC
        LIMIT 10
        `,
        [caseId, `%${query}%`],
    );
}

export async function addCaseMember(caseId: string, userId: string, addedBy: string) {
    const users = await AppDataSource.query(
        `SELECT id FROM public.users WHERE id = $1 AND is_active = TRUE`,
        [userId],
    );

    if (users.length === 0) {
        return { kind: "user-not-found" as const };
    }

    try {
        const rows = await AppDataSource.query(
            `
            INSERT INTO public.case_members (case_id, user_id, member_role, added_by)
            VALUES ($1, $2, 'collaborator', $3)
            RETURNING created_at AS "addedAt"
            `,
            [caseId, userId, addedBy],
        );
        const memberRows = (await AppDataSource.query(
            `
            SELECT
                u.id,
                u.email,
                u.full_name AS "fullName",
                u.is_platform_admin AS "isPlatformAdmin",
                u.is_active AS "active",
                u.created_at AS "createdAt"
            FROM public.users u
            WHERE u.id = $1
            `,
            [userId],
        )) as Array<{
            id: string;
            email: string;
            fullName: string;
            isPlatformAdmin: boolean;
            active: boolean;
            createdAt: Date;
        }>;

        return {
            kind: "created" as const,
            member: {
                userId,
                role: "collaborator" as const,
                addedAt: rows[0].addedAt,
                user: memberRows[0],
            },
        };
    } catch (error) {
        if (
            typeof error === "object" &&
            error !== null &&
            "driverError" in error &&
            typeof error.driverError === "object" &&
            error.driverError !== null &&
            "code" in error.driverError &&
            error.driverError.code === "23505"
        ) {
            return { kind: "already-member" as const };
        }

        throw error;
    }
}

export async function removeCaseMember(caseId: string, userId: string): Promise<"removed" | "not-found" | "owner"> {
    const rows = await AppDataSource.query(
        `
        DELETE FROM public.case_members
        WHERE case_id = $1 AND user_id = $2
          AND member_role = 'collaborator'
        RETURNING user_id
        `,
        [caseId, userId],
    );

    if (rows.length) {
        return "removed";
    }

    const membership = await AppDataSource.query(
        `SELECT member_role FROM public.case_members WHERE case_id = $1 AND user_id = $2`,
        [caseId, userId],
    );

    return membership[0]?.member_role === "owner" ? "owner" : "not-found";
}

export async function getCaseDetail(caseId: string) {
    const caseRows = (await AppDataSource.query(
        `
        SELECT
            c.id,
            c.title,
            c.description,
            c.status,
            c.created_at AS "createdAt",
            c.updated_at AS "updatedAt",
            c.created_by AS "ownerId",
            owner.email AS "ownerEmail",
            owner.full_name AS "ownerFullName",
            owner.is_platform_admin AS "ownerIsPlatformAdmin",
            owner.is_active AS "ownerActive",
            owner.created_at AS "ownerCreatedAt",
            (
                SELECT COUNT(*)::int
                FROM public.case_members cm
                WHERE cm.case_id = c.id
            ) AS "memberCount"
        FROM public.cases c
        INNER JOIN public.users owner ON owner.id = c.created_by
        WHERE c.id = $1
        `,
        [caseId],
    )) as CaseDetailRow[];

    const caseRow = caseRows[0];

    if (!caseRow) {
        return null;
    }

    const documentCountRows = (await AppDataSource.query(
        `SELECT COUNT(*)::int AS "count" FROM public.documents WHERE case_id = $1 AND status = 'disponible'`,
        [caseId],
    )) as DocumentCountRow[];
    const documentCount = documentCountRows[0]?.count ?? 0;

    const memberRows = (await AppDataSource.query(
        `
        SELECT
            cm.user_id AS "userId",
            cm.member_role AS "role",
            cm.created_at AS "addedAt",
            u.email AS "userEmail",
            u.full_name AS "userFullName",
            u.is_platform_admin AS "userIsPlatformAdmin",
            u.is_active AS "userActive",
            u.created_at AS "userCreatedAt"
        FROM public.case_members cm
        INNER JOIN public.users u ON u.id = cm.user_id
        WHERE cm.case_id = $1
        ORDER BY (cm.member_role = 'owner') DESC, u.full_name ASC
        `,
        [caseId],
    )) as CaseMemberRow[];

    const owner = {
        id: caseRow.ownerId,
        ...toUser({
            email: caseRow.ownerEmail,
            fullName: caseRow.ownerFullName,
            isPlatformAdmin: caseRow.ownerIsPlatformAdmin,
            active: caseRow.ownerActive,
            createdAt: caseRow.ownerCreatedAt,
        }),
    };

    return {
        id: caseRow.id,
        title: caseRow.title,
        description: caseRow.description,
        status: caseRow.status,
        memberCount: caseRow.memberCount,
        documentCount,
        createdAt: caseRow.createdAt,
        updatedAt: caseRow.updatedAt,
        owner,
        members: memberRows.map((member) => ({
            userId: member.userId,
            role: member.role,
            addedAt: member.addedAt,
            user: {
                id: member.userId,
                ...toUser({
                    email: member.userEmail,
                    fullName: member.userFullName,
                    isPlatformAdmin: member.userIsPlatformAdmin,
                    active: member.userActive,
                    createdAt: member.userCreatedAt,
                }),
            },
        })),
    };
}
