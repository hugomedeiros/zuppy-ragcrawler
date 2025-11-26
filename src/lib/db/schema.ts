import { pgTable, text, uuid, timestamp, jsonb, vector, index } from 'drizzle-orm/pg-core';
import { relations } from 'drizzle-orm';

// Users table for authentication
export const users = pgTable('users', {
    id: uuid('id').defaultRandom().primaryKey(),
    name: text('name'),
    email: text('email').notNull().unique(),
    emailVerified: timestamp('email_verified'),
    image: text('image'),
    password: text('password'), // hashed password
    createdAt: timestamp('created_at').defaultNow().notNull(),
    updatedAt: timestamp('updated_at').defaultNow().notNull(),
});

// Websites table - stores configurations for websites to crawl
export const websites = pgTable('websites', {
    id: uuid('id').defaultRandom().primaryKey(),
    userId: uuid('user_id')
        .references(() => users.id, { onDelete: 'cascade' })
        .notNull(),
    name: text('name').notNull(),
    url: text('url').notNull(),
    description: text('description'),
    extractionConfig: jsonb('extraction_config').$type<{
        maxPages?: number;
        excludePatterns?: string[];
        includePaths?: string[];
        customPrompt?: string; // Custom AI prompt for extraction
    }>(),
    status: text('status', {
        enum: ['pending', 'active', 'crawling', 'paused', 'error'],
    })
        .notNull()
        .default('pending'),
    lastCrawled: timestamp('last_crawled'),
    crawlSchedule: text('crawl_schedule'), // cron expression, e.g., "0 0 * * *" for daily
    autoRecrawl: timestamp('auto_recrawl'), // Next scheduled crawl time
    errorMessage: text('error_message'),
    pageCount: timestamp('page_count').defaultNow(),
    createdAt: timestamp('created_at').defaultNow().notNull(),
    updatedAt: timestamp('updated_at').defaultNow().notNull(),
});

// Crawled pages table - stores individual scraped pages
export const pages = pgTable(
    'pages',
    {
        id: uuid('id').defaultRandom().primaryKey(),
        websiteId: uuid('website_id')
            .references(() => websites.id, { onDelete: 'cascade' })
            .notNull(),
        url: text('url').notNull(),
        title: text('title'),
        rawContent: text('raw_content'), // Original markdown/HTML from Firecrawl
        processedContent: text('processed_content'), // AI-processed & cleaned content
        metadata: jsonb('metadata').$type<{
            headers?: Record<string, string>;
            contentType?: string;
            wordCount?: number;
            language?: string;
            author?: string;
            publishedDate?: string;
            tags?: string[];
        }>(),
        status: text('status', {
            enum: ['pending', 'processed', 'indexed', 'error'],
        })
            .notNull()
            .default('pending'),
        errorMessage: text('error_message'),
        crawledAt: timestamp('crawled_at').defaultNow().notNull(),
        createdAt: timestamp('created_at').defaultNow().notNull(),
    },
    (table) => ({
        websiteIdIdx: index('pages_website_id_idx').on(table.websiteId),
        urlIdx: index('pages_url_idx').on(table.url),
    })
);

// Vector embeddings table - stores chunks and their embeddings
export const embeddings = pgTable(
    'embeddings',
    {
        id: uuid('id').defaultRandom().primaryKey(),
        pageId: uuid('page_id')
            .references(() => pages.id, { onDelete: 'cascade' })
            .notNull(),
        content: text('content').notNull(), // The text chunk that was embedded
        embedding: vector('embedding', { dimensions: 768 }), // Gemini text-embedding-004
        chunkIndex: text('chunk_index').notNull(), // Position of chunk in the document
        metadata: jsonb('metadata').$type<{
            startChar?: number;
            endChar?: number;
            tokens?: number;
            heading?: string; // If chunk is under a specific heading
        }>(),
        createdAt: timestamp('created_at').defaultNow().notNull(),
    },
    (table) => ({
        pageIdIdx: index('embeddings_page_id_idx').on(table.pageId),
        // Vector similarity index - will be created via migration SQL
        // CREATE INDEX embeddings_embedding_idx ON embeddings USING ivfflat (embedding vector_cosine_ops) WITH (lists = 100);
    })
);

// NextAuth required tables
export const accounts = pgTable('accounts', {
    id: uuid('id').defaultRandom().primaryKey(),
    userId: uuid('user_id')
        .references(() => users.id, { onDelete: 'cascade' })
        .notNull(),
    type: text('type').notNull(),
    provider: text('provider').notNull(),
    providerAccountId: text('provider_account_id').notNull(),
    refresh_token: text('refresh_token'),
    access_token: text('access_token'),
    expires_at: timestamp('expires_at'),
    token_type: text('token_type'),
    scope: text('scope'),
    id_token: text('id_token'),
    session_state: text('session_state'),
});

export const sessions = pgTable('sessions', {
    id: uuid('id').defaultRandom().primaryKey(),
    sessionToken: text('session_token').notNull().unique(),
    userId: uuid('user_id')
        .references(() => users.id, { onDelete: 'cascade' })
        .notNull(),
    expires: timestamp('expires').notNull(),
});

export const verificationTokens = pgTable('verification_tokens', {
    identifier: text('identifier').notNull(),
    token: text('token').notNull().unique(),
    expires: timestamp('expires').notNull(),
});

// Relations
export const usersRelations = relations(users, ({ many }) => ({
    websites: many(websites),
    accounts: many(accounts),
    sessions: many(sessions),
}));

export const websitesRelations = relations(websites, ({ one, many }) => ({
    user: one(users, {
        fields: [websites.userId],
        references: [users.id],
    }),
    pages: many(pages),
}));

export const pagesRelations = relations(pages, ({ one, many }) => ({
    website: one(websites, {
        fields: [pages.websiteId],
        references: [websites.id],
    }),
    embeddings: many(embeddings),
}));

export const embeddingsRelations = relations(embeddings, ({ one }) => ({
    page: one(pages, {
        fields: [embeddings.pageId],
        references: [pages.id],
    }),
}));

export const accountsRelations = relations(accounts, ({ one }) => ({
    user: one(users, {
        fields: [accounts.userId],
        references: [users.id],
    }),
}));

export const sessionsRelations = relations(sessions, ({ one }) => ({
    user: one(users, {
        fields: [sessions.userId],
        references: [users.id],
    }),
}));

// Type exports
export type User = typeof users.$inferSelect;
export type NewUser = typeof users.$inferInsert;

export type Website = typeof websites.$inferSelect;
export type NewWebsite = typeof websites.$inferInsert;

export type Page = typeof pages.$inferSelect;
export type NewPage = typeof pages.$inferInsert;

export type Embedding = typeof embeddings.$inferSelect;
export type NewEmbedding = typeof embeddings.$inferInsert;
