// Hand-written: not touched by scripts/import_sdk.py.
//
// A repository's documents: add many at once within the request limits, and wait until they are processed.

import type { ArinaDocumentIntelligenceAPI } from '../client';
import type { RepositoryDocument } from '../resources/repositories/documents';
import { type BatchDocument, planRequests, withBatchTiming } from './batches';
import { type PollOptions, poll } from './polling';

/** What a repository keeps, by file suffix. */
const TYPES: ReadonlySet<string> = new Set(['.pdf']);

/** Statuses after which a document no longer changes. */
const FINISHED: ReadonlySet<string> = new Set(['PROCESSED', 'FAILED']);

export interface DocumentsWaitOptions extends PollOptions {
  /** Called with the documents after every poll, for progress. */
  onPoll?: (documents: RepositoryDocument[]) => void;
}

/** Some documents were not processed within `timeoutMs`. They keep going server-side. */
export class DocumentsTimeoutError extends Error {
  constructor(
    public readonly documents: RepositoryDocument[],
    public readonly timeoutMs: number,
  ) {
    const waiting = documents.filter((document) => !FINISHED.has(document.status)).length;
    super(
      `${waiting} of ${documents.length} documents not processed after ${timeoutMs}ms; they keep going server-side`,
    );
    this.name = 'DocumentsTimeoutError';
  }
}

/** The requests to send. A repository holds one document of each name, so a name may come only once. */
function planDocuments(documents: Iterable<BatchDocument>): BatchDocument[][] {
  const groups = planRequests(documents, TYPES);
  const names = groups.flat().map((document) => document.name);
  const repeated = new Set(names.filter((name, index) => names.indexOf(name) !== index));
  if (repeated.size > 0) {
    throw new TypeError(
      `a repository holds one document of each name; given more than once: ${[...repeated].sort().join(', ')}`,
    );
  }
  return groups;
}

/**
 * `POST /repositories/{repositoryId}/documents`, once per group of files that fits the limits; the
 * documents added, in order. They are processed in the background: {@link waitForDocuments}.
 *
 * `documents` are `File`s (in Node: `await toFile(fs.createReadStream(path), basename(path))`). Every
 * one is checked before anything is sent: `TypeError` names one that is not a PDF or shares its name
 * with another, `RangeError` one that is too large. Each request is taken or refused whole, so after
 * an error the documents of the requests before it are in the repository.
 */
export async function addDocuments(
  client: ArinaDocumentIntelligenceAPI,
  repositoryId: string,
  documents: Iterable<BatchDocument>,
): Promise<RepositoryDocument[]> {
  const added: RepositoryDocument[] = [];
  for (const files of planDocuments(documents)) {
    added.push(...(await client.repositories.documents.add(repositoryId, { files })).data);
  }
  return added;
}

/**
 * Poll `GET /repositories/{repositoryId}/documents` until each is PROCESSED or FAILED and return them
 * all. A FAILED document is not thrown; its `failureMessage` says why.
 */
export function waitForDocuments(
  client: ArinaDocumentIntelligenceAPI,
  repositoryId: string,
  options: DocumentsWaitOptions = {},
): Promise<RepositoryDocument[]> {
  const { onPoll, ...timing } = options;
  return poll(
    async () => (await client.repositories.documents.list(repositoryId)).data,
    withBatchTiming(timing),
    (documents) => {
      onPoll?.(documents);
      return documents.every((document) => FINISHED.has(document.status)) ? documents : undefined;
    },
    (documents, timeoutMs) => new DocumentsTimeoutError(documents, timeoutMs),
  );
}
