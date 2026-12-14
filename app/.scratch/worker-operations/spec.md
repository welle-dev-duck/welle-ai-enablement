# Worker isolation and queue operations

Status: ready-for-agent

## Problem Statement

The app starts a dispatcher and a shared worker inside each API process. Long-running AI jobs can occupy its slots and delay fast background work. The queue also needs a predictable cutover when work is routed to different queues, retention for terminal events, and health signals operators can use.

## Solution

Separate fast background work and long-running AI work through dedicated queue and worker capacity. Make worker startup configurable independently of HTTP. Keep PostgreSQL as the source of pending work and preserve the original event ID and queue when reconciling jobs lost by Redis.

## User Stories

1. As an API operator, I want to run the HTTP process independently of workers, so that I can set their capacity separately.
2. As a developer, I want the current combined local experience to remain available, so that working on the template stays straightforward.
3. As a user, I want short background jobs to progress during sustained AI work, so that slow jobs do not delay routine actions.
4. As an operator, I want reserved dispatch and worker capacity for fast jobs, so that a backlog in one queue does not exhaust both resources.
5. As an operator, I want existing jobs to keep their original queue during rollout, so that cutover preserves their deduplication behavior.
6. As an operator, I want a missing accepted job restored in its original queue, so that Redis loss does not strand durable events.
7. As an operator, I want terminal failures to remain recorded, so that Redis cleanup does not cause them to run again.
8. As a project owner, I want a started paid summary to require the existing explicit retry policy, so that a worker restart avoids a second provider call.
9. As an operator, I want terminal records to follow an explicit retention policy, so that the outbox does not grow indefinitely.
10. As an operator, I want retention to preserve pending and leased rows, so that cleanup cannot erase unfinished work.
11. As an operator, I want health and readiness signals for HTTP and workers, so that I can distinguish failed dependencies from a dead process.
12. As an operator, I want queue age, failure, recovery, and delivery timing metrics, so that I can diagnose a growing backlog.
13. As a developer, I want local OTP to keep printing to the console, so that I can sign in without external services.

## Implementation Decisions

- Keep the existing combined startup for local development and support separate HTTP, dispatcher, and worker responsibilities in deployment. Expose lifecycle configuration through the existing Nest composition.
- Define distinct routing and capacity for fast work and long-running AI work. Store or version the selected queue so it stays stable for the lifetime of an event. Reserve both dispatch and worker capacity.
- Give existing rows their original route. Roll out queue-aware consumers and dispatchers before routing new events, and drain the existing backlog in its original queue. Recover missing jobs with the original event ID in the original queue, whose job IDs are scoped locally. [BullMQ job IDs](https://docs.bullmq.io/guide/jobs/job-ids)
- Preserve durable failure and success markers, existing retry policies, and the paid summary's database claim. Define configurable retention for terminal rows that excludes pending and leased events.
- Add payload-free health and metrics for liveness, readiness, queue depth, oldest pending event, dispatch time, failure categories, and recovery. Document how to recognize and recover from a stalled worker, Redis loss, or a growing backlog.
- Keep development console OTP as the local sign-in flow.

## Testing Decisions

- Extend the existing Redis-loss and job failure integration tests with an upgrade fixture containing already accepted and terminal rows. Assert delivery outcomes, original IDs, and terminal state across the routing cutover.
- Through normal publish and process operations, saturate the AI queue with a deterministic long-running model and prove a fast job completes using its reserved capacity.
- Start separate HTTP and worker processes against disposable PostgreSQL and Redis. Observe liveness and readiness during dependency loss, restore Redis, and assert recovery and graceful shutdown behavior.
- Run the retention operation against pending, leased, processed, and failed fixtures. Assert which states survive and that metrics use only operational fields.
- Re-run local OTP sign-in and the existing queue and browser journeys using the console or test sink.

## Out of Scope

Production email provider integration, production credential setup, a new queue framework, paid-provider automatic retries, and production deployment.

## Further Notes

Queue recovery is already present in the working tree. This milestone adds isolation and operations around it. The job registration split may land first, but the queue topology can be tested independently.
