import { ana, bruno, carla, CURRENT_USER_ID } from "@/mocks/caseUsers";
import { findCaseDocuments } from "@/mocks/documents";
import type {
  CaseDetail,
  CaseMember,
  CaseMemberRole,
  CaseStatus,
  CaseSummary,
  User,
} from "@/types/case";

export type StoredCase = {
  id: string;
  title: string;
  description: string | null;
  status: CaseStatus;
  owner: User;
  members: CaseMember[];
  createdAt: string;
  updatedAt: string;
};

type MockCase = Pick<StoredCase, "id" | "title" | "createdAt"> &
  Partial<StoredCase> & { owner: User; collaborators?: User[] };

export function createMockCase({ owner, collaborators = [], ...data }: MockCase): StoredCase {
  const toMember = (user: User, role: CaseMemberRole): CaseMember => ({
    userId: user.id,
    user,
    role,
    addedAt: data.createdAt,
  });

  return {
    description: null,
    status: "abierto",
    owner,
    members: [
      toMember(owner, "owner"),
      ...collaborators.map((user) => toMember(user, "collaborator")),
    ],
    updatedAt: data.createdAt,
    ...data,
  };
}

export const cases: StoredCase[] = [
  createMockCase({
    id: "ca5e0000-0000-4000-8000-000000000001",
    title: "Despido García c/ Textil Sur",
    description: "Reclamo por despido sin causa e indemnización impaga.",
    owner: ana,
    collaborators: [bruno],
    createdAt: "2026-11-10T10:00:00.000Z",
    updatedAt: "2026-12-05T15:20:00.000Z",
  }),
  createMockCase({
    id: "ca5e0000-0000-4000-8000-000000000002",
    title: "Sucesión Fernández",
    description: "Sucesión ab intestato con tres herederos.",
    owner: ana,
    createdAt: "2026-11-12T11:30:00.000Z",
  }),
  createMockCase({
    id: "ca5e0000-0000-4000-8000-000000000003",
    title: "Divorcio López y Pérez",
    description: "Divorcio de común acuerdo con convenio regulador.",
    owner: bruno,
    collaborators: [ana],
    createdAt: "2026-11-13T09:15:00.000Z",
  }),
  createMockCase({
    id: "ca5e0000-0000-4000-8000-000000000004",
    title: "Desalojo local comercial Rivadavia",
    owner: ana,
    createdAt: "2026-11-16T14:00:00.000Z",
  }),
  createMockCase({
    id: "ca5e0000-0000-4000-8000-000000000005",
    title: "Alimentos Martínez",
    owner: bruno,
    collaborators: [ana, carla],
    createdAt: "2026-11-17T16:45:00.000Z",
  }),
  createMockCase({
    id: "ca5e0000-0000-4000-8000-000000000006",
    title: "Accidente laboral Ramírez",
    description: "Reclamo a la ART por accidente en el lugar de trabajo.",
    owner: ana,
    collaborators: [carla],
    createdAt: "2026-11-18T10:20:00.000Z",
  }),
  createMockCase({
    id: "ca5e0000-0000-4000-8000-000000000007",
    title: "Cobro de pesos Inmobiliaria Norte",
    status: "archivado",
    owner: ana,
    createdAt: "2026-11-19T12:00:00.000Z",
  }),
  createMockCase({
    id: "ca5e0000-0000-4000-8000-000000000008",
    title: "Sucesión Romero",
    owner: carla,
    collaborators: [ana],
    createdAt: "2026-11-20T09:40:00.000Z",
  }),
  createMockCase({
    id: "ca5e0000-0000-4000-8000-000000000009",
    title: "Despido Herrera c/ Logística Oeste",
    owner: ana,
    createdAt: "2026-11-23T13:10:00.000Z",
  }),
  createMockCase({
    id: "ca5e0000-0000-4000-8000-000000000010",
    title: "Régimen de comunicación Silva",
    status: "archivado",
    owner: ana,
    createdAt: "2026-11-24T15:00:00.000Z",
  }),
  createMockCase({
    id: "ca5e0000-0000-4000-8000-000000000011",
    title: "Daños y perjuicios Torres",
    status: "archivado",
    owner: carla,
    collaborators: [ana],
    createdAt: "2026-11-25T11:00:00.000Z",
  }),
  // Casos ajenos: Ana no es miembro, nunca tienen que aparecer en su listado.
  createMockCase({
    id: "ca5e0000-0000-4000-8000-000000000012",
    title: "Contrato Benítez (caso ajeno)",
    owner: bruno,
    createdAt: "2026-11-26T10:00:00.000Z",
  }),
  createMockCase({
    id: "ca5e0000-0000-4000-8000-000000000013",
    title: "Sucesión Acosta (caso ajeno)",
    owner: carla,
    collaborators: [bruno],
    createdAt: "2026-11-27T10:00:00.000Z",
  }),
];

export function findMyRole(storedCase: StoredCase): CaseMemberRole | null {
  const membership = storedCase.members.find((member) => member.userId === CURRENT_USER_ID);
  return membership ? membership.role : null;
}

export function toCaseSummary(storedCase: StoredCase, myRole: CaseMemberRole): CaseSummary {
  return {
    id: storedCase.id,
    title: storedCase.title,
    status: storedCase.status,
    myRole,
    memberCount: storedCase.members.length,
    documentCount: findCaseDocuments(storedCase.id).length,
    createdAt: storedCase.createdAt,
    updatedAt: storedCase.updatedAt,
  };
}

export function toCaseDetail(storedCase: StoredCase, myRole: CaseMemberRole): CaseDetail {
  return {
    ...toCaseSummary(storedCase, myRole),
    description: storedCase.description,
    owner: storedCase.owner,
    members: storedCase.members,
  };
}
