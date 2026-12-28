// File generated from our OpenAPI spec by Scalar. See README.md for details.

// Smoke tests for one resource; see smoke-support.ts for how to run them.
import { describe } from 'vitest';

import { client, smokeCase } from '../smoke-support';

describe.concurrent('resource extraction', () => {
  smokeCase(
    'extraction.createExtractRun:required',
    { operation: 'createExtractRun', path: '/extract_runs' },
    'createExtractRun: only required params',
    async () => {
      const extractRun = await client.extraction.createExtractRun({
        file: new File(['file'], 'file'),
        config:
          '{"config": {"jsonSchema": {"type": "object", "properties": {"invoiceNumber": {"type": ["string", "null"]}, "invoiceTotal": {"type": ["number", "null"], "description": "Total amount due"}}}, "citationsEnabled": true}}',
      });
    },
  );
  smokeCase(
    'extraction.createExtractRun:all',
    { operation: 'createExtractRun', path: '/extract_runs' },
    'createExtractRun: required and optional params',
    async () => {
      const extractRun = await client.extraction.createExtractRun({
        'X-Api-Version': '2026-09-05',
        file: new File(['file'], 'file'),
        config:
          '{"config": {"jsonSchema": {"type": "object", "properties": {"invoiceNumber": {"type": ["string", "null"]}, "invoiceTotal": {"type": ["number", "null"], "description": "Total amount due"}}}, "citationsEnabled": true}}',
      });
    },
  );
  smokeCase(
    'extraction.retrieveExtractRun:required',
    { operation: 'retrieveExtractRun', path: '/extract_runs/{run_id}' },
    'retrieveExtractRun: only required params',
    async () => {
      const extractRun = await client.extraction.retrieveExtractRun('runId');
    },
  );
  smokeCase(
    'extraction.retrieveExtractRun:all',
    { operation: 'retrieveExtractRun', path: '/extract_runs/{run_id}' },
    'retrieveExtractRun: required and optional params',
    async () => {
      const extractRun = await client.extraction.retrieveExtractRun('runId', {
        'X-Api-Version': '2026-09-05',
      });
    },
  );
  smokeCase(
    'extraction.listExtractRunPage:required',
    { operation: 'listExtractRunPage', path: '/extract_runs/{run_id}/page' },
    'listExtractRunPage: only required params',
    async () => {
      const response = await client.extraction.listExtractRunPage('runId');
    },
  );
  smokeCase(
    'extraction.listExtractRunPage:all',
    { operation: 'listExtractRunPage', path: '/extract_runs/{run_id}/page' },
    'listExtractRunPage: required and optional params',
    async () => {
      const response = await client.extraction.listExtractRunPage('runId', {
        'X-Api-Version': '2026-09-05',
      });
    },
  );
  smokeCase(
    'extraction.createExtractBatch:required',
    { operation: 'createExtractBatch', path: '/extract_runs/batches' },
    'createExtractBatch: only required params',
    async () => {
      const runBatch = await client.extraction.createExtractBatch({
        files: [new File(['file'], 'file')],
        config:
          '{"config": {"jsonSchema": {"type": "object", "properties": {"invoiceNumber": {"type": ["string", "null"]}, "invoiceTotal": {"type": ["number", "null"], "description": "Total amount due"}}}, "citationsEnabled": true}}',
      });
    },
  );
  smokeCase(
    'extraction.createExtractBatch:all',
    { operation: 'createExtractBatch', path: '/extract_runs/batches' },
    'createExtractBatch: required and optional params',
    async () => {
      const runBatch = await client.extraction.createExtractBatch({
        'X-Api-Version': '2026-09-05',
        files: [new File(['file'], 'file')],
        config:
          '{"config": {"jsonSchema": {"type": "object", "properties": {"invoiceNumber": {"type": ["string", "null"]}, "invoiceTotal": {"type": ["number", "null"], "description": "Total amount due"}}}, "citationsEnabled": true}}',
      });
    },
  );
  smokeCase(
    'extraction.retrieveExtractBatch:required',
    { operation: 'retrieveExtractBatch', path: '/extract_runs/batches/{batch_id}' },
    'retrieveExtractBatch: only required params',
    async () => {
      const runBatch = await client.extraction.retrieveExtractBatch('batchId');
    },
  );
  smokeCase(
    'extraction.retrieveExtractBatch:all',
    { operation: 'retrieveExtractBatch', path: '/extract_runs/batches/{batch_id}' },
    'retrieveExtractBatch: required and optional params',
    async () => {
      const runBatch = await client.extraction.retrieveExtractBatch('batchId', {
        'X-Api-Version': '2026-09-05',
      });
    },
  );
});
