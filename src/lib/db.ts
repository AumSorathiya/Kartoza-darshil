import { createClient, type Client, type Row } from "@libsql/client";
import { randomBytes } from "node:crypto";
import { existsSync, mkdirSync } from "node:fs";
import path from "node:path";
import { seedProducts } from "@/data/products";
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
 * Server-only data layer.
 *
 * Uses libSQL: a local SQLite file in `data/kartoza.db` for development and a
 * hosted Turso database in production (set TURSO_DATABASE_URL and
 * TURSO_AUTH_TOKEN). All functions here are called from server components or
 * route handlers — never import this file from a client component.
 */

export interface AdminRow {
  email: string;
  passwordHash: string;
  createdAt: string;
  updatedAt: string;
}

interface DatabaseState {
  client: Client;
  ready: Promise<void> | null;
}

const globalForDb = globalThis as unknown as { __kartozaDb?: DatabaseState };

function resolveDatabaseUrl(): { url: string; authToken?: string } {
  const remote = process.env.TURSO_DATABASE_URL?.trim();
  if (remote) {
    return { url: remote, authToken: process.env.TURSO_AUTH_TOKEN?.trim() || undefined };
  }
  if (process.env.NODE_ENV === "production" && process.env.VERCEL) {
    // On Vercel the local filesystem is ephemeral; make the misconfiguration obvious.
    throw new Error(
      "TURSO_DATABASE_URL is not set. On serverless hosting, connect a Turso database and add TURSO_DATABASE_URL and TURSO_AUTH_TOKEN.",
    );
  }
  const dir = path.join(process.cwd(), "data");
  if (!existsSync(dir)) mkdirSync(dir, { recursive: true });
  const file = path.join(dir, "kartoza.db").replace(/\\/g, "/");
  return { url: `file:${file}` };
}

function getState(): DatabaseState {
  if (!globalForDb.__kartozaDb) {
    const { url, authToken } = resolveDatabaseUrl();
    globalForDb.__kartozaDb = { client: createClient({ url, authToken }), ready: null };
  }
  return globalForDb.__kartozaDb;
}

async function createSchema(client: Client): Promise<void> {
  await client.batch(
    [
      `CREATE TABLE IF NOT EXISTS products (
        id TEXT PRIMARY KEY,
        slug TEXT NOT NULL UNIQUE,
        position INTEGER NOT NULL DEFAULT 0,
        data TEXT NOT NULL,
        created_at TEXT NOT NULL,
        updated_at TEXT NOT NULL
      )`,
      `CREATE TABLE IF NOT EXISTS settings (
        key TEXT PRIMARY KEY,
        value TEXT NOT NULL
      )`,
      `CREATE TABLE IF NOT EXISTS admins (
        id INTEGER PRIMARY KEY CHECK (id = 1),
        email TEXT NOT NULL UNIQUE,
        password_hash TEXT NOT NULL,
        created_at TEXT NOT NULL,
        updated_at TEXT NOT NULL
      )`,
      `CREATE TABLE IF NOT EXISTS orders (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        order_number TEXT NOT NULL UNIQUE,
        status TEXT NOT NULL DEFAULT 'pending',
        payment_method TEXT NOT NULL DEFAULT 'cod',
        payment_status TEXT NOT NULL DEFAULT 'unpaid',
        customer TEXT NOT NULL,
        notes TEXT NOT NULL DEFAULT '',
        subtotal_cents INTEGER NOT NULL,
        shipping_cents INTEGER NOT NULL,
        total_cents INTEGER NOT NULL,
        items TEXT NOT NULL,
        created_at TEXT NOT NULL,
        updated_at TEXT NOT NULL
      )`,
    ],
    "write",
  );
}

async function seedIfNeeded(client: Client): Promise<void> {
  const sentinel = await client.execute({
    sql: "SELECT value FROM settings WHERE key = ?",
    args: ["seeded_at"],
  });
  if (sentinel.rows.length > 0) return;

  const now = new Date().toISOString();
  const statements = seedProducts.map((product, index) => {
    const full: Product = { ...product, published: true, retailer: null };
    return {
      sql: `INSERT OR IGNORE INTO products (id, slug, position, data, created_at, updated_at) VALUES (?, ?, ?, ?, ?, ?)`,
      args: [full.id, full.slug, index, JSON.stringify(full), now, now],
    };
  });
  statements.push({
    sql: "INSERT OR IGNORE INTO settings (key, value) VALUES (?, ?)",
    args: ["seeded_at", now],
  } as (typeof statements)[number]);
  await client.batch(statements, "write");
}

async function ready(): Promise<Client> {
  const state = getState();
  if (!state.ready) {
    state.ready = (async () => {
      await createSchema(state.client);
      await seedIfNeeded(state.client);
    })().catch((error) => {
      state.ready = null;
      throw error;
    });
  }
  await state.ready;
  return state.client;
}

