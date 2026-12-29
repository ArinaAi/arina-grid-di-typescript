// File generated from our OpenAPI spec by Scalar. See README.md for details.

// Smoke tests for one resource; see smoke-support.ts for how to run them.
import { describe } from 'vitest';

import { client, smokeCase } from '../../smoke-support';

describe.concurrent('resource documents', () => {
  smokeCase(
    'repositories.documents.add:required',
    { operation: 'add', path: '/repositories/{repository_id}/documents' },
    'add: only required params',
    async () => {
      const repositoryDocuments = await client.repositories.documents.add('repositoryId', {
        files: [new File(['file'], 'file')],
      });
    },
  );
  smokeCase(
    'repositories.documents.add:all',
    { operation: 'add', path: '/repositories/{repository_id}/documents' },
    'add: required and optional params',
    async () => {
      const repositoryDocuments = await client.repositories.documents.add('repositoryId', {
        'X-Api-Version': '2026-09-05',
        files: [new File(['file'], 'file')],
      });
    },
  );
  smokeCase(
    'repositories.documents.list:required',
    { operation: 'list', path: '/repositories/{repository_id}/documents' },
    'list: only required params',
    async () => {
      const repositoryDocuments = await client.repositories.documents.list('repositoryId');
    },
  );
  smokeCase(
    'repositories.documents.list:all',
    { operation: 'list', path: '/repositories/{repository_id}/documents' },
    'list: required and optional params',
    async () => {
      const repositoryDocuments = await client.repositories.documents.list('repositoryId', {
        'X-Api-Version': '2026-09-05',
      });
    },
  );
  smokeCase(
    'repositories.documents.delete:required',
    { operation: 'delete', path: '/repositories/{repository_id}/documents/{document_id}' },
    'delete: only required params',
    async () => {
      await client.repositories.documents.delete('documentId', {
        repository_id: 'repositoryId',
      });
    },
  );
  smokeCase(
    'repositories.documents.delete:all',
    { operation: 'delete', path: '/repositories/{repository_id}/documents/{document_id}' },
    'delete: required and optional params',
    async () => {
      await client.repositories.documents.delete('documentId', {
        repository_id: 'repositoryId',
        'X-Api-Version': '2026-09-05',
      });
    },
  );
  smokeCase(
    'repositories.documents.download:required',
    { operation: 'download', path: '/repositories/{repository_id}/documents/{document_id}/file' },
    'download: only required params',
    async () => {
      const response = await client.repositories.documents.download('documentId', {
        repository_id: 'repositoryId',
      });
    },
  );
  smokeCase(
    'repositories.documents.download:all',
    { operation: 'download', path: '/repositories/{repository_id}/documents/{document_id}/file' },
    'download: required and optional params',
    async () => {
      const response = await client.repositories.documents.download('documentId', {
        repository_id: 'repositoryId',
        'X-Api-Version': '2026-09-05',
      });
    },
  );
});
