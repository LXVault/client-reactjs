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
| 1 | Separate the project files and share the formatters | `src/format.ts`, `src/hooks/`, `src/components/ProjectFilesCard.tsx`, the screens that use them | `refactor/project-files` | #25 |
| 2 | Release 1.3.1 | Version, changelog, closing entry | `release/1.3.1` | #26 |

The owner approved merging and version `1.3.1` on 2026-12-23.

## Not changing

* `Tokens.tsx`, `EmbeddingModelCard.tsx` and `Members.tsx` are long but hold one concern each.
* The production bundle is one chunk over Vite's 500 kB warning. Splitting it by route changes
  how screens load, so it is a proposal rather than part of a refactor.

## Landed

### Task 1: `refactor/project-files`

* `ProjectDetail.tsx` keeps the project itself. The file list, upload and delete are in
  `src/hooks/useProjectFiles.ts`, and their markup in `src/components/ProjectFilesCard.tsx`.
  The page calls the hook so that the files still load alongside the project.
* `src/format.ts` replaces the five date formatters. The `try`/`catch` in each is gone:
  formatting an invalid `Date` returns `Invalid Date` and never throws.
* The delete dialog's markup now sits before the members link instead of after it. It is a
  fixed overlay, so nothing moves on screen.

Verified on 2026-12-23: `npm run build` passes, and 16 snapshots in Chromium against a live
backend match before and after, as an owner and a viewer, through upload, delete, a failed
delete and an edit.

A separate commit fixes a defect found there: when an upload skipped some files, the message
naming them was cleared by the list reload that followed, so nobody saw it. It now stays.

### Task 2: `release/1.3.1`

Patch release: no interface changed. The changelog is `wiki/logs/1/3/1/CHANGELOG.md`.
