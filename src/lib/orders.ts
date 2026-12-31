import { randomInt } from "node:crypto";
import { isUsStateCode } from "@/data/us-states";
import {
  buildLineKey,
  formatOptionsLabel,
  getLineLimit,
  isPurchasable,
  resolveOptions,
  shippingCentsFor,
  toCents,
} from "@/lib/cart";
import { dbGetOrderByNumber, dbInsertOrder, dbListOrders, dbListProducts, dbUpdateOrderStatus } from "@/lib/db";
import { isOrderStatus, isPaymentStatus } from "@/lib/order-constants";
import type {
  OrderCustomer,
  OrderItem,
  OrderRecord,
  OrderStatus,
  PaymentMethod,
  PaymentStatus,
  Product,
} from "@/types/commerce";

/**
 * Server-side order logic. The client sends only product IDs, chosen options
 * and quantities — every price, shipping charge and total is recalculated here
 * from the live catalogue before an order is saved.
 */

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const POSTAL_PATTERN = /^\d{5}(-\d{4})?$/;
const ORDER_NUMBER_ALPHABET = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";

export type OrderFieldErrors = Record<string, string>;

export type CreateOrderResult =
  | { ok: true; order: OrderRecord }
  | { ok: false; status: number; message: string; errors?: OrderFieldErrors };

interface RawOrderItem {
  productId: string;
  options: Record<string, string>;
  quantity: number;
}

interface ParsedOrderInput {
  customer: OrderCustomer;
  notes: string;
  paymentMethod: PaymentMethod;
  items: RawOrderItem[];
}

function cleanText(value: unknown): string {
  if (typeof value !== "string") return "";
  // Replace control characters with spaces and collapse repeated whitespace.
  return value.replace(/[\u0000-\u001f\u007f]/g, " ").replace(/\s+/g, " ").trim();
}

function cleanMultiline(value: unknown): string {
  if (typeof value !== "string") return "";
  return value.replace(/\r\n?/g, "\n").replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f\u007f]/g, "").trim();
}

function parseOrderInput(raw: unknown): { ok: true; value: ParsedOrderInput } | { ok: false; errors: OrderFieldErrors } {
  const source = raw && typeof raw === "object" && !Array.isArray(raw) ? (raw as Record<string, unknown>) : {};
  const customerRaw =
    source.customer && typeof source.customer === "object" && !Array.isArray(source.customer)
      ? (source.customer as Record<string, unknown>)
      : {};
  const errors: OrderFieldErrors = {};

  const firstName = cleanText(customerRaw.firstName);
  if (firstName.length < 1) errors.firstName = "Enter your first name.";
  else if (firstName.length > 60) errors.firstName = "Keep your first name under 60 characters.";

  const lastName = cleanText(customerRaw.lastName);
  if (lastName.length < 1) errors.lastName = "Enter your last name.";
  else if (lastName.length > 60) errors.lastName = "Keep your last name under 60 characters.";

  const email = cleanText(customerRaw.email);
  if (!email) errors.email = "Enter your email address.";
  else if (email.length > 254 || !EMAIL_PATTERN.test(email)) errors.email = "Enter a valid email address, e.g. name@example.com.";

  const phone = cleanText(customerRaw.phone);
  if (phone) {
    const digits = phone.replace(/\D/g, "");
    if (phone.length > 30 || digits.length < 7 || digits.length > 15) {
      errors.phone = "Enter a valid phone number, or leave it blank.";
    }
  }

  const address1 = cleanText(customerRaw.address1);
  if (address1.length < 4) errors.address1 = "Enter your street address.";
  else if (address1.length > 120) errors.address1 = "Keep the street address under 120 characters.";

  const address2 = cleanText(customerRaw.address2);
  if (address2.length > 120) errors.address2 = "Keep the apartment, suite or unit under 120 characters.";

  const city = cleanText(customerRaw.city);
  if (city.length < 2) errors.city = "Enter your city.";
  else if (city.length > 80) errors.city = "Keep the city under 80 characters.";

  const state = cleanText(customerRaw.state).toUpperCase();
  if (!isUsStateCode(state)) errors.state = "Choose your state.";

  const postalCode = cleanText(customerRaw.postalCode);
  if (!POSTAL_PATTERN.test(postalCode)) errors.postalCode = "Enter a 5-digit ZIP code (ZIP+4 is welcome).";

  const country = cleanText(customerRaw.country || "US").toUpperCase();
  if (country !== "US") errors.country = "We currently ship within the United States only.";

  const notes = cleanMultiline(source.notes);
  if (notes.length > 600) errors.notes = "Keep order notes under 600 characters.";

  const paymentMethodRaw = cleanText(source.paymentMethod) || "cod";
  if (paymentMethodRaw !== "cod") {
    errors.paymentMethod = "Choose an available payment method.";
  }

  const items: RawOrderItem[] = [];
  if (!Array.isArray(source.items) || source.items.length === 0) {
    errors.items = "Your bag is empty.";
  } else if (source.items.length > 50) {
    errors.items = "Your bag has too many different items. Please split your order.";
  } else {
    for (const entry of source.items) {
      if (!entry || typeof entry !== "object") continue;
      const record = entry as { productId?: unknown; options?: unknown; quantity?: unknown };
      if (typeof record.productId !== "string" || !record.productId) continue;
      const options: Record<string, string> = {};
      if (record.options && typeof record.options === "object" && !Array.isArray(record.options)) {
        for (const [name, value] of Object.entries(record.options as Record<string, unknown>)) {
          if (typeof value === "string") options[name] = value;
        }
      }
      const quantity = typeof record.quantity === "number" ? record.quantity : Number(record.quantity);
      items.push({ productId: record.productId, options, quantity });
    }
    if (items.length === 0) errors.items = "Your bag is empty.";
  }

  if (Object.keys(errors).length > 0) return { ok: false, errors };

  return {
    ok: true,
    value: {
      customer: {
        firstName,
        lastName,
        email,
        phone,
        address1,
        address2,
        city,
        state,
        postalCode,
        country: "US",
      },
      notes,
      paymentMethod: paymentMethodRaw as PaymentMethod,
      items,
    },
  };
}

