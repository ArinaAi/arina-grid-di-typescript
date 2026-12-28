// Repositories: what adding files and asking send, and what comes back from the two forms of an answer.
import { describe, expect, it } from 'vitest';
import ArinaDocumentIntelligenceAPI, { ConflictError, InternalServerError } from '../src/index';
import type { ExtractorDeleteResponse } from '../src/resources/extractors/extractors';
import { API_KEY, BASE_URL, json, makeClient, type Responder } from './helpers';

const ASK = '/repositories/rep_1/ask';
const SOURCE = {
  id: 1,
  documentId: 'doc_1',
  documentName: 'master_agreement.pdf',
  pages: [7],
  kind: 'text',
  passage: "thirty (30) days' written notice",
  found: null,
  items: null,
  documentRemoved: false,
};
const ENDING = {
  status: 'complete',
  output: null,
  used: [1],
  coverage: null,
  answerId: '8812',
  conversationId: 'conv_1',
};
const ANSWER = { object: 'answer', answer: '30 days.', sources: [SOURCE], ...ENDING };
const EVENTS = [
  { type: 'step', turn: 1, kind: 'thought', text: 'Look in the agreement.' },
  { type: 'sources', sources: [SOURCE] },
  { type: 'delta', text: '30 ' },
  { type: 'delta', text: 'days.' },
  { type: 'done', ...ENDING },
];
const STREAM = EVENTS.map((event) => `event: ${event.type}\ndata: ${JSON.stringify(event)}\n\n`).join('');

const answers: Responder = () => json(200, ANSWER);
const streams: Responder = () =>
  new Response(STREAM, { status: 200, headers: { 'content-type': 'text/event-stream' } });
const pdf = (name: string) => new File(['%PDF-1.4'], name, { type: 'application/pdf' });

/** A client with its own defaults for retries and timeouts; `waits` are the timeouts of its requests. */
function defaultClient(responder: Responder, options: { timeout?: number } = {}) {
  const waits: number[] = [];
  class Watched extends ArinaDocumentIntelligenceAPI {
    override fetchWithTimeout(
      url: string,
      init: RequestInit | undefined,
      ms: number,
      controller: AbortController,
    ) {
      waits.push(ms);
      return super.fetchWithTimeout(url, init, ms, controller);
    }
  }
  const send: typeof fetch = async (input, init) => responder(new Request(input, init));
  return { client: new Watched({ apiKey: API_KEY, baseURL: BASE_URL, fetch: send, ...options }), waits };
}

describe('repositories', () => {
  it('sends the documents as repeated files parts', async () => {
    const added = { object: 'list', data: [{ id: 'doc_1', status: 'PROCESSING' }] };
    const { client, last } = makeClient(() => json(202, added));

    const reply = await client.repositories.documents.add('rep_1', { files: [pdf('a.pdf'), pdf('b.pdf')] });

    const form = await last()!.formData();
    expect([...form.keys()]).toEqual(['files', 'files']);
    expect(form.getAll('files').map((file) => (file as File).name)).toEqual(['a.pdf', 'b.pdf']);
    expect(reply.data[0]?.status).toBe('PROCESSING');
  });

  it('gives the whole answer with its sources', async () => {
    const { client, last } = makeClient(answers);

    const answer = await client.repositories.ask('rep_1', { question: 'Notice?', conversationId: 'conv_1' });

    expect(new URL(last()!.url).pathname).toBe(ASK);
    expect(last()!.headers.get('accept')).toBe('application/json');
    expect(await last()!.json()).toEqual({ question: 'Notice?', conversationId: 'conv_1' });
    expect([answer.answer, answer.used, answer.sources[0]?.pages]).toEqual(['30 days.', [1], [7]]);
  });

  it('gives the events of an answer one by one', async () => {
    const { client, last } = makeClient(streams);
    let text = '';
    const kinds: string[] = [];

    for await (const event of await client.repositories.askStream('rep_1', {
      question: 'Notice?',
      agent: true,
    })) {
      kinds.push(event.type);
      if (event.type === 'delta') text += event.text;
      if (event.type === 'done') expect(event.conversationId).toBe('conv_1');
    }

    expect(new URL(last()!.url).pathname).toBe(ASK);
    expect(last()!.headers.get('accept')).toBe('text/event-stream');
    expect(await last()!.json()).toEqual({ question: 'Notice?', agent: true });
    expect(kinds).toEqual(['step', 'sources', 'delta', 'delta', 'done']);
    expect(text).toBe('30 days.');
  });

  for (const method of ['ask', 'askStream'] as const) {
    it(`${method} is sent once and waits ten minutes`, async () => {
      // Each try of a question is worked and counted again.
      const { client, waits } = defaultClient(() => json(502, { detail: { code: 'answer_failed' } }));
      await expect(client.repositories[method]('rep_1', { question: 'q' })).rejects.toThrow(
        InternalServerError,
      );
      expect(waits).toEqual([600_000]);
    });

    it(`${method} keeps a timeout of the caller`, async () => {
      const responder = method === 'ask' ? answers : streams;
      const { client, waits } = defaultClient(responder, { timeout: 20_000 });
      await client.repositories[method]('rep_1', { question: 'q' });
      await client.repositories[method]('rep_1', { question: 'q' }, { timeout: 30_000 });
      expect(waits).toEqual([20_000, 30_000]);
    });
  }

  it('does not send a final refusal again', async () => {
    const refusal = { detail: { code: 'repository_full', message: 'This repository is full.' } };
    const { client, waits } = defaultClient(() => json(409, refusal, { 'X-Should-Retry': 'false' }));
    await expect(client.repositories.documents.add('rep_1', { files: [pdf('a.pdf')] })).rejects.toThrow(
      ConflictError,
    );
    expect(waits).toHaveLength(1);
  });
});

it('keeps the type name of a permanent delete', () => {
  const reply: ExtractorDeleteResponse.ExtractorDeleteResponseItem = {
    object: 'extractor',
    id: 'ext_1',
    deleted: true,
  };
  expect(reply.deleted).toBe(true);
});
