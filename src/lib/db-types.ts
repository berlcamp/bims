// Hand-written DB types matching supabase/migrations/0001_init.sql.
// Update when migrations change.

export type CivilStatus = "single" | "married" | "widowed" | "separated" | "divorced";
export type Sex = "M" | "F";
export type Relationship = "head" | "spouse" | "child" | "parent" | "sibling" | "other";
export type CaseType = "blotter" | "complaint";
export type CaseStatus = "filed" | "in_progress" | "resolved" | "dismissed" | "endorsed";
export type CertificateType = "clearance" | "indigency" | "residency";
export type CertificateStatus = "pending" | "issued" | "denied" | "cancelled";
export type Role = "admin" | "staff" | "clerk";

export type Profile = {
  id: string;
  full_name: string | null;
  role: Role;
  active: boolean;
  created_at: string;
  updated_at: string;
};

export type BarangaySettings = {
  id: number;
  name: string;
  address: string | null;
  city: string | null;
  province: string | null;
  region: string | null;
  logo_url: string | null;
  punong_barangay_name: string | null;
  secretary_name: string | null;
  treasurer_name: string | null;
  default_clearance_fee: number;
  default_indigency_fee: number;
  default_residency_fee: number;
  updated_at: string;
};

export type Household = {
  id: string;
  household_no: string;
  address_line: string | null;
  purok_sitio: string | null;
  head_constituent_id: string | null;
  notes: string | null;
  created_at: string;
  updated_at: string;
};

export type Constituent = {
  id: string;
  first_name: string;
  middle_name: string | null;
  last_name: string;
  suffix: string | null;
  sex: Sex;
  birthdate: string | null;
  civil_status: CivilStatus | null;
  contact_no: string | null;
  email: string | null;
  occupation: string | null;
  citizenship: string | null;
  household_id: string | null;
  relationship_to_head: Relationship | null;
  is_voter: boolean;
  photo_url: string | null;
  date_of_residency: string | null;
  created_at: string;
  updated_at: string;
};

export type Case = {
  id: string;
  case_no: string;
  case_type: CaseType;
  complainant_id: string | null;
  complainant_name: string | null;
  respondent_id: string | null;
  respondent_name: string | null;
  incident_date: string | null;
  reported_date: string;
  location: string | null;
  narrative: string | null;
  status: CaseStatus;
  resolution: string | null;
  resolved_at: string | null;
  recorded_by: string | null;
  created_at: string;
  updated_at: string;
};

export type CertificateRequest = {
  id: string;
  control_no: string;
  constituent_id: string;
  certificate_type: CertificateType;
  purpose: string | null;
  status: CertificateStatus;
  fee_amount: number;
  paid: boolean;
  requested_at: string;
  issued_at: string | null;
  issued_by: string | null;
  pdf_url: string | null;
  remarks: string | null;
  created_at: string;
  updated_at: string;
};
