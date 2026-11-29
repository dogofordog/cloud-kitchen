import type { FieldValidation, OrderFormInput, OrderFormValidation } from "../orderTypes";

export function validateName(rawName: string): FieldValidation {
  const name = rawName.trim();
  if (!name) {
    return { status: false, error: "Укажите ваше имя" };
  }
  if (name.length < 1) {
    return { status: false, error: "Имя должно содержать минимум 1 символ" };
  }

  return { status: true, data: name };
}

export function validatePhone(rawPhone: string): FieldValidation {
  const digits = rawPhone.replace(/\D/g, "");
  if (!digits) {
    return { status: false, error: "Укажите номер телефона" };
  }

  if (digits.length === 11 && (digits.startsWith("7") || digits.startsWith("8"))) {
    return { status: true, data: `7${digits.slice(1)}` };
  }

  return { status: false, error: "Введите корректный российский номер (11 цифр)" };
}

export function validateEmail(rawEmail: string): FieldValidation {
  const email = rawEmail.trim().toLowerCase();

  if (!email) {
    return { status: true, data: "" };
  }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) {
    return { status: false, error: "Некорректный формат email" };
  }
  return { status: true, data: email };
}

export function validateAddress(rawAddress: string): FieldValidation {
  const address = rawAddress.trim();
  if (!address) {
    return { status: false, error: "Укажите адрес доставки" };
  }
  if (address.length < 5) {
    return { status: false, error: "Укажите улицу и номер дома" };
  }
  if (!/\d/.test(address)) {
    return { status: false, error: "Укажите номер дома в адресе" };
  }
  return { status: true, data: address };
}

export function validateTime(rawTime: string): FieldValidation {
  const time = rawTime.trim();
  if (!time) {
    return { status: false, error: "Выберите время доставки" };
  }
  if (time === "asap") {
    return { status: true, data: "asap" };
  }
  if (!/^([01]\d|2[0-3]):([0-5]\d)$/.test(time)) {
    return { status: false, error: "Укажите время в формате ЧЧ:ММ" };
  }
  return { status: true, data: time };
}

export function validateOrder(form: OrderFormInput): OrderFormValidation {
  return {
    name: validateName(form.name),
    address: validateAddress(form.address),
    email: validateEmail(form.email),
    phone: validatePhone(form.phone),
    time: validateTime(form.time),
  };
}
