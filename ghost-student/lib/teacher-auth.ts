import { mkdir, readFile, writeFile } from "fs/promises";
import path from "path";

export interface TeacherAccount {
  name: string;
  email: string;
  password: string;
  createdAt: string;
}

export const TEACHER_EMAIL_DOMAIN = "mnsu.edu";

const DATA_DIR = path.join(process.cwd(), ".data");
const DATA_FILE = path.join(DATA_DIR, "teacher-accounts.json");

export function normalizeTeacherEmail(email: string) {
  return email.trim().toLowerCase();
}

export function isAllowedTeacherEmail(email: string) {
  return normalizeTeacherEmail(email).endsWith(`@${TEACHER_EMAIL_DOMAIN}`);
}

async function ensureDataFile() {
  await mkdir(DATA_DIR, { recursive: true });

  try {
    await readFile(DATA_FILE, "utf8");
  } catch {
    await writeFile(DATA_FILE, "[]", "utf8");
  }
}

async function readAccounts() {
  await ensureDataFile();

  try {
    const raw = await readFile(DATA_FILE, "utf8");
    const parsed = JSON.parse(raw);

    if (!Array.isArray(parsed)) {
      return [] as TeacherAccount[];
    }

    return parsed.filter(
      (account): account is TeacherAccount =>
        typeof account?.name === "string" &&
        typeof account?.email === "string" &&
        typeof account?.password === "string" &&
        typeof account?.createdAt === "string"
    );
  } catch {
    return [];
  }
}

async function writeAccounts(accounts: TeacherAccount[]) {
  await ensureDataFile();
  await writeFile(DATA_FILE, JSON.stringify(accounts, null, 2), "utf8");
}

export async function getTeacherByEmail(email: string) {
  const normalizedEmail = normalizeTeacherEmail(email);
  const accounts = await readAccounts();
  return (
    accounts.find((account) => normalizeTeacherEmail(account.email) === normalizedEmail) ||
    null
  );
}

export async function createTeacherAccount(account: TeacherAccount) {
  const email = normalizeTeacherEmail(account.email);

  if (!isAllowedTeacherEmail(email)) {
    throw new Error(`Teacher accounts must use an @${TEACHER_EMAIL_DOMAIN} email.`);
  }

  const accounts = await readAccounts();
  const exists = accounts.some(
    (existing) => normalizeTeacherEmail(existing.email) === email
  );

  if (exists) {
    throw new Error("A teacher account with this email already exists.");
  }

  const normalizedAccount = {
    ...account,
    email,
  };

  accounts.push(normalizedAccount);
  await writeAccounts(accounts);
  return normalizedAccount;
}

export async function validateTeacherLogin(email: string, password: string) {
  if (!isAllowedTeacherEmail(email)) {
    return null;
  }

  const account = await getTeacherByEmail(email);
  if (!account || account.password !== password) {
    return null;
  }

  return account;
}
