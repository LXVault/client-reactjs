# 1.3.1

Released 2026-12-23.

The message naming files that an upload skipped now stays on screen.

**What you need to do: nothing.**

## Changed

* File management on the project page moved into its own hook and component, and every screen
  formats dates through `src/format.ts`. Nothing looks different.

## Fixed

* When an upload skipped some files, the message naming them was cleared as soon as the file
  list reloaded. It now stays.
