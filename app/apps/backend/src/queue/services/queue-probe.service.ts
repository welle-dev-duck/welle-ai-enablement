import {
  Injectable,
  type BeforeApplicationShutdown,
  type OnApplicationBootstrap,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { createServer, type Server, type ServerResponse } from 'node:http';
import { ProcessRole } from '../../config/types/process-role.types.js';
import {
  QueueOperations,
  QueueProbePath,
} from '../types/queue-operations.types.js';
import { QueueOperationsService } from './queue-operations.service.js';

@Injectable()
export class QueueProbeService
  implements OnApplicationBootstrap, BeforeApplicationShutdown
{
  private server?: Server;

  constructor(
    private readonly config: ConfigService,
    private readonly operations: QueueOperationsService,
  ) {}

  async onApplicationBootstrap() {
    const role =
      this.config.get<ProcessRole>('PROCESS_ROLE') ?? ProcessRole.COMBINED;
    const port =
      this.config.get<string>('QUEUE_PROBE_PORT') ??
      {
        [ProcessRole.WORKER]: QueueOperations.WORKER_PROBE_PORT,
        [ProcessRole.DISPATCHER]: QueueOperations.DISPATCHER_PROBE_PORT,
        [ProcessRole.COMBINED]: undefined,
        [ProcessRole.HTTP]: undefined,
      }[role];
    if (!port) return;
    const server = createServer((request, response) => {
      void this.probe(request.method, request.url, response);
    });
    this.server = server;
    await new Promise<void>((resolve, reject) => {
      server.once('error', reject).listen(Number(port), '127.0.0.1', resolve);
    });
  }

  private async probe(
    method: string | undefined,
    url: string | undefined,
    response: ServerResponse,
  ) {
    const send = (status: number, body: unknown) => {
      response
        .writeHead(status, {
          'Content-Type': 'application/json',
          'Cache-Control': 'no-store',
        })
        .end(JSON.stringify(body));
    };
    if (method !== 'GET') return send(405, { error: 'method-not-allowed' });
    try {
      if (url === QueueProbePath.LIVE) return send(200, { live: true });
      if (url === QueueProbePath.READY) {
        const status = await this.operations.readiness();
        return send(status.ready ? 200 : 503, status);
      }
      if (url === QueueProbePath.METRICS)
        return send(200, await this.operations.metrics());
      return send(404, { error: 'not-found' });
    } catch {
      send(503, { error: 'unavailable' });
    }
  }

  async beforeApplicationShutdown() {
    const server = this.server;
    server?.closeAllConnections();
    if (server)
      await new Promise<void>((resolve) => server.close(() => resolve()));
  }
}
