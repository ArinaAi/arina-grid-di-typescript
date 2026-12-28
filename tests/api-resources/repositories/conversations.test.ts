// File generated from our OpenAPI spec by Scalar. See README.md for details.

// Smoke tests for one resource; see smoke-support.ts for how to run them.
import { describe } from 'vitest';

import { client, smokeCase } from '../../smoke-support';

describe.concurrent('resource conversations', () => {
  smokeCase(
    'repositories.conversations.list:required',
    { operation: 'list', path: '/repositories/{repository_id}/conversations' },
    'list: only required params',
    async () => {
      const conversations = await client.repositories.conversations.list('repositoryId', {
        limit: 20,
      });
    },
  );
  smokeCase(
    'repositories.conversations.list:all',
    { operation: 'list', path: '/repositories/{repository_id}/conversations' },
    'list: required and optional params',
    async () => {
      const conversations = await client.repositories.conversations.list('repositoryId', {
        limit: 20,
        before: 'before',
        endUserId: 'endUserId',
        'X-Api-Version': '2026-09-05',
      });
    },
  );
  smokeCase(
    'repositories.conversations.retrieve:required',
    { operation: 'retrieve', path: '/repositories/{repository_id}/conversations/{conversation_id}' },
    'retrieve: only required params',
    async () => {
      const conversationTurns = await client.repositories.conversations.retrieve('conversationId', {
        repository_id: 'repositoryId',
        limit: 50,
      });
    },
  );
  smokeCase(
    'repositories.conversations.retrieve:all',
    { operation: 'retrieve', path: '/repositories/{repository_id}/conversations/{conversation_id}' },
    'retrieve: required and optional params',
    async () => {
      const conversationTurns = await client.repositories.conversations.retrieve('conversationId', {
        repository_id: 'repositoryId',
        limit: 50,
        before: 'before',
        endUserId: 'endUserId',
        'X-Api-Version': '2026-09-05',
      });
    },
  );
  smokeCase(
    'repositories.conversations.delete:required',
    { operation: 'delete', path: '/repositories/{repository_id}/conversations/{conversation_id}' },
    'delete: only required params',
    async () => {
      await client.repositories.conversations.delete('conversationId', {
        repository_id: 'repositoryId',
      });
    },
  );
  smokeCase(
    'repositories.conversations.delete:all',
    { operation: 'delete', path: '/repositories/{repository_id}/conversations/{conversation_id}' },
    'delete: required and optional params',
    async () => {
      await client.repositories.conversations.delete('conversationId', {
        repository_id: 'repositoryId',
        endUserId: 'endUserId',
        'X-Api-Version': '2026-09-05',
      });
    },
  );
});
