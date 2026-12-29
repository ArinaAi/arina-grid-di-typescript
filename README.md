# Arina Document Intelligence API

This library provides convenient access to the Arina Document Intelligence API from TypeScript or JavaScript.

The full API of this library can be found in [api.md](./api.md).

<br />

## Contents

- [Installation](#installation)
- [Authentication](#authentication)
- [Usage](#usage)
- [Waiting for a run](#waiting-for-a-run)
- [Many documents at once](#many-documents-at-once)
- [Ask your documents](#ask-your-documents)
- [API Reference](./api.md)
- [Errors](#errors)
- [Client Options](#client-options)
- [Request Options](#request-options)
- [Retries and Timeouts](#retries-and-timeouts)
- [Helpers](#helpers)
- [Logging](#logging)
- [Requirements](#requirements)

<br />

## Installation

```sh
npm install @arina-ai/arina-grid-di
```

<br />

## Authentication

Every request carries one credential: an API key, sent as the `X-API-Key` header. **The key
is the tenant.** It names your organisation and what it may do, so no request names an
organisation: there is no `organizationId` to pass anywhere.

### Get your key

Sign in to the GRID portal, open **API keys** and create one. The secret is shown once; keep
it in a secret manager or the `ARINA_GRID_API_KEY` environment variable, never in source
control. Keys look like `grid_<12 hex>_<64 hex>`.

A key carries **scopes**, one per group of operations:

| Scope | Allows |
| --- | --- |
| `extract` | `client.extraction.*` |
| `parse` | `client.parse.*` |
| `extractors:read` | `client.extractors.list` / `retrieve` and `client.extractors.versions.*` |
| `extractors:write` | `client.extractors.create` / `update` / `delete` |
| `documents:read` | `client.repositories.list` / `retrieve` and `client.repositories.documents.list` / `download` |
| `documents:write` | `client.repositories.create` / `update` and `client.repositories.documents.add` |
| `documents:delete` | `client.repositories.delete` and `client.repositories.documents.delete` |
| `ask` | `client.repositories.ask` / `askStream` and `client.repositories.conversations.*` |

`client.account.whoAmI()` needs no scope.

### Check your key

```ts
import ArinaDocumentIntelligenceAPI from '@arina-ai/arina-grid-di';

const client = new ArinaDocumentIntelligenceAPI({ apiKey: '<your key>', baseURL: 'https://<your base url>' });

const me = await client.account.whoAmI();
console.log(me.organization.slug, me.keyId, me.scopes);
```

A missing, revoked or expired key throws `AuthenticationError` (401). A key without a scope
the operation needs throws `PermissionDeniedError` (403) whose body names the missing scopes;
see [Errors](#errors).

The client reads `ARINA_GRID_API_KEY` and `ARINA_GRID_BASE_URL` when the options are not
passed. This version targets deployments that enforce API keys: Arina's hosted service, and
your organisation's own deployment once it has been switched over.

<br />

## Usage

You need the base URL of the service you are using (Arina-hosted, or your organisation's own
deployment) and an API key for it. Both are required: the client has no default host.

```ts
import { readFile, writeFile } from 'node:fs/promises';
import ArinaDocumentIntelligenceAPI from '@arina-ai/arina-grid-di';

const client = new ArinaDocumentIntelligenceAPI({
  apiKey: '<your key>',
  baseURL: 'https://<your base url>',
});

// Runs are asynchronous: POST returns 202 with a run id, then you poll.
// `config` is the ExtractRunRequest object as a JSON string (one multipart form field).
const run = await client.extraction.createExtractRun({
  file: new File([await readFile('invoice.pdf')], 'invoice.pdf', { type: 'application/pdf' }),
  config: JSON.stringify({
    config: {
      jsonSchema: {
        type: 'object',
        properties: {
          invoiceNumber: { type: ['string', 'null'] },
          invoiceTotal: { type: ['number', 'null'], description: 'Total amount due' },
        },
      },
      citationsEnabled: true,
    },
  }),
});
console.log(run.id, run.status); // exr_..., PENDING or PROCESSING
```

The examples in the following sections assume a `client` configured as shown above.

See the [API reference](./api.md) for every available operation.

<br />

## Waiting for a run

`@arina-ai/arina-grid-di/lib` adds helpers that poll a run until it reaches a terminal status
(`PROCESSED`, `FAILED`, `CANCELLED`), with backoff, a timeout and an optional `AbortSignal`:

```ts
import { waitForExtractRun } from '@arina-ai/arina-grid-di/lib';

const done = await waitForExtractRun(client, run.id, { timeoutMs: 120_000 });

const total = done.output?.value?.['invoiceTotal'];
// `citations` is an array when the value was located, [] when found but not located,
// and undefined/null when citations were disabled — so guard before iterating.
for (const citation of done.output?.metadata?.['invoiceTotal']?.citations ?? []) {
  console.log(citation.page?.number, citation.polygon, citation.referenceText);
}

// The page image the polygons were measured against:
const page = await client.extraction.listExtractRunPage(done.id);
await writeFile('page.jpg', Buffer.from(await page.arrayBuffer()));
```

`waitForParseRun` does the same for parse runs. A `FAILED` or `CANCELLED` run throws
`RunFailedError` (the run is on `.run`); pass `raiseOnFailure: false` to get it back instead.
Exceeding `timeoutMs` throws `RunTimeoutError`. Unknown statuses are treated as still running,
because status is an open string.

<br />

## Many documents at once

`POST /parse_runs/batches` and `POST /extract_runs/batches` take up to 100 documents under one
`config` (15 MB each, 90 MB per request) and return a batch to poll instead of a hundred runs.
Each document still becomes an ordinary run, listed in `batch.items` with its run id, so results
are read from the runs as above. Batches need queued execution on the server; where it is off the
endpoint answers 503.

```ts
import { readdir } from 'node:fs/promises';
import { createReadStream } from 'node:fs';
import { toFile } from '@arina-ai/arina-grid-di';
import { submitExtractBatches, waitForExtractBatch } from '@arina-ai/arina-grid-di/lib';

// Any File objects (PDF, PNG, JPEG). In Node, `toFile` turns a stream or buffer into one.
const names = (await readdir('invoices')).filter((n) => n.endsWith('.pdf'));
const documents = await Promise.all(names.map((n) => toFile(createReadStream(`invoices/${n}`), n)));

// Checked against the limits before anything is uploaded and split into as many requests as
// needed; one batch comes back per request.
const batches = await submitExtractBatches(client, documents, { config: { jsonSchema: schema } });

for (const submitted of batches) {
  const batch = await waitForExtractBatch(client, submitted.id, {
    timeoutMs: 1_800_000,
    onPoll: (b) => console.log(`${b.counts?.processed} of ${b.counts?.total} done`),
  });
  for (const item of batch.items ?? []) {
    if (item.status === 'PROCESSED' && item.runId) {
      const run = await client.extraction.retrieveExtractRun(item.runId);
      console.log(item.documentName, run.output?.value);
    } else {
      console.log(item.documentName, 'failed:', item.failureReason, item.failureMessage);
    }
  }
}
```

A batch is `COMPLETED` once every document is `PROCESSED` or `FAILED`; failures are counted in
`batch.counts.failed` and named on the items, never thrown, so a batch with two failed documents
is still complete. `waitForExtractBatch` throws `BatchTimeoutError` (the batch is on `.batch`) if
that takes longer than `timeoutMs`; the runs keep going server-side. `planBatches(documents)` is
the grouping on its own. The parse twins are `submitParseBatches` and `waitForParseBatch`. To send
one request yourself, call the generated methods directly: `client.parse.createBatch({ files,
config })` and `client.parse.retrieveBatch(id)` (`createExtractBatch` / `retrieveExtractBatch`
for extraction). Each member run also reports its `batchId`.

<br />

## Ask your documents

A repository is a named set of PDF documents you keep and ask questions over. Every answer comes
with its sources: the passages it was written from, with their document and pages.

```ts
import { createReadStream } from 'node:fs';
import { readdir } from 'node:fs/promises';
import { toFile } from '@arina-ai/arina-grid-di';
import { addDocuments, waitForDocuments } from '@arina-ai/arina-grid-di/lib';

// Any File objects. In Node, `toFile` turns a stream or buffer into one: here, every PDF in a folder.
const names = (await readdir('contracts')).filter((n) => n.endsWith('.pdf'));
const files = await Promise.all(names.map((n) => toFile(createReadStream(`contracts/${n}`), n)));

const repository = await client.repositories.create({ name: 'Supplier contracts' });
await addDocuments(client, repository.id, files);

// Documents are processed in the background.
for (const document of await waitForDocuments(client, repository.id, { timeoutMs: 1_800_000 })) {
  if (document.status === 'FAILED') console.log(document.name, document.failureMessage);
}

const answer = await client.repositories.ask(repository.id, {
  question: 'What notice period applies to termination?',
});
console.log(answer.answer);
for (const source of answer.sources) console.log(source.documentName, source.pages, source.passage);
```

`addDocuments` checks the files before anything is sent (PDF only, 15 MB each, one document of each
name) and splits them into as many requests as needed. Each request is taken or refused whole, so
after an error the files of earlier requests are in the repository. `waitForDocuments` returns every
document once each is `PROCESSED` or `FAILED`, and throws `DocumentsTimeoutError` if that takes
longer than `timeoutMs`; pass `onPoll` to follow the progress. To send one request yourself, call
`client.repositories.documents.add(repository.id, { files })`.

With `agent: true` the repository's agent works the question: it searches as often as it needs,
opens documents and quotes them, and `answer.output` holds its answer as an object. It also reads
the earlier turns of a conversation, so follow-up questions work:

```ts
const followUp = await client.repositories.ask(repository.id, {
  question: 'And for the other supplier?',
  agent: true,
  conversationId: answer.conversationId,
});
```

`askStream` gives the same answer as it is written, one typed event at a time:

```ts
const events = await client.repositories.askStream(repository.id, { question: 'Which contracts end in 2027?' });
for await (const event of events) {
  if (event.type === 'delta') process.stdout.write(event.text);
  if (event.type === 'error') console.error(event.code, event.message); // it broke off: not a whole answer
}
```

An answer from the agent can take minutes. Both calls wait up to ten minutes, and are not sent
again after a failure, because each try is worked and counted; a `timeout` or `maxRetries` you set
yourself wins. Node's own `fetch` gives up after five minutes without a reply, so use `askStream`
for the longest questions. A repository or document that is not ready is a `ConflictError` (409)
whose `err.error.detail.code` says why.

<br />

## Errors

Non-success responses throw generated API errors, all subclasses of `APIError`. Each carries
`status`, `headers` and the parsed JSON body as `error`.

```ts
import { APIError, AuthenticationError, PermissionDeniedError } from '@arina-ai/arina-grid-di';

try {
  const extractor = await client.extractors.create({ name: 'Invoices', config: { jsonSchema: { type: 'object' } } });
} catch (err) {
  if (err instanceof AuthenticationError) {
    // 401: the key is missing, unknown, revoked or expired. The body is a bare {"detail": "Unauthorized"}.
  } else if (err instanceof PermissionDeniedError) {
    // 403: the key lacks a scope this operation needs.
    const detail = (err.error as { detail: { code: string; message: string; missing?: string[] } }).detail;
    console.log(detail.code, detail.missing); // 'missing_scope', ['extractors:write']
  } else if (err instanceof APIError) {
    console.log(err.status, err.name, err.error);
  }
  throw err;
}
```

`error.detail` is a string for most refusals, an array of `{loc, msg}` objects for a
request-validation failure (422), and an object `{code, message, ...}` where you are meant to
branch on `code`. A resource that belongs to another organisation is a plain `404`.

Documented error statuses: `400`, `401`, `403`, `404`, `409`, `422`, `503`. A `503` (key check
or run storage unavailable) carries `Retry-After` and is retried automatically; see below.

<br />

## Client Options

Configure the generated client by setting any of these options when you create it.

```ts
import ArinaDocumentIntelligenceAPI from '@arina-ai/arina-grid-di';

const client = new ArinaDocumentIntelligenceAPI({
  timeout: 60000,
  maxRetries: 2,
  logLevel: 'debug',
});
```

| Option | Type | Default | Description |
| --- | --- | --- | --- |
| `apiKey` | `string \| AuthTokenProvider` | `process.env["ARINA_GRID_API_KEY"]` | Credential for the ApiKey scheme, sent as `X-API-Key`. |
| `baseURL` | `string` | `process.env["ARINA_GRID_BASE_URL"]` | Where the service is. Required: there is no default host. |
| `timeout` | `number` | `60000` | Maximum time in milliseconds to wait for a response before aborting a request; questions to a repository wait `600000`. |
| `maxRetries` | `number` | `2` | Number of retries for temporary failures. |
| `defaultHeaders` | `HeadersInit` | - | Headers sent with every request. |
| `defaultQuery` | `Record<string, string \| undefined>` | - | Query parameters sent with every request. |
| `fetchOptions` | `RequestInit` | - | Additional fetch options sent with every request. |
| `fetch` | `Fetch` | - | Custom fetch implementation. |
| `logLevel` | `"off" \| "error" \| "warn" \| "info" \| "debug" \| null` | `process.env["ARINA_GRID_LOG"]` | Controls request and retry debug logging. |
| `logger` | `Logger \| null` | `console` | Custom logger implementation. |

`ARINA_GRID_CUSTOM_HEADERS` (newline-separated `Name: value` lines) adds headers to every
request, like `defaultHeaders`; an explicit `defaultHeaders` wins on a clash.

<br />

## Request Options

| Option | Type | Default | Description |
| --- | --- | --- | --- |
| `headers` | `HeadersInit` | - | Per-request headers. |
| `query` | `Record<string, unknown>` | - | Per-request query parameters. |
| `body` | `unknown` | - | Override the generated request body. |
| `timeout` | `number` | - | Per-request timeout in milliseconds. |
| `maxRetries` | `number` | - | Per-request retry count. |
| `signal` | `AbortSignal` | - | Abort an in-flight request. |
| `fetchOptions` | `RequestInit` | - | Per-request fetch options. |
| `idempotencyKey` | `string` | - | Idempotency key for retry-safe operations. Applies to this request and its retries. |

<br />

## Retries and Timeouts

Generated clients support request timeouts and retry temporary failures such as network errors, 408, 409, 429, and 5xx responses. Retry delays honor `Retry-After` headers when present. Tune the retry and timeout client options shown above, or override them per request.

<br />

## Helpers

- Use `.withResponse()` on any request to inspect both parsed data and the raw `Response` object.
- Every operation returns an `APIPromise`, so you can `await` it directly or chain `.withResponse()`.

<br />

## Logging

- Set `logLevel: "debug"` (or the `ARINA_GRID_LOG` environment variable) to log request URLs, options, response status, response headers, and retry attempts.
- Pass a custom `logger` to route logs into your own observability pipeline.
- Set `logLevel: null` to disable environment-driven logging.

<br />

## Requirements

- Node.js 20+, a modern browser, or any runtime with `fetch` support

<br />

## Contributing

Client code under `src/` (except `src/lib/`) is generated from the API's OpenAPI document; helpers,
tests and release automation are maintained here. See [CONTRIBUTING.md](./CONTRIBUTING.md).
Security reports: [SECURITY.md](./SECURITY.md).

Client generated with Scalar.
