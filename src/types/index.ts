export type UserRole = 'worker' | 'doctor' | 'supervisor';

export type TriageLevel = 'LOW' | 'MEDIUM' | 'HIGH';
export type TriageSource = 'ai' | 'rule_based';
export type Language = 'en' | 'hi' | 'mr';

export interface Worker {
  id: string;
  name: string;
  phone: string;
  village_id: string;
  village_name: string;
}

export interface Patient {
  id: string;
  name: string;
  age: number;
  gender: 'Male' | 'Female' | 'Other';
  village_id: string;
  village_name: string;
  phone: string;
  abha_id?: string;
  created_by: string;
  created_at: string;
}

export interface StructuredSymptoms {
  chief_complaint: string;
  symptoms_list: string[];
  duration_days?: number;
  vital_signs_mentioned?: {
    fever_temp?: string;
    blood_pressure?: string;
    pulse?: string;
  };
  high_risk_flags: string[];
  recommended_action: string;
  referral_needed: boolean;
}

export interface Visit {
  id?: string; // Server ID when synced
  device_record_id: string; // Idempotency key generated on client (UUID)
  patient_id: string;
  patient_name: string;
  patient_age: number;
  patient_gender: 'Male' | 'Female' | 'Other';
  worker_id: string;
  worker_name: string;
  village_id: string;
  village_name: string;
  raw_transcript: string;
  symptoms: StructuredSymptoms;
  triage_level: TriageLevel;
  triage_source: TriageSource;
  geo_lat?: number;
  geo_lng?: number;
  synced: boolean;
  synced_at?: string;
  client_created_at: string;
  server_created_at?: string;
}

export interface Alert {
  id: string;
  visit_id: string;
  device_record_id: string;
  patient_name: string;
  patient_age: number;
  village_name: string;
  chief_complaint: string;
  high_risk_flags: string[];
  triage_level: 'HIGH';
  status: 'pending' | 'sent' | 'acknowledged';
  created_at: string;
  acknowledged_by?: string;
  acknowledged_at?: string;
}

export interface TriageResult {
  triage_level: TriageLevel;
  triage_source: TriageSource;
  symptoms: StructuredSymptoms;
}

export interface IncentiveClaim {
  id: string;
  visit_id: string;
  patient_name: string;
  category: 'ANC Checkup' | 'Child Immunization' | 'High-Risk Referral' | 'Routine Door-to-Door Intake';
  amount_inr: number;
  date: string;
  status: 'Approved' | 'Pending Verification';
}
