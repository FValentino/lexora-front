import type { Source } from "@/types/source";

export const sources: Source[] = [
  { id: "s0000000-0000-4000-8000-000000000001", type: "legislacion", title: "Ley de Contrato de Trabajo N.º 20.744", issuer: "Congreso de la Nación", url: "https://example.com/ley-20744", fileName: null, contentType: null, sizeBytes: null, status: "disponible", jurisdictionId: "j0000000-0000-4000-8000-000000000001", publishedAt: "1974-09-11", notes: null, visibility: "institution", createdAt: "2026-11-01T10:00:00.000Z" },
  { id: "s0000000-0000-4000-8000-000000000002", type: "legislacion", title: "Código Civil y Comercial de la Nación", issuer: "Congreso de la Nación", url: "https://example.com/ccyc", fileName: null, contentType: null, sizeBytes: null, status: "disponible", jurisdictionId: "j0000000-0000-4000-8000-000000000001", publishedAt: "2014-10-08", notes: null, visibility: "institution", createdAt: "2026-11-01T10:00:00.000Z" },
  { id: "s0000000-0000-4000-8000-000000000003", type: "jurisprudencia", title: "Fallo de ejemplo sobre indemnización por despido", issuer: "Cámara Nacional de Apelaciones del Trabajo", url: null, fileName: null, contentType: null, sizeBytes: null, status: "disponible", jurisdictionId: null, publishedAt: "2020-05-12", notes: null, visibility: "institution", createdAt: "2026-11-02T10:00:00.000Z" },
  { id: "s0000000-0000-4000-8000-000000000004", type: "doctrina", title: "Manual de derecho laboral (ejemplo)", issuer: null, url: null, fileName: null, contentType: null, sizeBytes: null, status: "disponible", jurisdictionId: null, publishedAt: null, notes: null, visibility: "institution", createdAt: "2026-11-03T10:00:00.000Z" },
  { id: "s0000000-0000-4000-8000-000000000005", type: "link", title: "Guía de trámites de sucesiones", issuer: null, url: "https://example.com/sucesiones", fileName: null, contentType: null, sizeBytes: null, status: "disponible", jurisdictionId: null, publishedAt: null, notes: null, visibility: "institution", createdAt: "2026-11-04T10:00:00.000Z" },
];

export const modelSources: { modelId: string; sourceId: string }[] = [
  { modelId: "7f3c2a10-0000-4000-8000-000000000001", sourceId: "s0000000-0000-4000-8000-000000000001" },
];