function rowString(row: Row, key: string): string {
  return String((row as unknown as Record<string, unknown>)[key] ?? "");
}

/* --------------------------------- Settings -------------------------------- */

export async function getSetting(key: string): Promise<string | null> {
  const client = await ready();
  const result = await client.execute({ sql: "SELECT value FROM settings WHERE key = ?", args: [key] });
  return result.rows.length > 0 ? rowString(result.rows[0], "value") : null;
}

export async function setSetting(key: string, value: string): Promise<void> {
  const client = await ready();
  await client.execute({
    sql: "INSERT INTO settings (key, value) VALUES (?, ?) ON CONFLICT(key) DO UPDATE SET value = excluded.value",
    args: [key, value],
  });
}

/** Stable server-side secret for signing admin session cookies. */
export async function getSessionSecret(): Promise<string> {
  const existing = await getSetting("session_secret");
  if (existing && existing.length >= 32) return existing;
  const generated = randomBytes(48).toString("hex");
  const client = await ready();
  await client.execute({
    sql: "INSERT OR IGNORE INTO settings (key, value) VALUES (?, ?)",
    args: ["session_secret", generated],
  });
  const stored = await getSetting("session_secret");
  if (!stored) throw new Error("Could not initialise the admin session secret.");
  return stored;
}

/* ---------------------------------- Admins --------------------------------- */

export async function getAdminRow(): Promise<AdminRow | null> {
  const client = await ready();
  const result = await client.execute("SELECT email, password_hash, created_at, updated_at FROM admins WHERE id = 1");
  if (result.rows.length === 0) return null;
  const row = result.rows[0];
  return {
    email: rowString(row, "email"),
    passwordHash: rowString(row, "password_hash"),
    createdAt: rowString(row, "created_at"),
    updatedAt: rowString(row, "updated_at"),
  };
}

/** Creates the single admin account. Returns false if one already exists. */
export async function createAdminRow(email: string, passwordHash: string): Promise<boolean> {
  const client = await ready();
  const now = new Date().toISOString();
  const result = await client.execute({
    sql: "INSERT OR IGNORE INTO admins (id, email, password_hash, created_at, updated_at) VALUES (1, ?, ?, ?, ?)",
    args: [email.toLowerCase(), passwordHash, now, now],
  });
  return result.rowsAffected > 0;
}

export async function updateAdminPassword(passwordHash: string): Promise<void> {
  const client = await ready();
  await client.execute({
    sql: "UPDATE admins SET password_hash = ?, updated_at = ? WHERE id = 1",
    args: [passwordHash, new Date().toISOString()],
  });
}

/* --------------------------------- Products -------------------------------- */

function parseProduct(raw: string): Product | null {
  try {
    const value = JSON.parse(raw) as Partial<Product>;
    if (!value || typeof value.id !== "string" || typeof value.slug !== "string" || typeof value.name !== "string") {
      return null;
    }
    return value as Product;
  } catch {
    return null;
  }
}

export async function dbListProducts(options: { includeDrafts?: boolean } = {}): Promise<Product[]> {
  const client = await ready();
  const result = await client.execute("SELECT data FROM products ORDER BY position ASC, created_at ASC");
  const products: Product[] = [];
  for (const row of result.rows) {
    const product = parseProduct(rowString(row, "data"));
    if (!product) continue;
    if (!options.includeDrafts && product.published !== true) continue;
    products.push(product);
  }
  return products;
}

export async function dbGetProductById(id: string): Promise<Product | null> {
  const client = await ready();
  const result = await client.execute({ sql: "SELECT data FROM products WHERE id = ?", args: [id] });
  return result.rows.length > 0 ? parseProduct(rowString(result.rows[0], "data")) : null;
}

export async function dbGetProductBySlug(slug: string): Promise<Product | null> {
  const client = await ready();
  const result = await client.execute({ sql: "SELECT data FROM products WHERE slug = ?", args: [slug] });
  return result.rows.length > 0 ? parseProduct(rowString(result.rows[0], "data")) : null;
}

export async function dbSlugExists(slug: string, exceptId?: string): Promise<boolean> {
  const client = await ready();
  const result = await client.execute({
    sql: "SELECT id FROM products WHERE slug = ? AND id != ?",
    args: [slug, exceptId ?? ""],
  });
  return result.rows.length > 0;
}

export async function dbInsertProduct(product: Product): Promise<void> {
  const client = await ready();
  const now = new Date().toISOString();
  const max = await client.execute("SELECT COALESCE(MAX(position), -1) AS max_position FROM products");
  const nextPosition = Number((max.rows[0] as unknown as Record<string, unknown>)?.max_position ?? -1) + 1;
  await client.execute({
    sql: "INSERT INTO products (id, slug, position, data, created_at, updated_at) VALUES (?, ?, ?, ?, ?, ?)",
    args: [product.id, product.slug, nextPosition, JSON.stringify(product), now, now],
  });
}

