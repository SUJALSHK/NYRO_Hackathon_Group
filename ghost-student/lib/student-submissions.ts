import { mkdir, readFile, writeFile } from "fs/promises";
import path from "path";
import { StudentRecord } from "@/types";

export interface StoredStudentSubmission extends StudentRecord {
  submittedAt: string;
}

const DATA_DIR = path.join(process.cwd(), ".data");
const DATA_FILE = path.join(DATA_DIR, "student-submissions.json");

async function ensureDataFile() {
  await mkdir(DATA_DIR, { recursive: true });

  try {
    await readFile(DATA_FILE, "utf8");
  } catch {
    await writeFile(DATA_FILE, "[]", "utf8");
  }
}

function isValidActivityTrend(value: unknown): value is StudentRecord["activity_trend"] {
  return value === "up" || value === "stable" || value === "slightly_down" || value === "down";
}

function isStoredStudentSubmission(value: unknown): value is StoredStudentSubmission {
  if (!value || typeof value !== "object") {
    return false;
  }

  const record = value as Partial<StoredStudentSubmission>;

  return (
    typeof record.name === "string" &&
    typeof record.student_email === "string" &&
    typeof record.message === "string" &&
    typeof record.missed_assignments === "number" &&
    typeof record.quiz_average === "number" &&
    isValidActivityTrend(record.activity_trend) &&
    typeof record.submittedAt === "string"
  );
}

async function readStudentSubmissions() {
  await ensureDataFile();

  try {
    const raw = await readFile(DATA_FILE, "utf8");
    const parsed = JSON.parse(raw);

    if (!Array.isArray(parsed)) {
      return [] as StoredStudentSubmission[];
    }

    return parsed.filter(isStoredStudentSubmission);
  } catch {
    return [];
  }
}

async function writeStudentSubmissions(submissions: StoredStudentSubmission[]) {
  await ensureDataFile();
  await writeFile(DATA_FILE, JSON.stringify(submissions, null, 2), "utf8");
}

export async function addStudentSubmission(
  submission: StoredStudentSubmission
) {
  const submissions = await readStudentSubmissions();
  submissions.push(submission);
  await writeStudentSubmissions(submissions);
  return submissions.length - 1;
}

export async function getStudentSubmissions() {
  return readStudentSubmissions();
}
