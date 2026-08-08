import Dexie, { Table } from 'dexie';
import { Patient, Visit, Alert, IncentiveClaim } from '../types';

export class MediLinkDatabase extends Dexie {
  patients!: Table<Patient>;
  visits!: Table<Visit>;
  alerts!: Table<Alert>;
  incentives!: Table<IncentiveClaim>;

  constructor() {
    super('MediLinkDB');
    this.version(1).stores({
      patients: 'id, village_id, created_by, phone',
      visits: 'device_record_id, patient_id, worker_id, village_id, triage_level, synced, client_created_at',
      alerts: 'id, visit_id, status, created_at',
      incentives: 'id, visit_id, status'
    });
  }
}

export const db = new MediLinkDatabase();

export async function initializeDatabaseSeed() {
  const patientCount = await db.patients.count();
  if (patientCount > 0) return;

  const now = new Date().toISOString();
  const yesterday = new Date(Date.now() - 86400000).toISOString();
  const twoDaysAgo = new Date(Date.now() - 172800000).toISOString();

  // Initial Patients
  const initialPatients: Patient[] = [
    {
      id: 'pat-101',
      name: 'Sunita Sharma',
      age: 34,
      gender: 'Female',
      village_id: 'vil-1',
      village_name: 'Khed Shivapur',
      phone: '+91 98234 11201',
      abha_id: '91-2304-5891-1029',
      created_by: 'wrk-1',
      created_at: twoDaysAgo
    },
    {
      id: 'pat-102',
      name: 'Ramesh Patil',
      age: 52,
      gender: 'Male',
      village_id: 'vil-1',
      village_name: 'Khed Shivapur',
      phone: '+91 97120 44312',
      abha_id: '91-8890-1234-9901',
      created_by: 'wrk-1',
      created_at: yesterday
    },
    {
      id: 'pat-103',
      name: 'Pooja Jhavar',
      age: 26,
      gender: 'Female',
      village_id: 'vil-2',
      village_name: 'Saswad Rural',
      phone: '+91 99012 33411',
      created_by: 'wrk-2',
      created_at: yesterday
    },
    {
      id: 'pat-104',
      name: 'Aarav Deshmukh',
      age: 4,
      gender: 'Male',
      village_id: 'vil-1',
      village_name: 'Khed Shivapur',
      phone: '+91 98234 11201',
      created_by: 'wrk-1',
      created_at: now
    }
  ];

  // Initial Visits
  const initialVisits: Visit[] = [
    {
      id: 'srv-v1',
      device_record_id: 'dev-rec-001',
      patient_id: 'pat-101',
      patient_name: 'Sunita Sharma',
      patient_age: 34,
      patient_gender: 'Female',
      worker_id: 'wrk-1',
      worker_name: 'Priya Kulkarni (ASHA)',
      village_id: 'vil-1',
      village_name: 'Khed Shivapur',
      raw_transcript: 'Sunita Sharma, 34 saal, pregnancy ke 7th month me severe headache aur legs me swelling. BP high lag raha hai.',
      symptoms: {
        chief_complaint: 'Severe headache and leg edema during 3rd trimester pregnancy',
        symptoms_list: ['Severe headache', 'Bilateral leg swelling/edema', 'Suspected pregnancy hypertension'],
        high_risk_flags: ['Preeclampsia risk', 'High BP sign'],
        recommended_action: 'Immediate referral to PHC for Blood Pressure check and preeclampsia evaluation',
        referral_needed: true
      },
      triage_level: 'HIGH',
      triage_source: 'ai',
      geo_lat: 18.3512,
      geo_lng: 73.8504,
      synced: true,
      synced_at: yesterday,
      client_created_at: twoDaysAgo,
      server_created_at: twoDaysAgo
    },
    {
      id: 'srv-v2',
      device_record_id: 'dev-rec-002',
      patient_id: 'pat-102',
      patient_name: 'Ramesh Patil',
      patient_age: 52,
      patient_gender: 'Male',
      worker_id: 'wrk-1',
      worker_name: 'Priya Kulkarni (ASHA)',
      village_id: 'vil-1',
      village_name: 'Khed Shivapur',
      raw_transcript: 'Ramesh Patil, 52 saal, halka bukhaar aur gale me kharaash do din se.',
      symptoms: {
        chief_complaint: 'Mild fever and sore throat for 2 days',
        symptoms_list: ['Low grade fever', 'Sore throat', 'Mild fatigue'],
        high_risk_flags: [],
        recommended_action: 'Warm water gargles, paracetamol if fever increases, rest at home.',
        referral_needed: false
      },
      triage_level: 'LOW',
      triage_source: 'ai',
      geo_lat: 18.3520,
      geo_lng: 73.8510,
      synced: true,
      synced_at: yesterday,
      client_created_at: yesterday,
      server_created_at: yesterday
    },
    {
      device_record_id: 'dev-rec-003',
      patient_id: 'pat-103',
      patient_name: 'Pooja Jhavar',
      patient_age: 26,
      patient_gender: 'Female',
      worker_id: 'wrk-2',
      worker_name: 'Sunanda Jadhav (ASHA)',
      village_id: 'vil-2',
      village_name: 'Saswad Rural',
      raw_transcript: 'Pooja, 26 saal, persistent cough for 2 weeks with night sweats.',
      symptoms: {
        chief_complaint: 'Persistent cough 14+ days with nocturnal diaphoresis',
        symptoms_list: ['Chronic cough > 2 weeks', 'Night sweats', 'Weight loss'],
        high_risk_flags: ['Suspected Pulmonary TB'],
        recommended_action: 'Refer to PHC for Sputum test & Chest X-ray.',
        referral_needed: true
      },
      triage_level: 'MEDIUM',
      triage_source: 'rule_based',
      geo_lat: 18.3400,
      geo_lng: 74.0300,
      synced: false,
      client_created_at: yesterday
    }
  ];

  // Initial Alerts
  const initialAlerts: Alert[] = [
    {
      id: 'alt-001',
      visit_id: 'srv-v1',
      device_record_id: 'dev-rec-001',
      patient_name: 'Sunita Sharma',
      patient_age: 34,
      village_name: 'Khed Shivapur',
      chief_complaint: 'Severe headache and leg edema during 3rd trimester pregnancy',
      high_risk_flags: ['Preeclampsia risk', 'High BP sign'],
      triage_level: 'HIGH',
      status: 'pending',
      created_at: twoDaysAgo
    }
  ];

  // Initial Incentives
  const initialIncentives: IncentiveClaim[] = [
    {
      id: 'inc-01',
      visit_id: 'srv-v1',
      patient_name: 'Sunita Sharma',
      category: 'High-Risk Referral',
      amount_inr: 500,
      date: twoDaysAgo.split('T')[0],
      status: 'Approved'
    },
    {
      id: 'inc-02',
      visit_id: 'srv-v2',
      patient_name: 'Ramesh Patil',
      category: 'Routine Door-to-Door Intake',
      amount_inr: 100,
      date: yesterday.split('T')[0],
      status: 'Approved'
    }
  ];

  await db.patients.bulkAdd(initialPatients);
  await db.visits.bulkAdd(initialVisits);
  await db.alerts.bulkAdd(initialAlerts);
  await db.incentives.bulkAdd(initialIncentives);
}
