# 12: Narration

**What to build:** Let a learner listen with a preferred voice and speed, follow the current sentence and continue on another device.

**Blocked by:** 09 Resume learning, 11 Private materials

**Status:** resolved

**Welle Courses stories:** 4, 32, 36, 63, 72

## Acceptance criteria

- [x] Read the correct voice-specific timing data for each protected recording. Keep highlighting aligned when seeking, pausing, adjusting speed or changing voices.
- [x] Remember playback preferences and position by learner and lesson. Leave reading available when narration is missing.
- [x] Test desktop and mobile playback, seeking and fresh-session resume with real audio fixtures. Keep offline audio and timing checks passing. Update both timings and audio together for changed narration.
- [x] If this ticket introduces a NestJS backend module, follow the Customers, Projects and Quotes examples. Match their folder layout and provider wiring, use thin controllers with validated DTOs, keep business rules in services and Drizzle queries in the owning repositories, and expose narrow operations through interfaces and injection tokens where needed. Verify the module with the architecture checks.

## Answer

Revision 5 includes two private sample excerpts from the original Hungarian Engineering lessons 1 and 8. Each MP3 uses its own rebased fb/mb sentence boundaries. Switching preserves progress within the active sentence. Migration 0029 stores per-lesson preferences without resetting reading or completion. [Desktop and mobile playback](../../../apps/web/e2e/narration.responsive.spec.ts) passed, including seeking, fresh-session resume and silent fallback. The focused API suites passed 20 tests, including private byte ranges and invalid positions. All 14 offline checks, types, architecture, lint and message checks passed.
