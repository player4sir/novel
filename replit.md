# AI Novel Writing Workspace

## Overview

An AI-powered Chinese novel writing platform that combines immersive editing with intelligent AI assistance. The application provides a professional writing environment inspired by Notion's editing experience, Linear's modern aesthetics, and ChatGPT's conversational interface. Writers can create novel projects, manage chapters, leverage AI for content generation (continuation, rewriting, dialogue, scene description), and have settings automatically extracted and tracked.

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend Architecture

**Technology Stack:**
- React 18 with TypeScript for type-safe component development
- Vite as the build tool and development server
- Wouter for lightweight client-side routing
- TanStack Query (React Query) for server state management and caching
- Shadcn/ui component library built on Radix UI primitives
- Tailwind CSS for utility-first styling with custom design system

**Design System:**
- Dark mode as primary theme with carefully crafted color hierarchy
- Custom color palette featuring purple primary (260° 60% 65%) for AI/creative emphasis
- Typography optimized for long-form reading with serif fonts for editor content
- Responsive breakpoints with mobile-first approach
- Elevation system using opacity-based overlays for depth

**Key Components:**
- `ProjectList`: Homepage displaying all novel projects with metadata
- `ProjectCreator`: Conversational AI-driven project initialization wizard
- `Workspace`: Main editing environment with multi-panel layout
- `ChapterEditor`: Content-editable div with AI integration toolbar
- `AiAssistant`: Sidebar chat interface for writer-AI collaboration
- `ChapterSidebar`: Navigation and chapter management panel
- `SettingsPanel`: Displays auto-extracted story elements (characters, worldview, plots)
- `ModelSwitcher`: UI for selecting between AI models (DeepSeek, GPT, Claude)

**State Management Patterns:**
- Server state cached via React Query with infinite stale time
- Local UI state managed with React hooks (useState, useEffect)
- Optimistic updates for smooth UX during save operations
- Query invalidation for real-time data synchronization

### Backend Architecture

**Technology Stack:**
- Node.js with Express.js for HTTP server
- TypeScript for type safety across the stack
- Drizzle ORM for type-safe database operations
- Neon serverless PostgreSQL with WebSocket support
- OpenAI SDK configured for DeepSeek API compatibility

**API Design:**
- RESTful endpoints following resource-based conventions
- Consistent error handling with status codes and JSON responses
- Request validation using Zod schemas derived from Drizzle tables
- Streaming responses for AI-generated content

**Core Services:**
- `AiService`: Handles AI model interactions with streaming support
  - Supports multiple generation modes: continue, rewrite, expand, dialogue, scene, action, chat
  - Configurable system prompts and context injection
  - Token limit management and response streaming
- `DatabaseStorage`: Abstraction layer over Drizzle ORM
  - CRUD operations for projects, chapters, conversations, settings
  - Cascade deletion for data integrity
  - Ordering and filtering capabilities

**API Routes:**
- `GET /api/projects` - List all projects
- `POST /api/projects` - Create new project
- `GET/PATCH/DELETE /api/projects/:id` - Project operations
- `GET /api/projects/:id/chapters` - List chapters
- `POST /api/chapters` - Create chapter
- `GET/PATCH/DELETE /api/chapters/:id` - Chapter operations
- AI generation endpoints (implementation implied)

### Database Schema

**Tables:**

1. **projects** - Novel project metadata
   - `id`: UUID primary key (auto-generated)
   - `title`: Project/novel title
   - `genre`: Category (玄幻/都市/科幻 etc.)
   - `description`: AI-generated summary
   - `createdAt`, `updatedAt`: Timestamps

2. **chapters** - Individual chapter content
   - `id`: UUID primary key
   - `projectId`: Foreign key with cascade delete
   - `title`: Chapter title
   - `content`: Full chapter text
   - `orderIndex`: Sorting order
   - `status`: draft/writing/completed
   - `wordCount`: Character count tracking
   - `createdAt`, `updatedAt`: Timestamps

3. **aiConversations** - AI interaction history
   - `id`: UUID primary key
   - `projectId`, `chapterId`: Foreign keys (chapter optional)
   - `messages`: JSONB array of role/content pairs
   - `modelUsed`: AI model identifier
   - `mode`: Generation mode type
   - `createdAt`: Timestamp

4. **extractedSettings** - Auto-extracted story elements
   - `id`: UUID primary key
   - `projectId`: Foreign key with cascade delete
   - `type`: character/worldview/plot/item
   - `name`: Element name
   - `description`: Detailed description
   - `metadata`: JSONB for additional attributes
   - `extractedFrom`: Source chapter reference
   - `createdAt`: Timestamp

**Relationships:**
- Projects → Chapters (one-to-many with cascade delete)
- Projects → AI Conversations (one-to-many with cascade delete)
- Projects → Extracted Settings (one-to-many with cascade delete)
- Chapters → AI Conversations (optional one-to-many)

**Schema Management:**
- Drizzle Kit for migrations
- Type generation from schema definitions using drizzle-zod
- UUID generation via PostgreSQL's `gen_random_uuid()`

### Authentication & Authorization

Currently not implemented - the application appears to be single-user or relies on Replit's built-in authentication mechanisms.

## External Dependencies

### Third-Party Services

1. **DeepSeek API** (Primary AI Provider)
   - OpenAI-compatible chat completion API
   - Base URL: `https://api.deepseek.com`
   - Models: `deepseek-chat`, `deepseek-reasoner`
   - Authentication: API key via environment variable `DEEPSEEK_API_KEY`
   - Features: Streaming responses, configurable context windows

2. **Neon Database** (PostgreSQL)
   - Serverless PostgreSQL with WebSocket support
   - Connection string via `DATABASE_URL` environment variable
   - Auto-scaling and branching capabilities
   - Connection pooling via `@neondatabase/serverless`

3. **Google Fonts**
   - Inter: UI text (400-700 weights)
   - Noto Sans SC: Chinese UI text
   - Noto Serif SC: Chinese editor content
   - JetBrains Mono: Monospace/code text

### UI Component Libraries

- **Radix UI**: Unstyled accessible component primitives (20+ components)
- **Shadcn/ui**: Pre-styled Radix components with Tailwind
- **Lucide React**: Icon library
- **cmdk**: Command palette component
- **Vaul**: Drawer component primitives

### Development Tools

- **Vite**: Build tool with HMR and plugin ecosystem
- **Replit Plugins**: Runtime error overlay, cartographer, dev banner
- **Drizzle Kit**: Database migration and schema management
- **ESBuild**: Server-side bundling for production

### Runtime Dependencies

- **date-fns**: Date formatting and manipulation
- **wouter**: Lightweight routing (5KB alternative to React Router)
- **class-variance-authority**: Component variant management
- **clsx + tailwind-merge**: Conditional className utilities
- **nanoid**: Unique ID generation