import type {
  ComplaintSource,
  ComplaintStatus,
  ComplaintType,
  Priority,
  Severity,
} from "./enums";

export interface CustomerOut {
  id: string;
  name: string;
  email: string | null;
  organization: string | null;
}

export interface ProductOut {
  id: string;
  name: string;
  strength_grade: string | null;
  dosage_form: string | null;
}

export interface ComplaintOut {
  id: string;
  complaint_number: string;
  source: ComplaintSource;
  customer: CustomerOut | null;
  product: ProductOut | null;
  batch_lot_number: string | null;
  manufacturing_date: string | null;
  expiry_date: string | null;
  quantity_affected: number | null;
  quantity_unit: string | null;
  complaint_type: ComplaintType;
  complaint_date: string;
  description: string;
  severity: Severity | null;
  priority: Priority | null;
  status: ComplaintStatus;
  assigned_to_id: string | null;
  created_at: string;
  updated_at: string;
  closed_at: string | null;
}

export interface ComplaintListItem {
  id: string;
  complaint_number: string;
  customer_name: string | null;
  product_name: string | null;
  complaint_type: ComplaintType;
  severity: Severity | null;
  priority: Priority | null;
  status: ComplaintStatus;
  complaint_date: string;
  created_at: string;
}

export interface ComplaintCreatePayload {
  source: ComplaintSource;
  customer_name?: string | null;
  customer_email?: string | null;
  product_name?: string | null;
  product_strength_grade?: string | null;
  batch_lot_number?: string | null;
  manufacturing_date?: string | null;
  expiry_date?: string | null;
  quantity_affected?: number | null;
  quantity_unit?: string | null;
  complaint_type: ComplaintType;
  complaint_date: string;
  description: string;
  severity?: Severity | null;
  priority?: Priority | null;
  attachment_ids?: string[];
}

export interface ComplaintUpdatePayload {
  customer_name?: string | null;
  product_name?: string | null;
  batch_lot_number?: string | null;
  manufacturing_date?: string | null;
  expiry_date?: string | null;
  quantity_affected?: number | null;
  quantity_unit?: string | null;
  complaint_type?: ComplaintType;
  description?: string;
  severity?: Severity | null;
  priority?: Priority | null;
  status?: ComplaintStatus;
  assigned_to_id?: string | null;
}

export interface Page<T> {
  items: T[];
  total: number;
  page: number;
  page_size: number;
  total_pages: number;
}

export interface ComplaintHistoryOut {
  id: string;
  complaint_id: string;
  actor_id: string | null;
  event_type: string;
  field_name: string | null;
  old_value: string | null;
  new_value: string | null;
  created_at: string;
}

export interface CommentOut {
  id: string;
  complaint_id: string;
  author_id: string;
  body: string;
  is_internal: boolean;
  created_at: string;
}

export interface CAPAOut {
  id: string;
  complaint_id: string;
  capa_type: "corrective" | "preventive";
  description: string;
  root_cause: string | null;
  owner_id: string | null;
  due_date: string | null;
  status: string;
  effectiveness_check: string | null;
  is_ai_suggested: boolean;
  created_at: string;
}
