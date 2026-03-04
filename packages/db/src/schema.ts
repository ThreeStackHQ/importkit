import { pgTable, pgEnum, uuid, text, integer, jsonb, timestamp } from 'drizzle-orm/pg-core';

export const sessionStatusEnum = pgEnum('session_status', ['pending', 'processing', 'complete', 'failed']);
export const rowStatusEnum = pgEnum('row_status', ['valid', 'error']);
export const tierEnum = pgEnum('tier', ['free', 'pro', 'business']);

export const users = pgTable('users', {
  id: uuid('id').primaryKey().defaultRandom(),
  email: text('email').notNull().unique(),
  passwordHash: text('password_hash').notNull(),
  name: text('name').notNull(),
  createdAt: timestamp('created_at').defaultNow().notNull(),
});

export const workspaces = pgTable('workspaces', {
  id: uuid('id').primaryKey().defaultRandom(),
  userId: uuid('user_id').notNull().references(() => users.id, { onDelete: 'cascade' }),
  name: text('name').notNull(),
  createdAt: timestamp('created_at').defaultNow().notNull(),
});

export const importSessions = pgTable('import_sessions', {
  id: uuid('id').primaryKey().defaultRandom(),
  workspaceId: uuid('workspace_id').notNull().references(() => workspaces.id, { onDelete: 'cascade' }),
  schema: jsonb('schema').notNull(),
  status: sessionStatusEnum('status').notNull().default('pending'),
  fileName: text('file_name'),
  fileSize: integer('file_size'),
  rowsTotal: integer('rows_total').default(0),
  rowsValid: integer('rows_valid').default(0),
  rowsError: integer('rows_error').default(0),
  webhookUrl: text('webhook_url'),
  delimiter: text('delimiter').default(','),
  createdAt: timestamp('created_at').defaultNow().notNull(),
  completedAt: timestamp('completed_at'),
});

export const importRows = pgTable('import_rows', {
  id: uuid('id').primaryKey().defaultRandom(),
  sessionId: uuid('session_id').notNull().references(() => importSessions.id, { onDelete: 'cascade' }),
  rowIndex: integer('row_index').notNull(),
  data: jsonb('data').notNull(),
  errors: jsonb('errors').notNull().default('[]'),
  status: rowStatusEnum('status').notNull(),
  createdAt: timestamp('created_at').defaultNow().notNull(),
});

export const apiKeys = pgTable('api_keys', {
  id: uuid('id').primaryKey().defaultRandom(),
  workspaceId: uuid('workspace_id').notNull().references(() => workspaces.id, { onDelete: 'cascade' }),
  keyPrefix: text('key_prefix').notNull(),
  keyHash: text('key_hash').notNull(),
  name: text('name').notNull(),
  createdAt: timestamp('created_at').defaultNow().notNull(),
  revokedAt: timestamp('revoked_at'),
});

export const subscriptions = pgTable('subscriptions', {
  id: uuid('id').primaryKey().defaultRandom(),
  userId: uuid('user_id').notNull().references(() => users.id, { onDelete: 'cascade' }),
  tier: tierEnum('tier').notNull().default('free'),
  stripeSubscriptionId: text('stripe_subscription_id'),
  stripePriceId: text('stripe_price_id'),
  stripeCustomerId: text('stripe_customer_id'),
  status: text('status').notNull().default('active'),
  currentPeriodEnd: timestamp('current_period_end'),
});
