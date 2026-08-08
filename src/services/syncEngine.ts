import { db } from '../db';
import { parseTranscriptWithAI } from './aiEngine';

export interface SyncProgress {
  total: number;
  synced: number;
  failed: number;
  inProgress: boolean;
}

export class SyncEngine {
  private isSyncing: boolean = false;

  public async getUnsyncedCount(): Promise<number> {
    return await db.visits.where('synced').equals(0).count();
  }

  public async syncQueue(
    isOnline: boolean,
    apiKey?: string,
    onProgress?: (progress: SyncProgress) => void
  ): Promise<{ success: number; failed: number }> {
    if (!isOnline || this.isSyncing) {
      return { success: 0, failed: 0 };
    }

    this.isSyncing = true;
    const unsyncedVisits = await db.visits.where('synced').equals(0).toArray();

    let successCount = 0;
    let failedCount = 0;
    const total = unsyncedVisits.length;

    if (onProgress) {
      onProgress({ total, synced: 0, failed: 0, inProgress: true });
    }

    for (let i = 0; i < unsyncedVisits.length; i++) {
      const visit = unsyncedVisits[i];

      try {
        // Simulate network latency per item
        await new Promise((r) => setTimeout(r, 400));

        let updatedTriage = visit.triage_level;
        let updatedSource = visit.triage_source;
        let updatedSymptoms = visit.symptoms;

        // If the visit was classified offline via rule_based, upgrade with AI engine
        if (visit.triage_source === 'rule_based') {
          const aiResult = await parseTranscriptWithAI(visit.raw_transcript, apiKey, true);
          updatedTriage = aiResult.triage_level;
          updatedSource = 'ai';
          updatedSymptoms = aiResult.symptoms;
        }

        const now = new Date().toISOString();

        // Perform idempotent update in local DB matching server upsert semantics
        await db.visits.update(visit.device_record_id, {
          synced: true,
          synced_at: now,
          server_created_at: now,
          triage_level: updatedTriage,
          triage_source: updatedSource,
          symptoms: updatedSymptoms
        });

        // If the visit upgraded to HIGH triage, generate an alert for Doctor queue
        if (updatedTriage === 'HIGH') {
          const existingAlert = await db.alerts.where('device_record_id').equals(visit.device_record_id).first();
          if (!existingAlert) {
            await db.alerts.add({
              id: 'alt-' + Math.random().toString(36).substring(2, 9),
              visit_id: visit.id || 'srv-' + visit.device_record_id,
              device_record_id: visit.device_record_id,
              patient_name: visit.patient_name,
              patient_age: visit.patient_age,
              village_name: visit.village_name,
              chief_complaint: updatedSymptoms.chief_complaint,
              high_risk_flags: updatedSymptoms.high_risk_flags,
              triage_level: 'HIGH',
              status: 'pending',
              created_at: now
            });
          }
        }

        successCount++;
      } catch (err) {
        console.error('Failed to sync record:', visit.device_record_id, err);
        failedCount++;
      }

      if (onProgress) {
        onProgress({ total, synced: successCount, failed: failedCount, inProgress: true });
      }
    }

    this.isSyncing = false;

    if (onProgress) {
      onProgress({ total, synced: successCount, failed: failedCount, inProgress: false });
    }

    return { success: successCount, failed: failedCount };
  }
}

export const syncEngine = new SyncEngine();
