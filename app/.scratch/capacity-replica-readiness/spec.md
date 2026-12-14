# Capacity and replica readiness

Status: ready-for-agent

## Problem Statement

Monthly active user counts tell the maintainer how many customers might visit, while the actual server limit depends on peak traffic, concurrent streams, queue delay, and data size. The current session test proves proxy and session behavior under sequential traffic. Both limiter layers need shared counters before HTTP replicas enforce a common quota.

## Solution

Build a repeatable, isolated load test for the intended server shape, and report useful operating limits from a realistic workload. Treat replica readiness as a separate exercise that proves both rate-limit systems under the real proxy topology.

## User Stories

1. As a template owner, I want a reproducible single-server capacity result, so that I can decide what workload the starter can serve.
2. As an operator, I want the report to identify hardware and dependency placement, so that I can compare runs and deployments.
3. As an operator, I want traffic based on peak behavior, so that I can reason about the service demand behind a monthly active user count.
4. As an operator, I want test data that resembles real tenants and Quotes, so that small fixtures do not hide query costs.
5. As an estimator, I want CRUD latency measured while PDFs and AI streams run, so that the result represents a busy workspace.
6. As an operator, I want startup, steady-state, overload, and recovery results, so that I can distinguish temporary saturation from a persistent backlog.
7. As an operator, I want latency, errors, database waits, and queue age reported together, so that I can locate the limiting resource.
8. As a maintainer, I want deterministic model and job behavior for baseline tests, so that a noisy external service does not hide a regression.
9. As an organization administrator, I want quota to apply across replicas, so that routing traffic to another replica preserves the effective limit.
10. As a signed-in user, I want session reads behind the shared frontend proxy to keep working, so that a proxy address does not merge unrelated users' session-read quotas.
11. As an operator, I want an explicit shared-counter outage policy, so that credential issuance and verification behave predictably when the counter store fails.
12. As an operator, I want proxy trust and asset reads verified across replicas, so that scaling keeps the same identity and storage behavior.
13. As a maintainer, I want to repeat the run after a change with the same workload, so that performance improvements are measurable.

## Implementation Decisions

- Start with a single-server shape. Parameterize machine, PostgreSQL and Redis placement, tenant data sizes, workload mix, peak traffic, and thresholds. Production sizing requires actual target inputs. A local smoke run verifies the harness.
- Seed isolated organizations with realistic Quotes, positions, directories, and queue history. Route requests through the representative Next.js and API topology. Keep development OTP console-based and use deterministic external boundaries for repeatable host sizing.
- Use arrival-rate scenarios for throughput and explicit concurrency scenarios for long-lived SSE and PDF work. Run baseline, expected peak, overload, recovery, and sustained stages. [k6 arrival-rate scenarios](https://grafana.com/docs/k6/latest/using-k6/scenarios/executors/constant-arrival-rate/)
- Measure achieved throughput, dropped requests, p50, p95 and p99 latency, status codes, event-loop lag, memory, database pool wait, Redis behavior, queue age and delay, and recovery time. Tune based on observed limits and rerun the same workload.
- Before adding HTTP replicas, ensure both limiters use an atomic shared counter strategy. Keep their distinct responsibilities and existing session-read exception. Document trusted proxy ranges and shared storage and session configuration. Set an explicit outage policy with conservative handling for credential mutations. [Better Auth rate limiting](https://better-auth.com/docs/concepts/rate-limit)

## Testing Decisions

- Smoke-test the runner on an isolated local stack through normal API routes and worker jobs. For capacity acceptance, run on the intended server using the chosen peak, dataset, and documented latency and error targets.
- Record run configuration and measured limits with the results. Compare expected load, reached load, steady-state behavior, and recovery. Use the existing session and HTTP suites as prior art for request correctness.
- In an isolated deployment with two API replicas behind the representative proxy, verify each limiter's cross-replica quota, session-read behavior, routing and trusted-client handling, and counter-store outage behavior.
- Verify shared asset access and queue recovery after Redis returns. Assert outcomes at the HTTP and job seams, including status, latency, and completion behavior.

## Out of Scope

A capacity certification without measured target results, load tests against production or third-party services, live replica rollout, and production email delivery.

## Further Notes

Instrumentation and the harness can be built with local infrastructure. Host details and traffic targets become inputs when running the sizing acceptance test. Publish the machine, workload, and measured result before making a capacity claim.

## Verification

The two-replica test passed shared quotas, RBAC, session reads, assets, and Redis outage/reconnect behavior. The separate queue-process test covers Redis job recovery and graceful drain. [Replica test](../../apps/backend/test/replicas.e2e-spec.ts) · [Queue process test](../../apps/backend/test/queue-processes.e2e-spec.ts)

The December 7, 2026 local smoke used Windows, an Intel Core i7-8700K with 12 logical CPUs and 32 GiB of RAM, Next.js and combined Nest on the host, and Docker PostgreSQL and Redis on loopback. It used split queue lanes and an alternate Redis database index. Six active tenant fixtures held 144 quotes, 1,728 positions, 36 entries in each directory, and 480 completed outbox records. The test ran 136 scheduled arrivals and 221 HTTP requests total. Every arrival completed, with zero measured drops, errors, or dependency probe failures.

| Stage | Offered arrivals/s | Completed arrivals/s | Ordinary request p95 | PDF p95 | SSE duration p95 |
| --- | ---: | ---: | ---: | ---: | ---: |
| Baseline | 4 | 4.0 | 48 ms | – | – |
| Peak | 8 | 7.3 | 96 ms | 193 ms | 1,032 ms |
| Overload profile | 20 | 18.5 | 82 ms | 104 ms | 849 ms |
| Recovery | 4 | 4.0 | 26 ms | – | – |
| Sustained | 8 | 7.7 | 68 ms | 100 ms | 802 ms |

The overload profile measured a small queue backlog. Achieved arrival rate includes time to drain in-flight HTTP work. After the overload traffic finished, the outbox reached a confirmed drain in about 0.30 seconds, and all seven distinct summary jobs from that stage were complete. All 16 distinct summary jobs in the run reached completion in PostgreSQL. Verify the intended host under the expected peak, a long soak, and its own edge and shared-storage configuration before sizing or enabling replicas. [Run configuration](../../docs/capacity.md)
