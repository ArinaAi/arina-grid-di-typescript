// File generated from our OpenAPI spec by Scalar. See README.md for details.

// Smoke tests for one resource; see smoke-support.ts for how to run them.
import { describe } from 'vitest';

import { client, smokeCase } from '../smoke-support';

describe.concurrent('resource parse', () => {
  smokeCase(
    'parse.createRun:required',
    { operation: 'createRun', path: '/parse_runs' },
    'createRun: only required params',
    async () => {
      const parseRun = await client.parse.createRun({
        file: new File(['file'], 'file'),
        config: '{"config": {"includeTextLines": false}}',
      });
    },
  );
  smokeCase(
    'parse.createRun:all',
    { operation: 'createRun', path: '/parse_runs' },
    'createRun: required and optional params',
    async () => {
      const parseRun = await client.parse.createRun({
        'X-Api-Version': '2026-09-05',
        file: new File(['file'], 'file'),
        config: '{"config": {"includeTextLines": false}}',
      });
    },
  );
  smokeCase(
    'parse.retrieveRun:required',
    { operation: 'retrieveRun', path: '/parse_runs/{run_id}' },
    'retrieveRun: only required params',
    async () => {
      const parseRun = await client.parse.retrieveRun('runId');
    },
  );
  smokeCase(
    'parse.retrieveRun:all',
    { operation: 'retrieveRun', path: '/parse_runs/{run_id}' },
    'retrieveRun: required and optional params',
    async () => {
      const parseRun = await client.parse.retrieveRun('runId', {
        'X-Api-Version': '2026-09-05',
      });
    },
  );
  smokeCase(
    'parse.listRunPage:required',
    { operation: 'listRunPage', path: '/parse_runs/{run_id}/page' },
    'listRunPage: only required params',
    async () => {
      const response = await client.parse.listRunPage('runId');
    },
  );
  smokeCase(
    'parse.listRunPage:all',
    { operation: 'listRunPage', path: '/parse_runs/{run_id}/page' },
    'listRunPage: required and optional params',
    async () => {
      const response = await client.parse.listRunPage('runId', {
        'X-Api-Version': '2026-09-05',
      });
    },
  );
  smokeCase(
    'parse.createBatch:required',
    { operation: 'createBatch', path: '/parse_runs/batches' },
    'createBatch: only required params',
    async () => {
      const runBatch = await client.parse.createBatch({
        files: [new File(['file'], 'file')],
        config: '{"config": {"includeTextLines": false}}',
      });
    },
  );
  smokeCase(
    'parse.createBatch:all',
    { operation: 'createBatch', path: '/parse_runs/batches' },
    'createBatch: required and optional params',
    async () => {
      const runBatch = await client.parse.createBatch({
        'X-Api-Version': '2026-09-05',
        files: [new File(['file'], 'file')],
        config: '{"config": {"includeTextLines": false}}',
      });
    },
  );
  smokeCase(
    'parse.retrieveBatch:required',
    { operation: 'retrieveBatch', path: '/parse_runs/batches/{batch_id}' },
    'retrieveBatch: only required params',
    async () => {
      const runBatch = await client.parse.retrieveBatch('batchId');
    },
  );
  smokeCase(
    'parse.retrieveBatch:all',
    { operation: 'retrieveBatch', path: '/parse_runs/batches/{batch_id}' },
    'retrieveBatch: required and optional params',
    async () => {
      const runBatch = await client.parse.retrieveBatch('batchId', {
        'X-Api-Version': '2026-09-05',
      });
    },
  );
});
