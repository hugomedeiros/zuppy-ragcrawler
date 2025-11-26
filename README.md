# Zuppy - RAG Crawler & Scrape App

<div align="center">

**AI-Powered Web Scraping and RAG System**

[![Next.js](https://img.shields.io/badge/Next.js-14+-black)](https://nextjs.org/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5+-blue)](https://www.typescriptlang.org/)
[![License](https://img.shields.io/badge/license-MIT-green)](LICENSE)

</div>

## 🌟 Features

- **🔍 Smart Web Scraping**: Automatically crawl websites using Firecrawl
- **🤖 AI Content Processing**: Extract and structure content with Gemini AI
- **📊 Vector Database**: Store embeddings in Neon PostgreSQL with pgvector
- **💬 RAG Chat Interface**: Query your knowledge base with natural language
- **📅 Automated Scheduling**: Schedule automated re-crawls
- **🔐 Authentication**: Multi-user support with NextAuth.js
- **🎨 Modern UI**: Beautiful interface built with ShadCN UI and Tailwind CSS

## 🛠️ Tech Stack

- **Frontend**: Next.js 14, React, TypeScript, Tailwind CSS, ShadCN UI
- **Backend**: Next.js API Routes, Drizzle ORM
- **Database**: Neon PostgreSQL with pgvector extension
- **AI/ML**: Google Gemini (text generation & embeddings), AI SDK
- **Scraping**: Firecrawl
- **Auth**: NextAuth.js

## 📋 Prerequisites

Before you begin, ensure you have:

- Node.js 18+ installed
- A [Neon](https://neon.tech) database (free tier available)
- [Firecrawl API key](https://firecrawl.dev)
- [Google Gemini API key](https://ai.google.dev)

## 🚀 Quick Start

### 1. Clone and Install

\`\`\`bash
cd zuppy-ragcrawler
npm install
\`\`\`

### 2. Set Up Environment Variables

Copy `.env.example` to `.env`:

\`\`\`bash
cp .env.example .env
\`\`\`

Fill in your environment variables:

\`\`\`env

# Database - Get from Neon.tech

DATABASE_URL="postgresql://user:password@host/database?sslmode=require"

# Firecrawl - Get from firecrawl.dev

FIRECRAWL_API_KEY="your_firecrawl_api_key"

# Gemini - Get from ai.google.dev

GOOGLE_GENERATIVE_AI_API_KEY="your_gemini_api_key"

# NextAuth

NEXTAUTH_URL="<http://localhost:3000>"
NEXTAUTH_SECRET="generate_with_openssl_rand_base64_32"
\`\`\`

**Generate NEXTAUTH_SECRET:**
\`\`\`bash
openssl rand -base64 32
\`\`\`

### 3. Set Up Database

1. **Create a Neon database** at [neon.tech](https://neon.tech)

2. **Enable pgvector extension** (run in Neon SQL Editor):
\`\`\`sql
CREATE EXTENSION IF NOT EXISTS vector;
\`\`\`

3. **Push database schema**:
\`\`\`bash
npm run db:push
\`\`\`

4. **Create vector index** (run in Neon SQL Editor after tables are created):
\`\`\`sql
CREATE INDEX CONCURRENTLY IF NOT EXISTS embeddings_embedding_idx
ON embeddings USING ivfflat (embedding vector_cosine_ops) WITH (lists = 100);
\`\`\`

### 4. Run Development Server

\`\`\`bash
npm run dev
\`\`\`

Open [http://localhost:3000](http://localhost:3000) in your browser.

## 📖 Usage Guide

### Getting Started

1. **Create an Account**: Navigate to `/auth/register`
2. **Add a Website**: Go to Websites page and click Add Website
3. **Scrape Content**: Click menu on website card → Scrape Now
4. **Query Knowledge Base**: Navigate to Query page and ask questions

### Configuration Options

- **Max Pages**: Limit pages to crawl (1-1000)
- **Exclude Patterns**: URL patterns to skip (e.g., `/blog/*`)
- **Custom AI Prompt**: Instructions for content extraction
- **Crawl Schedule**: Cron expression (e.g., `0 0 * * *` for daily)

## 🔧 Development Scripts

\`\`\`bash
npm run dev          # Start development server
npm run build        # Build for production
npm run start        # Start production server
npm run db:push      # Push schema to database
npm run db:studio    # Open Drizzle Studio (database GUI)
\`\`\`

## 🌐 API Reference

See full API documentation at `/api` routes:

- `/api/websites` - Manage websites
- `/api/content` - View scraped content
- `/api/query` - RAG queries (streaming)
- `/api/auth/*` - Authentication

## 🐛 Troubleshooting

**Database Issues**: Verify DATABASE_URL and pgvector extension  
**Scraping Errors**: Check FIRECRAWL_API_KEY and usage limits  
**AI Errors**: Verify GOOGLE_GENERATIVE_AI_API_KEY and quotas

## 📝 License

MIT License

---

**Built with ❤️ using Next.js, Gemini AI, Firecrawl, and Neon**
