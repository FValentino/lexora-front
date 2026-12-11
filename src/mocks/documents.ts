import { ana, bruno, carla } from "@/mocks/caseUsers";
import type { User } from "@/types/case";
import type { CaseDocument } from "@/types/document";

type MockDocument = Pick<CaseDocument, "fileName" | "sizeBytes"> & Partial<CaseDocument>;

let nextDocumentNumber = 1;

function createMockDocuments(
  caseNumber: string,
  uploadedBy: User,
  createdAt: string,
  documents: MockDocument[]
): CaseDocument[] {
  return documents.map((document) => ({
    id: `d0c00000-0000-4000-8000-${String(nextDocumentNumber++).padStart(12, "0")}`,
    caseId: `ca5e0000-0000-4000-8000-0000000000${caseNumber}`,
    contentType: "application/pdf",
    status: "disponible",
    uploadedBy,
    createdAt,
    ...document,
  }));
}

export const documents: CaseDocument[] = [
  ...createMockDocuments("01", ana, "2026-11-10T10:30:00.000Z", [
    { fileName: "telegrama-despido.pdf", sizeBytes: 348_160 },
    { fileName: "recibos-de-sueldo.pdf", sizeBytes: 2_411_724 },
  ]),
  ...createMockDocuments("01", bruno, "2026-12-05T15:20:00.000Z", [
    { fileName: "liquidacion-indemnizacion.pdf", sizeBytes: 187_392 },
  ]),
  ...createMockDocuments("02", ana, "2026-11-12T12:00:00.000Z", [
    { fileName: "partida-defuncion.pdf", sizeBytes: 512_000 },
    { fileName: "declaratoria-herederos.pdf", sizeBytes: 1_153_434 },
  ]),
  ...createMockDocuments("03", bruno, "2026-11-13T10:00:00.000Z", [
    { fileName: "acta-matrimonio.pdf", sizeBytes: 430_080 },
    { fileName: "convenio-regulador.pdf", sizeBytes: 894_976 },
    { fileName: "inventario-de-bienes.pdf", sizeBytes: 3_250_585 },
  ]),
  ...createMockDocuments("03", ana, "2026-11-20T10:00:00.000Z", [
    { fileName: "propuesta-cuota-alimentaria.pdf", sizeBytes: 215_040 },
  ]),
  // Carga sin confirmar: no tiene que aparecer en el listado ni contarse.
  ...createMockDocuments("04", ana, "2026-11-16T14:30:00.000Z", [
    { fileName: "contrato-sin-confirmar.pdf", sizeBytes: 640_000, status: "pendiente" },
  ]),
  ...createMockDocuments("05", carla, "2026-11-18T09:00:00.000Z", [
    { fileName: "comprobantes-de-gastos.pdf", sizeBytes: 5_662_310 },
  ]),
  // Más de 10 documentos, para probar la paginación.
  ...createMockDocuments("06", ana, "2026-11-18T11:00:00.000Z", [
    { fileName: "denuncia-art.pdf", sizeBytes: 420_864 },
    { fileName: "historia-clinica.pdf", sizeBytes: 8_808_038 },
    { fileName: "radiografias.pdf", sizeBytes: 9_437_184 },
    { fileName: "informe-medico-laboral.pdf", sizeBytes: 733_184 },
    { fileName: "alta-medica.pdf", sizeBytes: 198_656 },
    { fileName: "recibos-de-sueldo-2026.pdf", sizeBytes: 2_202_009 },
    { fileName: "carta-documento-enviada.pdf", sizeBytes: 301_056 },
    { fileName: "respuesta-art.pdf", sizeBytes: 276_480 },
  ]),
  ...createMockDocuments("06", carla, "2026-12-01T16:00:00.000Z", [
    { fileName: "pericia-medica.pdf", sizeBytes: 1_887_436 },
    { fileName: "testimonio-companero.pdf", sizeBytes: 154_624 },
    { fileName: "fotos-lugar-del-accidente.pdf", sizeBytes: 7_340_032 },
    { fileName: "calculo-incapacidad.pdf", sizeBytes: 122_880 },
  ]),
  ...createMockDocuments("07", ana, "2026-11-19T12:30:00.000Z", [
    { fileName: "factura-impaga.pdf", sizeBytes: 98_304 },
    { fileName: "acuerdo-de-pago.pdf", sizeBytes: 245_760 },
  ]),
  ...createMockDocuments("09", ana, "2026-11-23T13:30:00.000Z", [
    { fileName: "telegrama-recibido.pdf", sizeBytes: 312_320 },
  ]),
  ...createMockDocuments("11", carla, "2026-11-25T11:30:00.000Z", [
    { fileName: "denuncia-de-siniestro.pdf", sizeBytes: 540_672 },
    { fileName: "presupuesto-reparacion.pdf", sizeBytes: 167_936 },
    { fileName: "sentencia.pdf", sizeBytes: 1_258_291 },
  ]),
  ...createMockDocuments("12", bruno, "2026-11-26T10:30:00.000Z", [
    { fileName: "contrato-ajeno.pdf", sizeBytes: 380_928 },
  ]),
  ...createMockDocuments("13", carla, "2026-11-27T10:30:00.000Z", [
    { fileName: "partida-ajena.pdf", sizeBytes: 290_816 },
  ]),
];

export function findCaseDocuments(caseId: string): CaseDocument[] {
  return documents.filter((document) => document.caseId === caseId && document.status === "disponible");
}
