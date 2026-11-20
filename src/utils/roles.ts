export const ROLES = { STUDENT: "STUDENT", ADMIN: "ADMIN" } as const;
export type Role = (typeof ROLES)[keyof typeof ROLES];

/** Eski kayıtlardaki "student" / "USER" / "ADMIN" biçimlerini tek sözlüğe indirger. */
export const normalizeRole = (role?: string | null): Role =>
  String(role ?? "").toUpperCase() === ROLES.ADMIN ? ROLES.ADMIN : ROLES.STUDENT;
