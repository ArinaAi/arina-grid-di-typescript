// File generated from our OpenAPI spec by Scalar. See README.md for details.

// Smoke tests for one resource; see smoke-support.ts for how to run them.
import { describe } from 'vitest';

import { client, smokeCase } from '../../smoke-support';

describe.concurrent('resource extractors', () => {
  smokeCase(
    'extractors.create:required',
    { operation: 'create', path: '/extractors' },
    'create: only required params',
    async () => {
      const extractor = await client.extractors.create({
        name: 'Invoice — EU vendors',
        description: null,
        config: {
          jsonSchema: { type: 'object', properties: { invoiceTotal: { type: ['number', 'null'] } } },
          citationsEnabled: true,
        },
        metadata: null,
      });
    },
  );
  smokeCase(
    'extractors.create:all',
    { operation: 'create', path: '/extractors' },
    'create: required and optional params',
    async () => {
      const extractor = await client.extractors.create({
        'X-Api-Version': '2026-09-05',
        name: 'Invoice — EU vendors',
        description: null,
        config: {
          jsonSchema: { type: 'object', properties: { invoiceTotal: { type: ['number', 'null'] } } },
          citationsEnabled: true,
        },
        metadata: null,
      });
    },
  );
  smokeCase(
    'extractors.list:required',
    { operation: 'list', path: '/extractors' },
    'list: only required params',
    async () => {
      const extractors = await client.extractors.list();
    },
  );
  smokeCase(
    'extractors.list:all',
    { operation: 'list', path: '/extractors' },
    'list: required and optional params',
    async () => {
      const extractors = await client.extractors.list({
        status: 'ACTIVE',
        'X-Api-Version': '2026-09-05',
      });
    },
  );
  smokeCase(
    'extractors.retrieve:required',
    { operation: 'retrieve', path: '/extractors/{extractor_id}' },
    'retrieve: only required params',
    async () => {
      const extractor = await client.extractors.retrieve('extractorId');
    },
  );
  smokeCase(
    'extractors.retrieve:all',
    { operation: 'retrieve', path: '/extractors/{extractor_id}' },
    'retrieve: required and optional params',
    async () => {
      const extractor = await client.extractors.retrieve('extractorId', {
        'X-Api-Version': '2026-09-05',
      });
    },
  );
  smokeCase(
    'extractors.update:required',
    { operation: 'update', path: '/extractors/{extractor_id}' },
    'update: only required params',
    async () => {
      const extractor = await client.extractors.update('extractorId', {
        name: null,
        description: null,
        config: null,
        metadata: null,
        version: null,
      });
    },
  );
  smokeCase(
    'extractors.update:all',
    { operation: 'update', path: '/extractors/{extractor_id}' },
    'update: required and optional params',
    async () => {
      const extractor = await client.extractors.update('extractorId', {
        'X-Api-Version': '2026-09-05',
        name: null,
        description: null,
        config: null,
        metadata: null,
        version: null,
      });
    },
  );
  smokeCase(
    'extractors.delete:required',
    { operation: 'delete', path: '/extractors/{extractor_id}' },
    'delete: only required params',
    async () => {
      const extractor = await client.extractors.delete('extractorId', {
        permanent: false,
      });
    },
  );
  smokeCase(
    'extractors.delete:all',
    { operation: 'delete', path: '/extractors/{extractor_id}' },
    'delete: required and optional params',
    async () => {
      const extractor = await client.extractors.delete('extractorId', {
        permanent: false,
        'X-Api-Version': '2026-09-05',
      });
    },
  );
});
