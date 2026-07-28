import type { AISessionStatus, ComplaintType, Priority, Severity } from "./enums";

export interface ComplaintExtractedFields {
  customer_name?: string | null;
  customer_email?: string | null;
  product_name?: string | null;
  product_strength_grade?: string | null;
  batch_lot_number?: string | null;
  manufacturing_date?: string | null;
  expiry_date?: string | null;
  quantity_affected?: number | null;
  quantity_unit?: string | null;
  complaint_type?: ComplaintType | null;
  complaint_date?: string | null;
  description?: string | null;
  severity?: Severity | null;
  priority?: Priority | null;
}

export interface CompletenessCheck {
  is_complete: boolean;
  missing_fields: string[];
  notes?: string | null;
}

export interface ClassificationResult {
  complaint_type?: ComplaintType | null;
  initial_severity?: Severity | null;
  initial_priority?: Priority | null;
  reasoning?: string | null;
}

export interface DuplicateCandidate {
  complaint_id: string;
  complaint_number: string;
  similarity_score: number;
  reasoning: string;
}

export interface RiskAssessmentOut {
  patient_safety_impact: number;
  likelihood_of_recurrence: number;
  detectability: number;
  risk_score: number;
  severity_classification: Severity;
  confidence: number;
  reasoning: string;
}

export interface CAPASuggestion {
  capa_type: string;
  description: string;
  rationale: string;
}

export interface AISessionResult {
  id: string;
  complaint_id: string;
  model_used: string;
  status: AISessionStatus;
  extracted_fields: ComplaintExtractedFields | null;
  completeness: CompletenessCheck | null;
  classification: ClassificationResult | null;
  duplicate_matches: DuplicateCandidate[];
  risk_assessment: RiskAssessmentOut | null;
  root_cause_suggestion: string | null;
  capa_suggestions: CAPASuggestion[];
  summary: string | null;
  recommended_next_actions: string[];
  duration_ms: number | null;
  created_at: string;
}

export interface IntakeAnalysisResult {
  extracted_fields: ComplaintExtractedFields;
  completeness: CompletenessCheck;
  classification: ClassificationResult;
  duplicate_matches: DuplicateCandidate[];
  risk_assessment: RiskAssessmentOut | null;
  root_cause_suggestion: string | null;
  capa_suggestions: CAPASuggestion[];
  summary: string | null;
  recommended_next_actions: string[];
}

export interface AttachmentOut {
  id: string;
  complaint_id: string | null;
  file_name: string;
  file_type: string;
  file_size_bytes: number;
  created_at: string;
}
