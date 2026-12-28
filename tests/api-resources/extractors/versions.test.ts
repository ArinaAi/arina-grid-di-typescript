// File generated from our OpenAPI spec by Scalar. See README.md for details.

// Smoke tests for one resource; see smoke-support.ts for how to run them.
import { describe } from 'vitest';

import { client, smokeCase } from '../../smoke-support';

describe.concurrent('resource versions', () => {
  smokeCase(
    'extractors.versions.list:required',
    { operation: 'list', path: '/extractors/{extractor_id}/versions' },
    'list: only required params',
    async () => {
      const extractorVersions = await client.extractors.versions.list('extractorId');
    },
  );
  smokeCase(
    'extractors.versions.list:all',
    { operation: 'list', path: '/extractors/{extractor_id}/versions' },
    'list: required and optional params',
    async () => {
      const extractorVersions = await client.extractors.versions.list('extractorId', {
        'X-Api-Version': '2026-09-05',
      });
    },
  );
  smokeCase(
    'extractors.versions.retrieve:required',
    { operation: 'retrieve', path: '/extractors/{extractor_id}/versions/{version}' },
    'retrieve: only required params',
    async () => {
      const extractorVersion = await client.extractors.versions.retrieve(1, {
        extractor_id: 'extractorId',
      });
    },
  );
  smokeCase(
    'extractors.versions.retrieve:all',
    { operation: 'retrieve', path: '/extractors/{extractor_id}/versions/{version}' },
    'retrieve: required and optional params',
    async () => {
      const extractorVersion = await client.extractors.versions.retrieve(1, {
        extractor_id: 'extractorId',
        'X-Api-Version': '2026-09-05',
      });
    },
  );
});
