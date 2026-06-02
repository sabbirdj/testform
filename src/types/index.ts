export interface Application {
  id: string;
  first_name: string;
  last_name: string;
  email: string;
  phone: string;
  date_of_birth: string;
  ssn: string;
  photo_url: string;

  current_address: string;
  current_city: string;
  current_state: string;
  current_zip: string;
  current_duration: string;
  current_landlord: string;
  current_landlord_phone: string;
  current_rent: string;

  previous_address: string;
  previous_city: string;
  previous_state: string;
  previous_zip: string;
  previous_duration: string;
  previous_landlord: string;
  previous_landlord_phone: string;

  employer: string;
  employer_address: string;
  employer_phone: string;
  position: string;
  start_date: string;
  supervisor: string;
  monthly_income: string;

  bank_name: string;
  account_type: string;

  has_felony: string;
  felony_explanation: string;

  deposit_paid: string;
  deposit_amount: string;

  payment_method: string;
  payment_screenshot_url: string;

  status: "pending" | "reviewed" | "approved" | "rejected";
  created_at: string;
  updated_at: string;
}

export interface AppSettings {
  site_title: string;
  site_subtitle: string;
  success_message: string;
  show_deposit: boolean;
  show_felony: boolean;
  show_previous_address: boolean;
  require_payment_proof: boolean;
  payment_methods: PaymentMethod[];
}

export interface PaymentMethod {
  id: string;
  name: string;
  label: string;
  qr_url: string;
  instructions: string;
  enabled: boolean;
}

export interface AdminSession {
  id: string;
  username: string;
  created_at: string;
  expires_at: string;
}