function generateOrderNumber(): string {
  const now = new Date();
  const year = String(now.getUTCFullYear()).slice(-2);
  const month = String(now.getUTCMonth() + 1).padStart(2, "0");
  const day = String(now.getUTCDate()).padStart(2, "0");
  let suffix = "";
  for (let index = 0; index < 8; index += 1) {
    suffix += ORDER_NUMBER_ALPHABET[randomInt(ORDER_NUMBER_ALPHABET.length)];
  }
  return `KZ-${year}${month}${day}-${suffix}`;
}

/**
 * Validates the submitted bag against the live catalogue, recalculates every
 * amount and saves the order. Returns 409 when a product or option is no longer
 * available so the shopper can review the bag.
 */
export async function createOrder(raw: unknown): Promise<CreateOrderResult> {
  const parsed = parseOrderInput(raw);
  if (!parsed.ok) {
    return { ok: false, status: 400, message: "Please check the highlighted fields and try again.", errors: parsed.errors };
  }
  const { customer, notes, paymentMethod, items: rawItems } = parsed.value;

  const products = await dbListProducts({ includeDrafts: false });
  const byId = new Map(products.map((product) => [product.id, product]));

  const lines = new Map<string, { product: Product; options: Record<string, string>; quantity: number }>();
  let problem: string | null = null;

  for (const item of rawItems) {
    const product = byId.get(item.productId);
    if (!product) {
      problem = "One or more pieces in your bag are no longer available. Please review your bag and try again.";
      break;
    }
    const options = resolveOptions(product, item.options);
    if (!options) {
      problem = `The selected options for ${product.name} are no longer available. Please choose again from the product page.`;
      break;
    }
    if (!isPurchasable(product)) {
      problem = `${product.name} is currently sold out. Remove it from your bag to continue.`;
      break;
    }
    const limit = getLineLimit(product);
    if (!Number.isInteger(item.quantity) || item.quantity < 1) {
      problem = `Enter a valid quantity for ${product.name}.`;
      break;
    }
    if (item.quantity > limit) {
      problem = `You can order up to ${limit} of ${product.name} per order.`;
      break;
    }
    const key = buildLineKey(product.id, options);
    const existing = lines.get(key);
    if (existing) {
      const merged = existing.quantity + item.quantity;
      if (merged > limit) {
        problem = `You can order up to ${limit} of ${product.name} per order.`;
        break;
      }
      existing.quantity = merged;
    } else {
      lines.set(key, { product, options, quantity: item.quantity });
    }
  }

  if (problem) {
    return { ok: false, status: 409, message: problem };
  }

  const orderItems: OrderItem[] = [];
  let subtotalCents = 0;
  for (const { product, options, quantity } of lines.values()) {
    const unitPriceCents = toCents(product.price);
    const lineTotalCents = unitPriceCents * quantity;
    subtotalCents += lineTotalCents;
    orderItems.push({
      productId: product.id,
      name: product.name,
      slug: product.slug,
      sku: product.sku,
      image: product.images[0]?.src ?? null,
      options,
      quantity,
      unitPriceCents,
      lineTotalCents,
    });
  }

  if (orderItems.length === 0) {
    return { ok: false, status: 400, message: "Your bag is empty." };
  }

  const shippingCents = shippingCentsFor(subtotalCents);
  const totalCents = subtotalCents + shippingCents;
  const now = new Date().toISOString();

  for (let attempt = 0; attempt < 6; attempt += 1) {
    const orderNumber = generateOrderNumber();
    const existing = await dbGetOrderByNumber(orderNumber);
    if (existing) continue;
    try {
      const order = await dbInsertOrder({
        orderNumber,
        status: "pending",
        paymentMethod,
        paymentStatus: "unpaid",
        customer,
        notes,
        subtotalCents,
        shippingCents,
        totalCents,
        items: orderItems,
        createdAt: now,
        updatedAt: now,
      });
      return { ok: true, order };
    } catch (error) {
      const message = error instanceof Error ? error.message : "";
      if (/UNIQUE/i.test(message)) continue;
      throw error;
    }
  }
  throw new Error("Could not allocate a unique order number.");
}

