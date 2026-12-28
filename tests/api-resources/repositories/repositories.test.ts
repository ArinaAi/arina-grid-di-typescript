// File generated from our OpenAPI spec by Scalar. See README.md for details.

// Smoke tests for one resource; see smoke-support.ts for how to run them.
import { describe } from 'vitest';

import { client, smokeCase } from '../../smoke-support';

describe.concurrent('resource repositories', () => {
  smokeCase(
    'repositories.create:required',
    { operation: 'create', path: '/repositories' },
    'create: only required params',
    async () => {
      const repository = await client.repositories.create({
        name: 'Supplier contracts',
        description: 'Signed agreements and their amendments',
      });
    },
  );
  smokeCase(
    'repositories.create:all',
    { operation: 'create', path: '/repositories' },
    'create: required and optional params',
    async () => {
      const repository = await client.repositories.create({
        'X-Api-Version': '2026-09-05',
        name: 'Supplier contracts',
        description: 'Signed agreements and their amendments',
      });
    },
  );
  smokeCase(
    'repositories.list:required',
    { operation: 'list', path: '/repositories' },
    'list: only required params',
    async () => {
      const repositories = await client.repositories.list();
    },
  );
  smokeCase(
    'repositories.list:all',
    { operation: 'list', path: '/repositories' },
    'list: required and optional params',
    async () => {
      const repositories = await client.repositories.list({
        'X-Api-Version': '2026-09-05',
      });
    },
  );
  smokeCase(
    'repositories.retrieve:required',
    { operation: 'retrieve', path: '/repositories/{repository_id}' },
    'retrieve: only required params',
    async () => {
      const repository = await client.repositories.retrieve('repositoryId');
    },
  );
  smokeCase(
    'repositories.retrieve:all',
    { operation: 'retrieve', path: '/repositories/{repository_id}' },
    'retrieve: required and optional params',
    async () => {
      const repository = await client.repositories.retrieve('repositoryId', {
        'X-Api-Version': '2026-09-05',
      });
    },
  );
  smokeCase(
    'repositories.update:required',
    { operation: 'update', path: '/repositories/{repository_id}' },
    'update: only required params',
    async () => {
      const repository = await client.repositories.update('repositoryId', {
        name: 'Supplier contracts 2026',
      });
    },
  );
  smokeCase(
    'repositories.update:all',
    { operation: 'update', path: '/repositories/{repository_id}' },
    'update: required and optional params',
    async () => {
      const repository = await client.repositories.update('repositoryId', {
        'X-Api-Version': '2026-09-05',
        name: 'Supplier contracts 2026',
        description: '',
      });
    },
  );
  smokeCase(
    'repositories.delete:required',
    { operation: 'delete', path: '/repositories/{repository_id}' },
    'delete: only required params',
    async () => {
      await client.repositories.delete('repositoryId');
    },
  );
  smokeCase(
    'repositories.delete:all',
    { operation: 'delete', path: '/repositories/{repository_id}' },
    'delete: required and optional params',
    async () => {
      await client.repositories.delete('repositoryId', {
        'X-Api-Version': '2026-09-05',
      });
    },
  );
  smokeCase(
    'repositories.ask:required',
    { operation: 'ask', path: '/repositories/{repository_id}/ask' },
    'ask: only required params',
    async () => {
      const answer = await client.repositories.ask('repositoryId', {
        question: 'What notice period applies to termination?',
      });
    },
  );
  smokeCase(
    'repositories.ask:all',
    { operation: 'ask', path: '/repositories/{repository_id}/ask' },
    'ask: required and optional params',
    async () => {
      const answer = await client.repositories.ask('repositoryId', {
        'X-Api-Version': '2026-09-05',
        question: 'What notice period applies to termination?',
        documentIds: [''],
        conversationId: '7c9e6679-7425-40de-944b-e07fc1f90ae7',
        endUserId: 'x',
        agent: false,
      });
    },
  );
  smokeCase(
    'repositories.askStream:required',
    { operation: 'askStream', path: '/repositories/{repository_id}/ask#stream' },
    'askStream: only required params',
    async () => {
      const stream = await client.repositories.askStream('repositoryId', {
        question: 'What notice period applies to termination?',
      });

      for await (const answerEvent of stream) {
        console.log(answerEvent);
      }
    },
  );
  smokeCase(
    'repositories.askStream:all',
    { operation: 'askStream', path: '/repositories/{repository_id}/ask#stream' },
    'askStream: required and optional params',
    async () => {
      const stream = await client.repositories.askStream('repositoryId', {
        'X-Api-Version': '2026-09-05',
        question: 'What notice period applies to termination?',
        documentIds: [''],
        conversationId: '7c9e6679-7425-40de-944b-e07fc1f90ae7',
        endUserId: 'x',
        agent: false,
      });

      for await (const answerEvent of stream) {
        console.log(answerEvent);
      }
    },
  );
});