export async function dbUpdateProduct(previousSlug: string, product: Product): Promise<void> {
  const client = await ready();
  await client.execute({
    sql: "UPDATE products SET slug = ?, data = ?, updated_at = ? WHERE id = ?",
    args: [product.slug, JSON.stringify(product), new Date().toISOString(), product.id],
  });
  void previousSlug;
}

export async function dbDeleteProduct(id: string): Promise<boolean> {
  const client = await ready();
  const result = await client.execute({ sql: "DELETE FROM products WHERE id = ?", args: [id] });
  return result.rowsAffected > 0;
}

/** Highest numeric suffix used for a department, e.g. KZ-PET-007 -> 7. */
export async function dbIdsWithPrefix(prefix: string): Promise<string[]> {
  const client = await ready();
  const result = await client.execute({ sql: "SELECT id FROM products WHERE id LIKE ?", args: [`${prefix}%`] });
  return result.rows.map((row) => rowString(row, "id"));
}

/* ---------------------------------- Orders --------------------------------- */

function parseJson<T>(raw: string, fallback: T): T {
  try {
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

const EMPTY_CUSTOMER: OrderCustomer = {
  firstName: "",
  lastName: "",
  email: "",
  phone: "",
  address1: "",
  address2: "",
  city: "",
  state: "",
  postalCode: "",
  country: "US",
};

function parseOrderRow(row: Row): OrderRecord {
  const customer = { ...EMPTY_CUSTOMER, ...parseJson<Partial<OrderCustomer>>(rowString(row, "customer"), {}) };
  return {
    id: Number(rowString(row, "id") || 0),
    orderNumber: rowString(row, "order_number"),
    status: rowString(row, "status") as OrderStatus,
    paymentMethod: rowString(row, "payment_method") as PaymentMethod,
    paymentStatus: rowString(row, "payment_status") as PaymentStatus,
    customer,
    notes: rowString(row, "notes"),
    subtotalCents: Number(rowString(row, "subtotal_cents") || 0),
    shippingCents: Number(rowString(row, "shipping_cents") || 0),
    totalCents: Number(rowString(row, "total_cents") || 0),
    items: parseJson<OrderItem[]>(rowString(row, "items"), []),
    createdAt: rowString(row, "created_at"),
    updatedAt: rowString(row, "updated_at"),
  };
}

const ORDER_COLUMNS = `id, order_number, status, payment_method, payment_status, customer, notes,
  subtotal_cents, shipping_cents, total_cents, items, created_at, updated_at`;

/** Inserts a new order. Throws if the order number already exists. */
export async function dbInsertOrder(order: Omit<OrderRecord, "id">): Promise<OrderRecord> {
  const client = await ready();
  const result = await client.execute({
    sql: `INSERT INTO orders (order_number, status, payment_method, payment_status, customer, notes,
            subtotal_cents, shipping_cents, total_cents, items, created_at, updated_at)
          VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    args: [
      order.orderNumber,
      order.status,
      order.paymentMethod,
      order.paymentStatus,
      JSON.stringify(order.customer),
      order.notes,
      order.subtotalCents,
      order.shippingCents,
      order.totalCents,
      JSON.stringify(order.items),
      order.createdAt,
      order.updatedAt,
    ],
  });
  return { ...order, id: Number(result.lastInsertRowid ?? 0) };
}

export async function dbGetOrderByNumber(orderNumber: string): Promise<OrderRecord | null> {
  const client = await ready();
  const result = await client.execute({
    sql: `SELECT ${ORDER_COLUMNS} FROM orders WHERE order_number = ?`,
    args: [orderNumber],
  });
  return result.rows.length > 0 ? parseOrderRow(result.rows[0]) : null;
}

export async function dbListOrders(): Promise<OrderRecord[]> {
  const client = await ready();
  const result = await client.execute(
    `SELECT ${ORDER_COLUMNS} FROM orders ORDER BY created_at DESC, id DESC`,
  );
  return result.rows.map(parseOrderRow);
}

export async function dbUpdateOrderStatus(
  orderNumber: string,
  status: OrderStatus,
  paymentStatus: PaymentStatus,
): Promise<OrderRecord | null> {
  const client = await ready();
  await client.execute({
    sql: "UPDATE orders SET status = ?, payment_status = ?, updated_at = ? WHERE order_number = ?",
    args: [status, paymentStatus, new Date().toISOString(), orderNumber],
  });
  return dbGetOrderByNumber(orderNumber);
}
