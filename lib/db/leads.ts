import { FieldValue, Timestamp } from "firebase-admin/firestore";

import { adminDb } from "@/lib/db";

export type LeadRecord = {
  id: string;
  createdAt: Timestamp | FieldValue;
  email: string;
  companyName?: string;
  notes?: string;
  source?: string;
};

const LEADS_COLLECTION = "leads";

export async function createLead(data: Omit<LeadRecord, "id" | "createdAt">) {
  const docRef = await adminDb.collection(LEADS_COLLECTION).add({
    ...data,
    createdAt: FieldValue.serverTimestamp(),
  });

  return docRef.id;
}
