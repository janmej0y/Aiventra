export type UserRole = "admin" | "qa_manager" | "investigator" | "viewer";

export type ComplaintStatus =
  | "draft"
  | "pending_triage"
  | "pending_information"
  | "under_investigation"
  | "pending_capa"
  | "closed"
  | "reopened";

export type ComplaintSource = "email" | "pdf" | "image" | "phone" | "portal" | "manual";

export type ComplaintType =
  | "packaging_damage"
  | "broken_bottle"
  | "incorrect_label"
  | "api_impurity"
  | "temperature_excursion"
  | "tablet_cracking"
  | "seal_leakage"
  | "contamination"
  | "batch_mixup"
  | "shipping_damage"
  | "adverse_event"
  | "other";

export type Severity = "critical" | "major" | "minor";
export type Priority = "urgent" | "high" | "medium" | "low";
export type AttachmentType = "pdf" | "docx" | "txt" | "eml" | "image";
export type CAPAType = "corrective" | "preventive";
export type CAPAStatus = "open" | "in_progress" | "pending_verification" | "closed" | "overdue";
export type AISessionStatus = "running" | "completed" | "failed";

export const COMPLAINT_STATUS_LABELS: Record<ComplaintStatus, string> = {
  draft: "Draft",
  pending_triage: "Pending Triage",
  pending_information: "Pending Information",
  under_investigation: "Under Investigation",
  pending_capa: "Pending CAPA",
  closed: "Closed",
  reopened: "Reopened",
};

export const COMPLAINT_TYPE_LABELS: Record<ComplaintType, string> = {
  packaging_damage: "Packaging Damage",
  broken_bottle: "Broken Bottle",
  incorrect_label: "Incorrect Label",
  api_impurity: "API Impurity",
  temperature_excursion: "Temperature Excursion",
  tablet_cracking: "Tablet Cracking",
  seal_leakage: "Seal Leakage",
  contamination: "Contamination",
  batch_mixup: "Batch Mix-up",
  shipping_damage: "Shipping Damage",
  adverse_event: "Adverse Event",
  other: "Other",
};

export const SEVERITY_LABELS: Record<Severity, string> = {
  critical: "Critical",
  major: "Major",
  minor: "Minor",
};

export const PRIORITY_LABELS: Record<Priority, string> = {
  urgent: "Urgent",
  high: "High",
  medium: "Medium",
  low: "Low",
};
