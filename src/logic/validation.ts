import type { FieldValidation, OrderFormInput, OrderFormValidation } from "../orderTypes";

export function validateName(rawName: string): FieldValidation {
  throw new Error();
}

export function validatePhone(rawPhone: string): FieldValidation {
  throw new Error();
}

export function validateEmail(rawEmail: string): FieldValidation {
  throw new Error();
}

export function validateAddress(rawAddress: string): FieldValidation {
  throw new Error();
}

export function validateTime(rawTime: string): FieldValidation {
  throw new Error();
}

export function validateOrder(form: OrderFormInput): OrderFormValidation {
  throw new Error();
}
