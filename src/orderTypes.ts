export interface OrderFormInput {
  name: string;
  phone: string;
  email: string;
  address: string;
  time: string;
}

export interface OrderFormValidation {
  name: FieldValidation;
  phone: FieldValidation;
  email: FieldValidation;
  address: FieldValidation;
  time: FieldValidation;
}

export interface FieldValidation {
  status: boolean;
  error?: string;
  data?: string;
}
