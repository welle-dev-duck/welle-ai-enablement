# Capacity and HTTP replicas

## Measure one server

Run `pnpm test:infra` and then `pnpm test:capacity` from the workspace. The runner uses a production Next.js build and its real API rewrite, a combined Nest HTTP and worker process, disposable PostgreSQL and Redis, and local signed storage. All listeners and workload requests stay on loopback. The run creates UUIDv7-owned fixtures and uses console OTP through the test sink.

The default profile is a smoke test. To size a server, run the disposable stack on the intended hardware and set `CAPACITY_PROFILE` to an absolute or workspace-relative JSON file. Use the exported `smokeProfile` to set host and dependency descriptions, fixture sizes, request mix, stage rates and durations, PDF concurrency, queue routing, and acceptance thresholds. Rate limiting stays enabled and 429 responses are counted. The workload runner shares the host with the application, so record the generator's resource usage. [Default profile](../apps/web/capacity/profile.ts)

Set `TEST_DATABASE_ADMIN_URL` and `CAPACITY_REDIS_URL` for dedicated dependencies with different placement. Bind the connections to loopback locally or use dedicated loopback forwards to test services on other hosts. PostgreSQL requires the `welle_test_control` database and `welle_test` user. The runner uses the selected endpoints for fixtures, telemetry, and cleanup. The Redis server, credentials, and database index can be set in its URL. Keep test instances separate from production data.

The JSON report under `apps/web/capacity-results/` includes the machine, fixture and startup timings, each stage's offered and achieved rate, drops, response codes, and per-operation p50, p95 and p99. It records backend event-loop delay and memory, PostgreSQL pool acquisition time and waiting clients, Redis round-trip time, and durable queue age, delivery delay, and errors. The runner checks queue state after overload and sustained traffic and reports whether a backlog formed. The steady traffic stages apply the profile's thresholds.

## Prepare HTTP replicas

Set `RATE_LIMIT_DRIVER=redis` on every HTTP replica. Set the same `RATE_LIMIT_NAMESPACE` and `REDIS_URL` on all of them and use a distinct namespace for each separate deployment. Single-instance development defaults to `memory`. Nest's per-user and route quota and Better Auth's per-client credential quota use separate keys. Both update atomically in Redis. Use a Redis configuration that preserves quota keys for their lifetime, has enough memory for active keys, and restricts access to the application.

Configure `AUTH_TRUSTED_PROXIES` with only the addresses or CIDR ranges of the trusted hops between the edge and API. Have the public ingress strip incoming forwarding headers and set its own. Restrict direct API access to trusted infrastructure and keep the public `AUTH_BASE_URL`, `WEB_URL`, and `BETTER_AUTH_SECRET` consistent across replicas. Use the same PostgreSQL database and shared S3-compatible bucket, or a genuinely shared local storage root and signing key. Keep queue roles and namespace consistent. [Queue operations guide](../apps/backend/docs/queue-operations.md)

When quota Redis is unavailable, rate-limited Nest routes and Better Auth credential mutations return HTTP 503. Requests cannot issue or verify a credential without updating its quota. Better Auth's session-read exemption stays in place. Liveness remains accessible and readiness reports unavailable when its Redis dependency is down. Counters resume after reconnecting and retaining the Redis dataset retains quota state.

`pnpm test:api replicas.e2e-spec.ts` starts two API processes behind a loopback proxy that replaces forwarded headers. It verifies concurrent shared quota consumption, signed-in session reads, RBAC, signed assets, and the Redis failure and reconnect paths. `pnpm test:api queue-processes.e2e-spec.ts` exercises queue recovery and worker drain with independent processes. Run the same proxy, auth and shared storage checks in an isolated deployment with your actual edge configuration before enabling production replicas.
