import { describe, expect, it } from "vitest";
import {
  validateAddress,
  validateEmail,
  validateName,
  validateOrder,
  validatePhone,
  validateTime,
} from "../src/logic/validation";
import type { OrderFormInput } from "../src/orderTypes";

describe("Валидация отдельных полей (FieldValidation)", () => {
  describe("validateName", () => {
    it("принимает любые непустые имена, включая цифры и спецсимволы, и обрезает пробелы", () => {
      expect(validateName("  Анна-Мария  ")).toEqual({ status: true, data: "Анна-Мария" });
      expect(validateName("Иван_007!")).toEqual({ status: true, data: "Иван_007!" });
      expect(validateName("Я")).toEqual({ status: true, data: "Я" });
      expect(validateName("Я Петров")).toEqual({ status: true, data: "Я Петров" });
    });

    it("отклоняет пустую строку и строку из одних пробелов", () => {
      expect(validateName("").status).toBe(false);
      expect(validateName("   ").status).toBe(false);
    });
  });

  describe("validatePhone", () => {
    it("принимает ровно 11 цифр (+7 или 8) и приводит к +7XXXXXXXXXX", () => {
      expect(validatePhone("7 (921) 123-45-67")).toEqual({
        status: true,
        data: "79211234567",
      });
      expect(validatePhone("89211234567")).toEqual({
        status: true,
        data: "79211234567",
      });
    });

    it("отклоняет пустой номер, 10 цифр без кода, 12 цифр и неверный код страны", () => {
      expect(validatePhone("").status).toBe(false);
      expect(validatePhone("9211234567").status).toBe(false);
      expect(validatePhone("792112345678").status).toBe(false);
      expect(validatePhone("19211234567").status).toBe(false);
    });
  });

  describe("validateEmail", () => {
    it("приводит валидный email к нижнему регистру", () => {
      expect(validateEmail("  Client.SPB@Example.RU  ")).toEqual({
        status: true,
        data: "client.spb@example.ru",
      });
    });

    it("принимает адрес с доменом 2-го уровня", () => {
      expect(validateEmail("Client.SPB@Example.spb.RU  ")).toEqual({
        status: true,
        data: "client.spb@example.spb.ru",
      });
    });

    it("принимает пустой email, отклоняет некорректный формат", () => {
      expect(validateEmail("").status).toBe(true);
      expect(validateEmail("   ").status).toBe(true);
      expect(validateEmail("user@").status).toBe(false);
      expect(validateEmail("use r@domain.ru").status).toBe(false);
      expect(validateEmail("user@domain").status).toBe(false);
    });
  });

  describe("validateAddress", () => {
    it("пропускает обязательный адрес с улицей и номером дома", () => {
      expect(validateAddress("  Невский пр-кт, д. 28, кв. 15  ")).toEqual({
        status: true,
        data: "Невский пр-кт, д. 28, кв. 15",
      });
    });

    it("отклоняет пустой адрес и адрес без номера дома", () => {
      expect(validateAddress("").status).toBe(false);
      expect(validateAddress("   ").status).toBe(false);
      expect(validateAddress("Невский проспект").status).toBe(false);
    });
  });

  describe("validateTime", () => {
    it("принимает обязательное время ('asap' или ЧЧ:ММ)", () => {
      expect(validateTime("asap")).toEqual({ status: true, data: "asap" });
      expect(validateTime("09:30")).toEqual({ status: true, data: "09:30" });
      expect(validateTime("23:59")).toEqual({ status: true, data: "23:59" });
    });

    it("отклоняет пустое время и неверный формат", () => {
      expect(validateTime("").status).toBe(false);
      expect(validateTime("   ").status).toBe(false);
      expect(validateTime("25:00").status).toBe(false);
    });
  });
});

describe("validateOrder (общая проверка формы)", () => {
  const VALID_FORM: OrderFormInput = {
    name: "  Дмитрий_1  ",
    phone: "8 (911) 777-88-99",
    email: "Dima@Test.ru",
    address: "Лиговский пр-кт, 50",
    time: "19:00",
  };

  it("возвращает status: true по всем 5 обязательным полям", () => {
    const result = validateOrder(VALID_FORM);

    expect(Object.values(result).every((field) => field.status)).toBe(true);
    expect(result).toEqual({
      name: { status: true, data: "Дмитрий_1" },
      phone: { status: true, data: "79117778899" },
      email: { status: true, data: "dima@test.ru" },
      address: { status: true, data: "Лиговский пр-кт, 50" },
      time: { status: true, data: "19:00" },
    });
  });

  it("возвращает status: false для всех полей кроме email при отправке пустой формы", () => {
    const result = validateOrder({
      name: "",
      phone: "",
      email: "",
      address: "",
      time: "",
    });

    const { email, ...requiredFields } = result;

    expect(email).toEqual({ status: true, data: "" });
    expect(Object.values(requiredFields).every((field) => !field.status)).toBe(true);
  });
});
