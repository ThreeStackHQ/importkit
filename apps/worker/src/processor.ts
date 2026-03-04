import { Job } from 'bullmq';
import * as fs from 'fs';
import * as path from 'path';
import Papa from 'papaparse';
import ExcelJS from 'exceljs';
import { createHmac } from 'crypto';
import { db, importSessions, importRows } from '@importkit/db';
import { eq } from 'drizzle-orm';

interface SchemaField {
  field: string;
  type: 'string' | 'number' | 'boolean' | 'date' | 'email';
  required?: boolean;
  unique?: boolean;
}

interface JobData {
  sessionId: string;
  filePath: string;
  fileName: string;
  schema: SchemaField[];
  webhookUrl?: string;
  delimiter: string;
}

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

interface ValidationResult {
  valid: boolean;
  value: unknown;
  error?: string;
}

function validateAndCoerce(
  value: unknown,
  field: SchemaField,
  uniqueSets: Map<string, Set<unknown>>,
): ValidationResult {
  const raw =
    value === null || value === undefined ? '' : String(value).trim();

  if (field.required && raw === '') {
    return { valid: false, value: raw, error: `${field.field} is required` };
  }
  if (raw === '') return { valid: true, value: null };

  let coerced: unknown = raw;

  switch (field.type) {
    case 'number': {
      const n = Number(raw);
      if (isNaN(n)) {
        return {
          valid: false,
          value: raw,
          error: `${field.field} must be a number`,
        };
      }
      coerced = n;
      break;
    }
    case 'boolean': {
      const lower = raw.toLowerCase();
      if (!['true', 'false', '1', '0', 'yes', 'no'].includes(lower)) {
        return {
          valid: false,
          value: raw,
          error: `${field.field} must be boolean`,
        };
      }
      coerced = ['true', '1', 'yes'].includes(lower);
      break;
    }
    case 'date': {
      const d = new Date(raw);
      if (isNaN(d.getTime())) {
        return {
          valid: false,
          value: raw,
          error: `${field.field} must be a valid date`,
        };
      }
      coerced = d.toISOString();
      break;
    }
    case 'email': {
      if (!EMAIL_RE.test(raw)) {
        return {
          valid: false,
          value: raw,
          error: `${field.field} must be a valid email`,
        };
      }
      coerced = raw.toLowerCase();
      break;
    }
    default:
      coerced = raw;
  }

  if (field.unique) {
    const set = uniqueSets.get(field.field) ?? new Set();
    if (set.has(coerced)) {
      return {
        valid: false,
        value: coerced,
        error: `${field.field} must be unique`,
      };
    }
    set.add(coerced);
    uniqueSets.set(field.field, set);
  }

  return { valid: true, value: coerced };
}

async function parseFile(
  filePath: string,
  delimiter: string,
): Promise<Record<string, unknown>[]> {
  const ext = path.extname(filePath).toLowerCase();

  if (ext === '.csv') {
    const content = fs.readFileSync(filePath, 'utf-8');
    const result = Papa.parse<Record<string, unknown>>(content, {
      header: true,
      delimiter,
      skipEmptyLines: true,
    });
    return result.data;
  } else {
    const workbook = new ExcelJS.Workbook();
    await workbook.xlsx.readFile(filePath);
    const worksheet = workbook.worksheets[0];
    const rows: Record<string, unknown>[] = [];
    let headers: string[] = [];
    worksheet.eachRow((row, rowNumber) => {
      if (rowNumber === 1) {
        headers = (row.values as unknown[]).slice(1).map((v) => String(v ?? ''));
      } else {
        const obj: Record<string, unknown> = {};
        const values = (row.values as unknown[]).slice(1);
        headers.forEach((h, i) => {
          obj[h] = values[i] ?? null;
        });
        rows.push(obj);
      }
    });
    return rows;
  }
}

async function fireWebhook(
  webhookUrl: string,
  payload: unknown,
  attempt = 0,
): Promise<void> {
  const body = JSON.stringify(payload);
  const sig = createHmac('sha256', process.env.WEBHOOK_SECRET ?? 'importkit')
    .update(body)
    .digest('hex');

  try {
    const res = await fetch(webhookUrl, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'X-ImportKit-Signature': `sha256=${sig}`,
      },
      body,
    });
    if (!res.ok && attempt < 3) {
      const delays = [30000, 300000, 1800000];
      await new Promise((r) => setTimeout(r, delays[attempt]));
      return fireWebhook(webhookUrl, payload, attempt + 1);
    }
  } catch {
    if (attempt < 3) {
      const delays = [30000, 300000, 1800000];
      await new Promise((r) => setTimeout(r, delays[attempt]));
      return fireWebhook(webhookUrl, payload, attempt + 1);
    }
  }
}

interface ProcessedRow {
  rowIndex: number;
  data: Record<string, unknown>;
  errors: string[];
  status: 'valid' | 'error';
}

export async function processImport(job: Job<JobData>): Promise<void> {
  const { sessionId, filePath, schema, webhookUrl, delimiter } = job.data;

  try {
    const rawRows = await parseFile(filePath, delimiter);
    const uniqueSets = new Map<string, Set<unknown>>();
    const processedRows: ProcessedRow[] = [];

    rawRows.forEach((rawRow, rowIndex) => {
      const data: Record<string, unknown> = {};
      const errors: string[] = [];

      schema.forEach((field) => {
        const rawVal = rawRow[field.field];
        const result = validateAndCoerce(rawVal, field, uniqueSets);
        data[field.field] = result.value;
        if (!result.valid && result.error) errors.push(result.error);
      });

      processedRows.push({
        rowIndex,
        data,
        errors,
        status: errors.length === 0 ? 'valid' : 'error',
      });
    });

    const BATCH_SIZE = 500;
    for (let i = 0; i < processedRows.length; i += BATCH_SIZE) {
      const batch = processedRows.slice(i, i + BATCH_SIZE);
      await db()
        .insert(importRows)
        .values(
          batch.map((r) => ({
            sessionId,
            rowIndex: r.rowIndex,
            data: r.data,
            errors: r.errors,
            status: r.status,
          })),
        );
    }

    const rowsValid = processedRows.filter((r) => r.status === 'valid').length;
    const rowsError = processedRows.filter((r) => r.status === 'error').length;

    await db()
      .update(importSessions)
      .set({
        status: 'complete',
        rowsTotal: processedRows.length,
        rowsValid,
        rowsError,
        completedAt: new Date(),
      })
      .where(eq(importSessions.id, sessionId));

    try {
      fs.unlinkSync(filePath);
    } catch {
      // ignore cleanup errors
    }

    if (webhookUrl) {
      await fireWebhook(webhookUrl, {
        event: 'import.complete',
        sessionId,
        rowsTotal: processedRows.length,
        rowsValid,
        rowsError,
      });
    }
  } catch (error) {
    await db()
      .update(importSessions)
      .set({ status: 'failed', completedAt: new Date() })
      .where(eq(importSessions.id, sessionId));
    throw error;
  }
}
