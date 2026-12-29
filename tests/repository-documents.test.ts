// Repository document helpers in src/lib: adding many documents and waiting for them.
import { describe, expect, it } from 'vitest';
import { ConflictError } from '../src/index';
import {
  addDocuments,
  DocumentsTimeoutError,
  MAX_BATCH_FILES,
  MAX_FILE_BYTES,
  waitForDocuments,
} from '../src/lib';
import { json, makeClient } from './helpers';

const FAST = { intervalMs: 1, maxIntervalMs: 2 };
const PATH = '/repositories/rep_1/documents';
const pdf = (name: string) => new File([`%PDF ${name}`], name, { type: 'application/pdf' });

/** The API's list of documents, given as `[name, status]`. */
function listing(...documents: [string, string][]) {
  return json(200, {
    object: 'list',
    data: documents.map(([name, status]) => ({
      object: 'repository_document',
      id: `doc_${name}`,
      repositoryId: 'rep_1',
      name,
      status,
      failureMessage: status === 'FAILED' ? 'no pages' : null,
      createdAt: null,
      updatedAt: null,
    })),
  });
}

/** Answer successive polls; the last answer repeats forever. */
function polls(...answers: [string, string][][]) {
  let i = 0;
  return () => listing(...(answers[Math.min(i++, answers.length - 1)] ?? []));
}

/** A client whose repository takes what it is sent and names it back, with the names of each request. */
function adding() {
  const sent: string[][] = [];
  const { client, requests } = makeClient(async (request) => {
    const names = (await request.formData()).getAll('files').map((file) => (file as File).name);
    sent.push(names);
    return listing(...names.map((name): [string, string] => [name, 'PROCESSING']));
  });
  return { client, requests, sent };
}

describe('addDocuments', () => {
  it('adds the files in one request and returns the documents', async () => {
    const { client, requests, sent } = adding();
    const added = await addDocuments(client, 'rep_1', [pdf('b.pdf'), pdf('a.PDF')]);
    expect(added.map((document) => [document.name, document.status])).toEqual([
      ['b.pdf', 'PROCESSING'],
      ['a.PDF', 'PROCESSING'],
    ]);
    expect(sent).toEqual([['b.pdf', 'a.PDF']]);
    expect(requests.map((r) => [r.method, new URL(r.url).pathname])).toEqual([['POST', PATH]]);
  });

  it('splits what one request cannot hold', async () => {
    const { client, sent } = adding();
    const files = Array.from({ length: MAX_BATCH_FILES + 1 }, (_, i) => pdf(`${i}.pdf`));
    const added = await addDocuments(client, 'rep_1', files);
    expect(sent.map((names) => names.length)).toEqual([MAX_BATCH_FILES, 1]);
    expect(added.map((document) => document.name)).toEqual(files.map((file) => file.name));
  });

  it.each([
    [
      'another type',
      [pdf('a.pdf'), pdf('scan.png')],
      "scan.png: unsupported type '.png'; the API takes .pdf",
    ],
    ['a name twice', [pdf('a.pdf'), pdf('b.pdf'), pdf('a.pdf')], 'given more than once: a.pdf'],
    ['nothing', [], 'no documents'],
    [
      'a file over the limit',
      [pdf('a.pdf'), Object.defineProperty(pdf('big.pdf'), 'size', { value: MAX_FILE_BYTES + 1 })],
      'big.pdf: 15.0 MB exceeds the 15 MB limit per file',
    ],
  ])('sends nothing when given %s', async (_case, files, said) => {
    const { client, requests } = adding();
    await expect(addDocuments(client, 'rep_1', files)).rejects.toThrow(said);
    expect(requests).toHaveLength(0);
  });

  it("throws the repository's refusal", async () => {
    const { client } = makeClient(() =>
      json(409, { detail: { code: 'duplicate_document', names: ['a.pdf'] } }),
    );
    await expect(addDocuments(client, 'rep_1', [pdf('a.pdf')])).rejects.toBeInstanceOf(ConflictError);
  });
});

describe('waitForDocuments', () => {
  it('returns every document once none is processing', async () => {
    const { client, requests } = makeClient(
      polls(
        [
          ['a.pdf', 'PROCESSING'],
          ['b.pdf', 'PROCESSING'],
        ],
        [
          ['a.pdf', 'PROCESSED'],
          ['b.pdf', 'FAILED'],
        ],
      ),
    );
    const seen: string[][] = [];
    const documents = await waitForDocuments(client, 'rep_1', {
      timeoutMs: 5_000,
      onPoll: (polled) => seen.push(polled.map((document) => document.status)),
      ...FAST,
    });
    expect(documents.map((d) => [d.name, d.status, d.failureMessage])).toEqual([
      ['a.pdf', 'PROCESSED', null],
      ['b.pdf', 'FAILED', 'no pages'],
    ]);
    expect(seen).toEqual([
      ['PROCESSING', 'PROCESSING'],
      ['PROCESSED', 'FAILED'],
    ]);
    expect(requests.map((r) => [r.method, new URL(r.url).pathname])).toEqual([
      ['GET', PATH],
      ['GET', PATH],
    ]);
  });

  it('takes a status it does not know as still going', async () => {
    const { client, requests } = makeClient(polls([['a.pdf', 'QUEUED']], [['a.pdf', 'PROCESSED']]));
    await waitForDocuments(client, 'rep_1', { timeoutMs: 5_000, ...FAST });
    expect(requests).toHaveLength(2);
  });

  it('has nothing to wait for in an empty repository', async () => {
    const { client, requests } = makeClient(polls([]));
    expect(await waitForDocuments(client, 'rep_1')).toEqual([]);
    expect(requests).toHaveLength(1);
  });

  it('throws DocumentsTimeoutError with the documents', async () => {
    const { client } = makeClient(
      polls([
        ['a.pdf', 'PROCESSED'],
        ['b.pdf', 'PROCESSING'],
      ]),
    );
    const error = await waitForDocuments(client, 'rep_1', { timeoutMs: 10, ...FAST }).catch((e) => e);
    expect(error).toBeInstanceOf(DocumentsTimeoutError);
    expect(error.message).toContain('1 of 2 documents not processed after 10ms');
    expect(error.documents).toHaveLength(2);
  });
});
