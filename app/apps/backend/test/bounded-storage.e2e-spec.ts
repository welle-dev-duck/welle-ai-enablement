import { BadRequestException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { LocalDisk, S3Disk, StorageServiceError } from '@nestjs/storage';
import { drizzle } from 'drizzle-orm/node-postgres';
import { randomUUIDv7 } from 'node:crypto';
import * as schema from '../src/database/models/index.js';
import { DrizzleUnitOfWork } from '../src/database/repositories/drizzle-unit-of-work.js';
import { UploadIntentsRepository } from '../src/storage/repositories/upload-intents.repository.js';
import { StorageService } from '../src/storage/storage.service.js';
import { TestDatabase } from './support/test-database.js';

const s3Options = {
  bucket: 'test-assets',
  region: 'us-east-1',
  endpoint: 'http://127.0.0.1:59000',
  forcePathStyle: true,
  credentials: {
    accessKeyId: 'welle_test',
    secretAccessKey: 'welle_test_storage',
  },
};

describe('Bounded asset reads', () => {
  let database: TestDatabase;

  beforeAll(async () => {
    database = await new TestDatabase().start();
  });

  afterAll(async () => {
    await database?.close();
  });

  const disks = [
    {
      name: 'Local',
      open: () => new LocalDisk({ root: database.storageRoot }),
    },
    { name: 'S3', open: () => new S3Disk(s3Options) },
  ];

  for (const { name, open } of disks) {
    it(`returns exact bytes and distinguishes oversized and missing objects on ${name}`, async () => {
      const disk = open();
      const db = drizzle(database.pool, { schema });
      const assets = new StorageService(
        new UploadIntentsRepository(db),
        disk,
        new ConfigService(),
        new DrizzleUnitOfWork(db),
      );
      const objectKey = randomUUIDv7();
      const payload = new Uint8Array([0, 1, 2, 255]);

      try {
        await expect(
          assets.read(objectKey, payload.length),
        ).resolves.toBeNull();
        await disk.put(objectKey, payload);
        await expect(assets.read(objectKey, payload.length)).resolves.toEqual(
          payload,
        );
        await expect(
          assets.read(objectKey, payload.length - 1),
        ).rejects.toBeInstanceOf(BadRequestException);
        await disk.put(objectKey, new Uint8Array());
        await expect(assets.read(objectKey, payload.length)).resolves.toEqual(
          new Uint8Array(),
        );
      } finally {
        await disk.delete(objectKey);
      }
    });
  }

  it('surfaces provider authorization failures as storage errors', async () => {
    const disk = new S3Disk({
      ...s3Options,
      credentials: {
        ...s3Options.credentials,
        secretAccessKey: 'wrong-test-secret',
      },
    });
    const db = drizzle(database.pool, { schema });
    const assets = new StorageService(
      new UploadIntentsRepository(db),
      disk,
      new ConfigService(),
      new DrizzleUnitOfWork(db),
    );
    await expect(assets.read(randomUUIDv7(), 4)).rejects.toBeInstanceOf(
      StorageServiceError,
    );
  });
});
