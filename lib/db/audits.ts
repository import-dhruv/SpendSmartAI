import { FieldValue, Timestamp } from "firebase-admin/firestore";

import { adminDb } from "@/lib/db";

export type AuditRecord = {
  id: string;
  createdAt: Timestamp | FieldValue;
  updatedAt: Timestamp | FieldValue;
  input: Record<string, unknown>;
  aiSummary: string;
  results: Record<string, unknown>;
};

const AUDITS_COLLECTION = "audits";

export async function createAudit(
  data: Omit<AuditRecord, "id" | "createdAt" | "updatedAt">,
) {
  const docRef = await adminDb.collection(AUDITS_COLLECTION).add({
    ...data,
    createdAt: FieldValue.serverTimestamp(),
    updatedAt: FieldValue.serverTimestamp(),
  });

  return docRef.id;
}
