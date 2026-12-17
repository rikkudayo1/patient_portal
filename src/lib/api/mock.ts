import "server-only";
import { randomBytes, randomUUID, scryptSync, timingSafeEqual } from "node:crypto";
import { DEMO_ACCOUNT, seedPatients, seedReports } from "@/lib/mock/seed";
import type { EcgReport, PatientRecord, PatientUser } from "@/lib/api/types";

/**
 * In-memory stand-in for the doctor-side backend. Every exported function
 * maps to a real endpoint, so going live means replacing these bodies with
 * fetch calls and keeping the signatures.
 *
 *   signIn            -> POST /api/v1/auth/login (OAuth2 form, returns a JWT)
 *   signUp            -> NOT IN BACKEND YET: POST /api/v1/patient-auth/register
 *                        { id_card, dob, email, password }
 *   getSessionUser    -> decode the JWT, or GET /api/v1/patient-auth/me (not in backend yet)
 *   getPatientReports -> NOT IN BACKEND YET: GET /api/v1/me/reports
 *                        (closest today: GET /api/v1/reports/history/{patient_id}, clinician-only)
 *
 * State lives on globalThis so it survives dev hot reloads. It is lost when the
 * server restarts, which signs everyone out and removes accounts made by signup.
 */

type Account = { id: string; email: string; passwordHash: string; patientId: string };
type Store = {
  patients: PatientRecord[];
  reports: EcgReport[];
  accounts: Account[];
  sessions: Map<string, { accountId: string; expiresAt: number }>;
};

const SESSION_TTL_MS = 1000 * 60 * 60 * 8;

function hashPassword(password: string) {
  const salt = randomBytes(16);
  return `${salt.toString("hex")}:${scryptSync(password, salt, 32).toString("hex")}`;
}

function verifyPassword(password: string, stored: string) {
  const [saltHex, hashHex] = stored.split(":");
  const expected = Buffer.from(hashHex, "hex");
  const actual = scryptSync(password, Buffer.from(saltHex, "hex"), expected.length);
  return timingSafeEqual(actual, expected);
}

const globalStore = globalThis as typeof globalThis & { __patientPortalMock?: Store };

function store(): Store {
  globalStore.__patientPortalMock ??= {
    patients: structuredClone(seedPatients),
    reports: structuredClone(seedReports),
    accounts: [{
      id: "acct-demo",
      email: DEMO_ACCOUNT.email,
      passwordHash: hashPassword(DEMO_ACCOUNT.password),
      patientId: DEMO_ACCOUNT.patientId,
    }],
    sessions: new Map(),
  };
  return globalStore.__patientPortalMock;
}

function toUser(account: Account): PatientUser {
  const patient = store().patients.find((item) => item.id === account.patientId);
  return { accountId: account.id, email: account.email, patientId: account.patientId, name: patient?.name ?? account.email };
}

function createSession(accountId: string) {
  const token = randomBytes(32).toString("hex");
  store().sessions.set(token, { accountId, expiresAt: Date.now() + SESSION_TTL_MS });
  return token;
}

export type AuthResult = { ok: true; token: string } | { ok: false; error: string; field?: string };

export async function signIn(email: string, password: string): Promise<AuthResult> {
  const account = store().accounts.find((item) => item.email === email.toLowerCase());
  if (!account || !verifyPassword(password, account.passwordHash)) {
    return { ok: false, error: "That email and password don’t match an account." };
  }
  return { ok: true, token: createSession(account.id) };
}

export async function signUp(input: { idCard: string; dob: string; email: string; password: string }): Promise<AuthResult> {
  const { patients, accounts } = store();
  const email = input.email.toLowerCase();
  if (accounts.some((item) => item.email === email)) {
    return { ok: false, field: "email", error: "An account with this email already exists. Try signing in." };
  }

  const patient = patients.find((item) => item.id_card === input.idCard && item.dob === input.dob);
  // One message for "no record" and "wrong birth date" so the form can't be used to probe ID numbers.
  if (!patient) {
    return { ok: false, field: "record", error: "We couldn’t match these details to a patient record. Check them, or ask your clinic." };
  }
  if (accounts.some((item) => item.patientId === patient.id)) {
    return { ok: false, field: "record", error: "This record already has an account. Try signing in instead." };
  }

  const account: Account = { id: randomUUID(), email, passwordHash: hashPassword(input.password), patientId: patient.id };
  accounts.push(account);
  return { ok: true, token: createSession(account.id) };
}

export async function signOut(token: string) {
  store().sessions.delete(token);
}

export async function getSessionUser(token: string): Promise<PatientUser | null> {
  const { sessions, accounts } = store();
  const session = sessions.get(token);
  if (!session) return null;
  if (session.expiresAt < Date.now()) {
    sessions.delete(token);
    return null;
  }
  const account = accounts.find((item) => item.id === session.accountId);
  return account ? toUser(account) : null;
}

export async function getPatientRecord(patientId: string): Promise<PatientRecord | null> {
  return store().patients.find((item) => item.id === patientId) ?? null;
}

export async function getPatientReports(patientId: string): Promise<EcgReport[]> {
  return store().reports.filter((item) => item.patient_id === patientId);
}
