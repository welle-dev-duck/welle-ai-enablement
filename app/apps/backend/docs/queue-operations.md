# Queue operations

## Process roles

Run the same backend build with `pnpm --filter backend start:prod` for each process. Set `PROCESS_ROLE=combined` for local development. Use `http`, `dispatcher`, and `worker` to allocate capacity independently in deployment. HTTP persists the outbox event. The dispatcher claims and reconciles events. Workers run registered handlers. Both `work-fast` and the legacy `work` queue have two worker slots per process.

## Routing upgrade

1. Apply `0017_queue-lanes`. Existing events keep `work` as their queue.
2. Deploy the build to dispatchers and workers with `QUEUE_ROUTING=legacy`. Confirm they can process the existing queue before enabling split routing anywhere.
3. Set `QUEUE_ROUTING=split` on event publishers. New events use `work-fast`. Older events use their recorded `work` queue through delivery and recovery.
4. Keep consumers on the original queue while it contains outstanding events. Set the deployment shutdown grace period above the longest allowed handler run so workers can finish claimed work. [BullMQ job IDs](https://docs.bullmq.io/guide/jobs/job-ids) · [BullMQ graceful shutdown](https://docs.bullmq.io/guide/workers/graceful-shutdown)

## Health and retention

The API exposes `/api/health/live` and `/api/health/ready`. Readiness checks PostgreSQL and Redis. Liveness stays available if a dependency is down. Background processes expose `/health/live`, `/health/ready`, and `/metrics/queue` on a loopback listener. The default probe ports are 3002 for the worker and 3003 for the dispatcher. Set `QUEUE_PROBE_PORT` when running multiple processes of the same role on one host. Use a local collector or private sidecar for metrics.

The metrics include queue depth, oldest pending age, average creation-to-delivery time, handler failures, recovered events, and process-local dispatch deferrals and stalls. The dispatcher prunes batches of expired terminal events every minute. `QUEUE_RETENTION_HOURS` defaults to 168 hours. Pending events and events with active leases are preserved.

After Redis loss, restore the same namespace and bring up both dispatchers and workers. A pending PostgreSQL event with a missing Redis job returns to its recorded queue after its lease expires. Inspect oldest pending age and dispatch deferrals before changing worker counts. A durable failed event stays terminal. Local OTP uses the console email handler.

If the worker stalls, compare its readiness and per-process stall counter with the dispatcher’s oldest pending age. Restart an unhealthy worker with the same namespace and queue configuration. A pending PostgreSQL event can replace a terminal Redis job after its reconciliation lease expires. The dispatcher checks the durable terminal markers before replacing it.
