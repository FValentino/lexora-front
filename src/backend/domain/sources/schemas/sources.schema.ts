import { z } from "zod";

const sourceTypes = ["legislacion", "jurisprudencia", "doctrina", "link", "bibliografia"] as const;
const sourceVisibility = ["institution", "private"] as const;

export const sourceUrlSchema = z.url().refine((value) => {
    try {
        const protocol = new URL(value).protocol;
        return protocol === "http:" || protocol === "https:";
    } catch {
        return false;
    }
}, "La URL debe usar HTTP o HTTPS");

export const createSourceSchema = z.object({
    type: z.enum(sourceTypes),
    title: z.string().trim().min(1).max(300),
    issuer: z.string().max(200).nullable().optional(),
    url: sourceUrlSchema.nullable().optional(),
    jurisdictionId: z.uuid().nullable().optional(),
    publishedAt: z.string().regex(/^\d{4}-\d{2}-\d{2}$/).nullable().optional(),
    notes: z.string().nullable().optional(),
    visibility: z.enum(sourceVisibility).optional(),
    categoryIds: z.array(z.uuid()).max(50).optional(),
});

export const updateSourceSchema = z.object({
    title: z.string().trim().min(1).max(300).optional(),
    url: sourceUrlSchema.nullable().optional(),
    type: z.enum(sourceTypes).optional(),
});