/** Looks up an order for the Track Order page (order number + email must match). */
export async function findOrderForTracking(orderNumberRaw: string, emailRaw: string): Promise<OrderRecord | null> {
  const orderNumber = cleanText(orderNumberRaw).toUpperCase();
  const email = cleanText(emailRaw).toLowerCase();
  if (!orderNumber || !email) return null;
  const order = await dbGetOrderByNumber(orderNumber);
  if (!order) return null;
  if (order.customer.email.toLowerCase() !== email) return null;
  return order;
}

export async function getOrderByNumber(orderNumberRaw: string): Promise<OrderRecord | null> {
  const orderNumber = cleanText(orderNumberRaw).toUpperCase();
  if (!orderNumber) return null;
  return dbGetOrderByNumber(orderNumber);
}

export async function listOrders(): Promise<OrderRecord[]> {
  return dbListOrders();
}

export type UpdateOrderResult =
  | { ok: true; order: OrderRecord }
  | { ok: false; status: number; message: string };

export async function updateOrderStatus(orderNumberRaw: string, raw: unknown): Promise<UpdateOrderResult> {
  const orderNumber = cleanText(orderNumberRaw).toUpperCase();
  const source = raw && typeof raw === "object" && !Array.isArray(raw) ? (raw as Record<string, unknown>) : {};
  const status = source.status;
  const paymentStatus = source.paymentStatus;
  if (!isOrderStatus(status)) {
    return { ok: false, status: 400, message: "Choose a valid order status." };
  }
  if (!isPaymentStatus(paymentStatus)) {
    return { ok: false, status: 400, message: "Choose a valid payment status." };
  }
  const existing = await dbGetOrderByNumber(orderNumber);
  if (!existing) {
    return { ok: false, status: 404, message: "That order no longer exists." };
  }
  const updated = await dbUpdateOrderStatus(orderNumber, status as OrderStatus, paymentStatus as PaymentStatus);
  if (!updated) {
    return { ok: false, status: 404, message: "That order no longer exists." };
  }
  return { ok: true, order: updated };
}

export function orderItemOptionsLabel(item: Pick<OrderItem, "options">): string {
  return formatOptionsLabel(item.options);
}
