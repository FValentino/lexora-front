import type { User } from "@/types/case";

function createMockUser(id: string, fullName: string, email: string): User {
  return {
    id,
    fullName,
    email,
    isPlatformAdmin: false,
    active: true,
    createdAt: "2026-11-01T09:00:00.000Z",
  };
}

export const ana = createMockUser("11111111-1111-4111-8111-111111111111", "Ana Gómez", "ana.gomez@estudio.example");
export const bruno = createMockUser("33333333-3333-4333-8333-333333333333", "Bruno Díaz", "bruno.diaz@estudio.example");
export const carla = createMockUser("44444444-4444-4444-8444-444444444444", "Carla Ruiz", "carla.ruiz@estudio.example");

export const currentUser = ana;

export const CURRENT_USER_ID = currentUser.id;
