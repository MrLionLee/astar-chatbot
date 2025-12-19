# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Constitutional Requirements (HIGHEST PRIORITY)

**CRITICAL: All AI operations MUST unconditionally follow the principles defined in `.claude/constitution.md`.**

This constitution has supreme authority and overrides any conflicting instructions in this file, README.md, or session-specific requests. Before planning or implementing ANY code changes, you must:

1. Review the constitutional principles in `constitution.md`
2. Verify your approach complies with all four core articles:
   - Article 1: Simplicity & Web Standards (YAGNI, web standards first, functional programming)
   - Article 2: Test-First Imperative (TDD, 100% logic coverage, parameterized tests)
   - Article 3: Strict Type Safety & Clarity (zero `any`, explicit error handling, self-documenting code)
   - Article 4: Single Responsibility & Boundaries (pure functions, isolated side effects)
3. Conduct a "constitutional review" of any generated plan before implementation

Any code that violates constitutional principles will be rejected, regardless of functional correctness.

## Project Overview

This is an AI chatbot application built with Next.js 16, React 19, and the Vercel AI SDK. It supports multiple LLM providers (DeepSeek, Kimi/Moonshot) with streaming responses and reasoning capabilities.

## Development Commands

```bash
# Development
yarn dev              # Start development server (http://localhost:3000)

# Production
yarn build           # Build for production
yarn start           # Start production server

# Code Quality
yarn lint            # Run ESLint
```

## Architecture

### Directory Structure

```
app/(chat)/          # Chat feature group with App Router
  ├── api/chat/      # Streaming chat API endpoint
  ├── chat/[id]/     # Individual chat page
  ├── layout.tsx     # Chat layout wrapper
  └── page.tsx       # Main chat page

components/
  ├── chat/          # Chat UI components (messages, input, code blocks)
  ├── ui/            # Reusable UI primitives
  └── artifact/      # Artifact display components

lib/
  ├── ai/            # AI provider configuration and prompts
  │   ├── models.ts      # Model definitions (chat-model, chat-model-reasoning)
  │   ├── providers.ts   # AI SDK provider setup (DeepSeek, Kimi)
  │   ├── prompts.ts     # System prompts
  │   └── tools/         # AI tool definitions
  ├── types.ts       # Shared TypeScript types
  ├── constants.ts   # App-wide constants
  └── utils.ts       # Utility functions
```

### Key Technical Patterns

**AI Integration Architecture**
- Uses Vercel AI SDK (`ai` package v5.0) with streaming support
- Custom provider setup in `lib/ai/providers.ts` maps model IDs to actual provider instances
- API route at `app/(chat)/api/chat/route.ts` uses `streamText` + `createUIMessageStream` pattern
- Chat component uses `useChat` hook with custom transport for request preparation
- Supports reasoning models with `sendReasoning: true` flag

**State & Data Flow**
- Client-side chat state managed by AI SDK's `useChat` hook
- Messages flow: user input → `sendMessage()` → `/api/chat` → streaming response → UI update
- Model selection stored in cookies (`chat-model`)
- Each chat session has unique UUID generated via `generateUUID()`

**Component Architecture**
- Functional components with TypeScript interfaces for all props
- Presentation components in `components/` are pure and receive data via props
- Business logic extracted to custom hooks (follow existing `useChat` pattern)
- CSS via Tailwind utilities (Tailwind v4) + Ant Design components (v6.1)

### Environment Configuration

Required environment variables:
```bash
DEEPSEEK_API_KEY=        # DeepSeek API key
OPENAI_KIMI_API_KEY=     # Moonshot/Kimi API key
```

Note: The codebase uses custom API base URLs. Check `lib/ai/providers.ts` before deploying.

### Type Safety Requirements

From `constitution.md`:
- **Zero `any` tolerance**: All types must be explicitly defined
- Use `unknown` + runtime validation (Zod) for external data
- Explicit error handling with Result types or discriminated unions
- TypeScript strict mode enabled

### Testing Philosophy

From `constitution.md`:
- TDD approach required: write failing tests before implementation
- Unit tests must achieve 100% coverage for logic layers
- Use parameterized tests (`test.each`) for complex logic
- Integration tests should use MSW or response snapshots

### Code Style Conventions

- **Imports**: Use `@/` alias for absolute imports from project root
- **Naming**: Self-documenting names; avoid magic numbers/strings (use constants)
- **Functions**: Prefer pure functions; isolate side effects to service layers
- **Comments**: Only explain "why", not "what"; JSDoc for public APIs
- **Git commits**: Follow Conventional Commits (`feat:`, `fix:`, `refactor:`, etc.)

### Git Configuration

- Remote: `git@git.tec-do.com:adtech-hz/ai-forge.git`
- Main branch: `master`

## Important Development Notes

1. **Web Standards First**: Prefer native APIs over libraries (e.g., `fetch` over `axios`, native `Date` over `moment`)
2. **YAGNI Principle**: Only implement features explicitly required; avoid over-engineering
3. **No Accessibility (A11y) Required**: Focus on modern desktop browser experience
4. **Performance**: Use `useMemo`/`useCallback` to prevent unnecessary rerenders; lazy load heavy components with `next/dynamic`
5. **Constitution Supremacy**: `constitution.md` has highest priority and overrides other documentation

## AI SDK Patterns to Follow

When working with AI features:
- Streaming: Use `streamText` + `createUIMessageStream` for server, `useChat` for client
- Model messages: Convert UI messages with `convertToModelMessages()`
- Custom transport: Extend `DefaultChatTransport` to customize request body structure
- Tools: Define in `lib/ai/tools/` and register in `streamText` config
- Telemetry: Enable in production via `experimental_telemetry` flag
