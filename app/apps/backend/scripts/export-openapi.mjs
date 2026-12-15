import 'reflect-metadata';
import { readdir, readFile, writeFile, rename, rm } from 'node:fs/promises';
import { randomUUIDv7 } from 'node:crypto';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { resolve } from 'node:path';
import { Module } from '@nestjs/common';
import { NestFactory } from '@nestjs/core';
import { SwaggerModule } from '@nestjs/swagger';
import { createOpenApiConfig } from '../dist/openapi/openapi.config.js';

const backend = fileURLToPath(new URL('../', import.meta.url));
const check = process.argv.includes('--check');
const excluded = new Set([
  '__guards__',
  '__interceptors__',
  '__pipes__',
  '__exceptionFilters__',
]);
function metadata(from, to, property) {
  for (const key of Reflect.getMetadataKeys(from, property)) {
    if (!excluded.has(key))
      Reflect.defineMetadata(
        key,
        Reflect.getMetadata(key, from, property),
        to,
        property,
      );
  }
}
// Project the real compiled controllers' metadata onto inert shells. No production
// module/provider is instantiated; methods, lifecycle hooks and enhancers never run.
// Routes, parameter DTOs, response DTOs and Swagger compiler metadata remain authoritative.
function documentationController(original) {
  const shell = class {};
  Object.defineProperty(shell, 'name', { value: original.name });
  metadata(original, shell);
  Reflect.defineMetadata('design:paramtypes', [], shell);
  for (const name of Object.getOwnPropertyNames(original.prototype)) {
    if (name === 'constructor') continue;
    const handler = original.prototype[name];
    if (typeof handler !== 'function') continue;
    const inert = function () {
      throw new Error('Documentation handlers cannot execute.');
    };
    Object.defineProperty(inert, 'name', { value: handler.name });
    Object.defineProperty(shell.prototype, name, {
      value: inert,
      configurable: true,
    });
    metadata(handler, inert);
    metadata(original.prototype, shell.prototype, name);
    metadata(original, shell, name);
  }
  return shell;
}
async function controllers(directory) {
  const result = [];
  for (const entry of (await readdir(directory, { withFileTypes: true })).sort(
    (a, b) => a.name.localeCompare(b.name),
  )) {
    const file = resolve(directory, entry.name);
    if (entry.isDirectory()) result.push(...(await controllers(file)));
    else if (entry.name.endsWith('.controller.js')) {
      for (const value of Object.values(
        await import(pathToFileURL(file).href),
      )) {
        if (typeof value === 'function' && Reflect.hasMetadata('path', value))
          result.push(documentationController(value));
      }
    }
  }
  return result;
}
const exportedControllers = [
  ...(await controllers(resolve(backend, 'dist/api'))),
  ...(await controllers(resolve(backend, 'dist/auth'))),
  ...(await controllers(resolve(backend, 'dist/storage'))),
];
class OpenApiExportModule {}
Module({ controllers: exportedControllers })(OpenApiExportModule);
const app = await NestFactory.create(OpenApiExportModule, { logger: false });
try {
  async function dtoModels(directory) {
    const result = [];
    for (const entry of await readdir(directory, { withFileTypes: true })) {
      const file = resolve(directory, entry.name);
      if (entry.isDirectory()) result.push(...await dtoModels(file));
      else if (entry.name.endsWith('.dto.js')) {
        for (const value of Object.values(await import(pathToFileURL(file).href)))
          if (typeof value === 'function' && /^class\s/.test(Function.prototype.toString.call(value))) result.push(value);
      }
    }
    return result;
  }
  const document = SwaggerModule.createDocument(app, createOpenApiConfig(), { extraModels: await dtoModels(resolve(backend, 'dist/api')) });
  const operationIds = new Set();
  for (const [url, item] of Object.entries(document.paths)) {
    for (const [method, operation] of Object.entries(item)) {
      if (
        !['get', 'post', 'put', 'patch', 'delete', 'head', 'options'].includes(
          method,
        )
      )
        continue;
      if (!operation.operationId || operationIds.has(operation.operationId))
        throw new Error(`Duplicate/missing operation ID: ${url}`);
      operationIds.add(operation.operationId);
      for (const parameter of url.matchAll(/\{([^}]+)\}/g)) {
        if (
          !operation.parameters?.some(
            (p) => p.in === 'path' && p.name === parameter[1],
          )
        )
          throw new Error(`Undocumented path parameter: ${url}`);
      }
    }
  }
  // class-validator's Swagger shim exports UUID format without its version.
  // Repository resource identifiers are UUIDv7; preserve that constraint for clients.
  const annotateIdentifiers = (value) => {
    if (!value || typeof value !== 'object') return;
    if (value.format === 'uuid') value.pattern = '^[0-9a-fA-F]{8}-[0-9a-fA-F]{4}-7[0-9a-fA-F]{3}-[89abAB][0-9a-fA-F]{3}-[0-9a-fA-F]{12}$';
    for (const child of Object.values(value)) annotateIdentifiers(child);
  };
  annotateIdentifiers(document);
  // Sorting object keys makes generation stable across OS/filesystem traversal order.
  const canonical = (value) =>
    Array.isArray(value)
      ? value.map(canonical)
      : value && typeof value === 'object'
        ? Object.fromEntries(
            Object.keys(value)
              .sort()
              .map((key) => [key, canonical(value[key])]),
          )
        : value;
  const contents = JSON.stringify(canonical(document), null, 2) + '\n';
  const target = resolve(backend, 'openapi.json');
  if (check) {
    if (
      (await readFile(target, 'utf8').catch(() => null))?.replace(
        /\r\n/g,
        '\n',
      ) !== contents
    )
      throw new Error('OpenAPI artifact is stale. Run pnpm api:generate.');
  } else {
    const temporary = `${target}.${randomUUIDv7()}.tmp`;
    try {
      await writeFile(temporary, contents);
      await rename(temporary, target);
    } finally {
      await rm(temporary, { force: true });
    }
  }
  console.log(
    `OpenAPI ${check ? 'verified' : 'exported'}: ${Object.keys(document.paths).length} paths, ${Object.keys(document.components?.schemas ?? {}).length} schemas.`,
  );
} finally {
  await app.close();
}
