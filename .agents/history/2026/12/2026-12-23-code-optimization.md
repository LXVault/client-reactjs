---
name: Code Optimization
description: The responsibility audit of the frontend, the refactor that followed it, and what was left alone.
tags: [agents/history]
date: 2026-12-23
---

# Code Optimization

**Goal.** One responsibility per unit and one home for each fact.

**Objective.** `npm run build` passes, and the project page behaves the same in a browser.

**Detail.** The owner asked for the audit on 2026-12-23. No screen, route, style or request
changes. Part of a coordinated change with `server-expressjs` and `mcp`.

## Findings

| Finding | Evidence | Cost |
|---|---|---|
| `ProjectDetail.tsx` held two concerns in 428 lines | Project editing, and the file list with upload and delete | Two sets of state that change for different reasons |
| One date formatter had four copies | `ProjectDetail`, `Tokens`, `Profile`, `OpenRouterKeyCard`; `Dashboard` had a date-only variant | A format change could miss a screen |

## Plan

| # | Title | Scope | Branch | PR |
|---|---|---|---|---|
| 1 | Separate the project files and share the formatters | `src/format.ts`, `src/hooks/`, `src/components/ProjectFilesCard.tsx`, the screens that use them | `refactor/project-files` | |

A release is proposed to the owner, not planned here, because a version needs their approval.

## Not changing

* `Tokens.tsx`, `EmbeddingModelCard.tsx` and `Members.tsx` are long but hold one concern each.
* The production bundle is one chunk over Vite's 500 kB warning. Splitting it by route changes
  how screens load, so it is a proposal rather than part of a refactor.
