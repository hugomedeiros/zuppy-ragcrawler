-- Enable pgvector extension
CREATE EXTENSION IF NOT EXISTS vector;

-- Note: Run 'npm run db:push' to create tables from Drizzle schema
-- After tables are created, run this to create the vector index:

-- CREATE INDEX CONCURRENTLY IF NOT EXISTS embeddings_embedding_idx 
-- ON embeddings USING ivfflat (embedding vector_cosine_ops) WITH (lists = 100);

-- For better performance on large datasets, you can also create:
-- CREATE INDEX CONCURRENTLY IF NOT EXISTS pages_website_id_idx ON pages(website_id);
-- CREATE INDEX CONCURRENTLY IF NOT EXISTS embeddings_page_id_idx ON embeddings(page_id);
