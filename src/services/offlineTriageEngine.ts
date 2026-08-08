import type { TriageResult, StructuredSymptoms } from '../types';

export function runOfflineRuleTriage(transcript: string): TriageResult {
  const text = transcript.toLowerCase();

  let triageLevel: 'HIGH' | 'MEDIUM' | 'LOW' = 'LOW';
  const highRiskFlags: string[] = [];
  const symptomsList: string[] = [];

  // Check HIGH criteria
  if (text.includes('saas') || text.includes('breath') || text.includes('saans')) {
    highRiskFlags.push('Respiratory distress / Dyspnea');
    symptomsList.push('Shortness of breath');
    triageLevel = 'HIGH';
  }
  if (text.includes('chest') || text.includes('chhati')) {
    highRiskFlags.push('Cardiac / Acute Chest Pain Risk');
    symptomsList.push('Chest pain');
    triageLevel = 'HIGH';
  }
  if (text.includes('pregnancy') || text.includes('garbhavati') || text.includes('saal') && (text.includes('headache') || text.includes('swelling') || text.includes('bp'))) {
    highRiskFlags.push('Gestational Hypertension / Preeclampsia Alert');
    symptomsList.push('Severe headache in pregnancy', 'Peripheral edema');
    triageLevel = 'HIGH';
  }
  if (text.includes('behosh') || text.includes('unconscious') || text.includes('seizure') || text.includes('daura')) {
    highRiskFlags.push('Altered consciousness / Neurological Emergency');
    symptomsList.push('Unconsciousness or Seizure');
    triageLevel = 'HIGH';
  }

  // Check MEDIUM criteria if not already HIGH
  if (triageLevel !== 'HIGH') {
    if (text.includes('bukhaar') || text.includes('fever') || text.includes('taap')) {
      symptomsList.push('Fever (3+ days duration)');
      triageLevel = 'MEDIUM';
    }
    if (text.includes('ulti') || text.includes('vomit') || text.includes('dast') || text.includes('diarrhea')) {
      symptomsList.push('Gastrointestinal illness / Dehydration risk');
      triageLevel = 'MEDIUM';
    }
    if (text.includes('khaansi') || text.includes('cough') || text.includes('khokla')) {
      symptomsList.push('Persistent cough');
      triageLevel = 'MEDIUM';
    }
  }

  if (symptomsList.length === 0) {
    symptomsList.push('General health complaint / Minor discomfort');
  }

  let recommendedAction = 'Monitor patient symptoms at home for 24-48 hours. Consult PHC if condition worsens.';
  if (triageLevel === 'HIGH') {
    recommendedAction = 'CRITICAL: Immediate medical referral required. Alerting on-duty doctor for urgent triage.';
  } else if (triageLevel === 'MEDIUM') {
    recommendedAction = 'Schedule consultation at nearest Primary Health Center (PHC) within 24 hours.';
  }

  const structuredSymptoms: StructuredSymptoms = {
    chief_complaint: symptomsList.join(', '),
    symptoms_list: symptomsList,
    high_risk_flags: highRiskFlags,
    recommended_action: recommendedAction,
    referral_needed: triageLevel === 'HIGH' || triageLevel === 'MEDIUM'
  };

  return {
    triage_level: triageLevel,
    triage_source: 'rule_based',
    symptoms: structuredSymptoms
  };
}
