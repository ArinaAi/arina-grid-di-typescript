// File generated from our OpenAPI spec by Scalar. See README.md for details.

// Smoke tests for one resource; see smoke-support.ts for how to run them.
import { describe } from 'vitest';

import { client, smokeCase } from '../smoke-support';

describe.concurrent('resource account', () => {
  smokeCase(
    'account.whoAmI:required',
    { operation: 'whoAmI', path: '/me' },
    'whoAmI: only required params',
    async () => {
      const identity = await client.account.whoAmI();
    },
  );
  smokeCase(
    'account.whoAmI:all',
    { operation: 'whoAmI', path: '/me' },
    'whoAmI: required and optional params',
    async () => {
      const identity = await client.account.whoAmI({
        'X-Api-Version': '2026-09-05',
      });
    },
  );
});
