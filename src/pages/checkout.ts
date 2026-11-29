import { calculateCartTotal, getCartCount, type CartItem } from "../logic/cart";
import { loadCart, saveCart } from "../logic/storage";
import { getItem, setItem } from "../data/localStorage";
import { validateOrder } from "../logic/validation";
import type { OrderFormInput, OrderFormValidation } from "../orderTypes";
import { updateBadge } from "./catalog";

// Её валидатор принимает asap или ЧЧ:ММ — слоты даём именно в таком виде
const TIME_OPTIONS = [
  { value: "asap", label: "Как можно скорее" },
  { value: "12:00", label: "12:00" },
  { value: "15:00", label: "15:00" },
  { value: "18:00", label: "18:00" },
  { value: "21:00", label: "21:00" },
];

const EMPTY_FORM: OrderFormInput = {
  name: "",
  phone: "",
  email: "",
  address: "",
  time: "",
};

let cart: CartItem[] = loadCart();
let form: OrderFormInput = { ...EMPTY_FORM };
let validation: OrderFormValidation | null = null;
let lastOrder: { form: OrderFormInput; count: number; total: number } | null =
  null;

const esc = (value: string): string =>
  value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");

const dishWord = (count: number): string => {
  if (count === 1) return "блюдо";
  if (count >= 2 && count <= 4) return "блюда";
  return "блюд";
};

// Ошибка поля: status false → текст error, иначе undefined
const fieldError = (field: keyof OrderFormInput): string | undefined => {
  const result = validation?.[field];
  return result && !result.status ? result.error : undefined;
};

const hasErrors = (): boolean =>
  validation !== null && Object.values(validation).some((r) => !r.status);

// Нормализованные данные из её валидатора (телефон 7…, email lowercase)
const normalizedForm = (v: OrderFormValidation): OrderFormInput => ({
  name: v.name.data ?? form.name,
  phone: v.phone.data ?? form.phone,
  email: v.email.data ?? form.email,
  address: v.address.data ?? form.address,
  time: v.time.data ?? form.time,
});

function fieldHtml(
  id: keyof OrderFormInput,
  label: string,
  type: string,
  placeholder: string,
): string {
  const error = fieldError(id);
  return `
    <label class="form__field${error ? " form__field--error" : ""}">
      <span class="form__label">${label}</span>
      <input class="field__control form__input" id="order-${id}" name="${id}"
        type="${type}" placeholder="${placeholder}" value="${esc(form[id])}"
        aria-invalid="${error ? "true" : "false"}" />
      ${error ? `<span class="form__error">${error}</span>` : ""}
    </label>`;
}

function timeFieldHtml(): string {
  const error = fieldError("time");
  const options = TIME_OPTIONS.map(
    (option) =>
      `<option value="${option.value}" ${form.time === option.value ? "selected" : ""}>${option.label}</option>`,
  ).join("");
  return `
    <label class="form__field${error ? " form__field--error" : ""}">
      <span class="form__label">Время доставки</span>
      <select class="field__control form__input" id="order-time" name="time"
        aria-invalid="${error ? "true" : "false"}">
        <option value="">Выберите время</option>
        ${options}
      </select>
      ${error ? `<span class="form__error">${error}</span>` : ""}
    </label>`;
}

function formHtml(): string {
  const total = calculateCartTotal(cart, getItem<string>("promo") ?? "");
  const count = getCartCount(cart);
  return `
    <form class="form" id="order-form" novalidate>
      <p class="form__summary">${count} ${dishWord(count)} · Итого ${total} ₽</p>
      ${fieldHtml("name", "Ваше имя", "text", "Ваше имя")}
      ${fieldHtml("phone", "Телефон", "tel", "+7 912 345-67-89")}
      ${fieldHtml("email", "Email (необязательно)", "email", "you@example.com")}
      ${fieldHtml("address", "Адрес доставки", "text", "Улица, дом, квартира")}
      ${timeFieldHtml()}
      <button class="btn btn--primary form__submit" type="submit">Оформить заказ</button>
    </form>`;
}

function successHtml(order: {
  form: OrderFormInput;
  count: number;
  total: number;
}): string {
  const timeLabel =
    order.form.time === "asap" ? "Как можно скорее" : order.form.time;
  return `
    <div class="success">
      <span class="success__icon" aria-hidden="true">✓</span>
      <h2 class="success__title">Спасибо за заказ!</h2>
      <dl class="success__list">
        <div><dt>Имя</dt><dd>${esc(order.form.name)}</dd></div>
        <div><dt>Телефон</dt><dd>${esc(order.form.phone)}</dd></div>
        <div><dt>Адрес доставки</dt><dd>${esc(order.form.address)}</dd></div>
        <div><dt>Время доставки</dt><dd>${esc(timeLabel)}</dd></div>
      </dl>
      <p class="success__total">${order.count} ${dishWord(order.count)} · Итого ${order.total} ₽</p>
      <a class="btn btn--primary success__cta" href="#/catalog">Вернуться в каталог</a>
    </div>`;
}

function emptyHtml(): string {
  return `
    <div class="success">
      <p class="success__empty">Корзина пуста — сначала выберите блюда.</p>
      <a class="btn btn--primary success__cta" href="#/catalog">В каталог</a>
    </div>`;
}

function render(): void {
  const root = document.querySelector<HTMLElement>("#checkout-root");
  if (!root) return;
  if (lastOrder) root.innerHTML = successHtml(lastOrder);
  else if (cart.length === 0) root.innerHTML = emptyHtml();
  else root.innerHTML = formHtml();
}

export function renderCheckout(): string {
  return `
    <section class="checkout">
      <h1 class="checkout__title">Оформление заказа</h1>
      <div id="checkout-root"></div>
    </section>`;
}

export function mountCheckout(): void {
  cart = loadCart();
  lastOrder = null;
  validation = null;
  render();

  const formEl = document.querySelector<HTMLFormElement>("#order-form");
  formEl?.addEventListener("submit", (event) => {
    event.preventDefault();
    const data = new FormData(formEl);
    form = {
      name: String(data.get("name") ?? ""),
      phone: String(data.get("phone") ?? ""),
      email: String(data.get("email") ?? ""),
      address: String(data.get("address") ?? ""),
      time: String(data.get("time") ?? ""),
    };
    validation = validateOrder(form);

    if (hasErrors()) {
      render();
      return;
    }

    lastOrder = {
      form: normalizedForm(validation),
      count: getCartCount(cart),
      total: calculateCartTotal(cart, getItem<string>("promo") ?? ""),
    };
    cart = [];
    saveCart(cart);
    setItem("promo", "");
    form = { ...EMPTY_FORM };
    validation = null;
    updateBadge();
    render();
  });
}
