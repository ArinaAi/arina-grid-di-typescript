// File generated from our OpenAPI spec by Scalar. See README.md for details.

import { APIResource } from '../../resource';
import { APIPromise } from '../../api-promise';
import { Stream } from '../../core/streaming';
import type { RequestOptions } from '../../internal/request-options';
import { buildHeaders } from '../../internal/headers';
import { path as __scalarPath } from '../../internal/utils/path';
import * as DocumentsAPI from './documents';
import {
  Documents,
  type RepositoryDocumentList,
  type RepositoryDocument,
  type DocumentAddParams,
  type DocumentListParams,
  type DocumentDeleteParams,
  type DocumentDownloadParams,
} from './documents';
import * as ConversationsAPI from './conversations';
import {
  Conversations,
  type ConversationList,
  type ConversationTurns,
  type Conversation,
  type ConversationTurn,
  type ConversationListParams,
  type ConversationRetrieveParams,
  type ConversationDeleteParams,
} from './conversations';

export class Repositories extends APIResource {
  documents: DocumentsAPI.Documents = new DocumentsAPI.Documents(this._client);
  conversations: ConversationsAPI.Conversations = new ConversationsAPI.Conversations(this._client);

  /**
   * Create an empty repository. Two can have the same name; the `id` tells them apart. An organisation holds up to 100.
   *
   * Needs the `documents:write` scope.
   *
   * @param {RepositoryCreateParams} params - The parameters to send with the request.
   * @param {RequestOptions} [options] - Options to apply to the request, such as headers and an abort signal.
   * @returns {APIPromise<Repository>} The new repository.
   *
   * @example
   * ```ts
   * const repository = await client.repositories.create({
   *   name: 'Supplier contracts',
   *   description: 'Signed agreements and their amendments',
   * });
   * ```
   */
  create(params: RepositoryCreateParams, options?: RequestOptions): APIPromise<Repository> {
    const { 'X-Api-Version': xAPIVersion, ...body } = params;
    return this._client.post('/repositories', {
      body,
      ...options,
      headers: buildHeaders([
        { ...(xAPIVersion !== undefined ? { 'X-Api-Version': xAPIVersion } : {}) },
        options?.headers,
      ]),
    });
  }

  /**
   * Every repository of your organisation, newest first, each with its document counts. The list comes whole, without pages.
   *
   * Needs the `documents:read` scope.
   *
   * @param {RepositoryListParams} [params] - The parameters to send with the request.
   * @param {RequestOptions} [options] - Options to apply to the request, such as headers and an abort signal.
   * @returns {APIPromise<RepositoryList>} The repositories.
   *
   * @example
   * ```ts
   * const repositories = await client.repositories.list();
   * ```
   */
  list(
    params: RepositoryListParams | null | undefined = {},
    options?: RequestOptions,
  ): APIPromise<RepositoryList> {
    const { 'X-Api-Version': xAPIVersion } = params ?? {};
    return this._client.get('/repositories', {
      ...options,
      headers: buildHeaders([
        { ...(xAPIVersion !== undefined ? { 'X-Api-Version': xAPIVersion } : {}) },
        options?.headers,
      ]),
    });
  }

  /**
   * One repository. `documentCounts` says how many of its documents are still being processed, so one call can tell you when all of them are ready.
   *
   * Needs the `documents:read` scope.
   *
   * @param {string} repositoryID - The repository's `id`, `rep_…`
   * @param {RepositoryRetrieveParams} [params] - The parameters to send with the request.
   * @param {RequestOptions} [options] - Options to apply to the request, such as headers and an abort signal.
   * @returns {APIPromise<Repository>} The repository.
   *
   * @example
   * ```ts
   * const repository = await client.repositories.retrieve('repositoryId');
   * ```
   */
  retrieve(
    repositoryID: string,
    params: RepositoryRetrieveParams | null | undefined = {},
    options?: RequestOptions,
  ): APIPromise<Repository> {
    const { 'X-Api-Version': xAPIVersion } = params ?? {};
    return this._client.get(__scalarPath`/repositories/${repositoryID}`, {
      ...options,
      headers: buildHeaders([
        { ...(xAPIVersion !== undefined ? { 'X-Api-Version': xAPIVersion } : {}) },
        options?.headers,
      ]),
    });
  }

  /**
   * Change its name, its description or both. A field you leave out stays as it is; `description: null` removes the description.
   *
   * Needs the `documents:write` scope.
   *
   * @param {string} repositoryID - The repository's `id`, `rep_…`
   * @param {RepositoryUpdateParams} params - The parameters to send with the request.
   * @param {RequestOptions} [options] - Options to apply to the request, such as headers and an abort signal.
   * @returns {APIPromise<Repository>} The repository as it is now.
   *
   * @example
   * ```ts
   * const repository = await client.repositories.update('repositoryId', {
   *   name: 'Supplier contracts 2026',
   * });
   * ```
   */
  update(
    repositoryID: string,
    params: RepositoryUpdateParams,
    options?: RequestOptions,
  ): APIPromise<Repository> {
    const { 'X-Api-Version': xAPIVersion, ...body } = params;
    return this._client.patch(__scalarPath`/repositories/${repositoryID}`, {
      body,
      ...options,
      headers: buildHeaders([
        { ...(xAPIVersion !== undefined ? { 'X-Api-Version': xAPIVersion } : {}) },
        options?.headers,
      ]),
    });
  }

  /**
   * Delete a repository with its documents and its conversations, for good. After a `502` or `503`, send the request again: it deletes what is left.
   *
   * Needs the `documents:delete` scope.
   *
   * @param {string} repositoryID - The repository's `id`, `rep_…`
   * @param {RepositoryDeleteParams} [params] - The parameters to send with the request.
   * @param {RequestOptions} [options] - Options to apply to the request, such as headers and an abort signal.
   * @returns Deleted.
   *
   * @example
   * ```ts
   * await client.repositories.delete('repositoryId');
   * ```
   */
  delete(
    repositoryID: string,
    params: RepositoryDeleteParams | null | undefined = {},
    options?: RequestOptions,
  ): APIPromise<void> {
    const { 'X-Api-Version': xAPIVersion } = params ?? {};
    return this._client.delete(__scalarPath`/repositories/${repositoryID}`, {
      ...options,
      headers: buildHeaders([
        { Accept: '*/*', ...(xAPIVersion !== undefined ? { 'X-Api-Version': xAPIVersion } : {}) },
        options?.headers,
      ]),
    });
  }

  /**
   * Answer a question from the repository's `PROCESSED` documents, or from the ones in `documentIds`, up to 20. The answer is one JSON object.
   *
   * A JSON answer sends nothing until it is whole. Most take seconds; one from the agent can take minutes, so give your client a timeout of 600 seconds. When the documents do not answer the question, the answer says so.
   *
   * **Ask your documents**, in the introduction, explains the agent, the events and follow-up questions.
   *
   * Needs the `ask` scope.
   *
   * @param {string} repositoryID - The repository's `id`, `rep_…`
   * @param {RepositoryAskParams} params - The parameters to send with the request.
   * @param {RequestOptions} [options] - Options to apply to the request, such as headers and an abort signal.
   * @returns {APIPromise<Answer>} The answer, with its sources.
   *
   * @example
   * ```ts
   * const answer = await client.repositories.ask('repositoryId', {
   *   question: 'What notice period applies to termination?',
   * });
   * ```
   */
  ask(repositoryID: string, params: RepositoryAskParams, options?: RequestOptions): APIPromise<Answer> {
    const { 'X-Api-Version': xAPIVersion, ...body } = params;
    return this._client.post(__scalarPath`/repositories/${repositoryID}/ask`, {
      body,
      maxRetries: (this._client as any)._options.maxRetries ?? 0,
      timeout: (this._client as any)._options.timeout ?? 600_000,
      ...options,
      headers: buildHeaders([
        { ...(xAPIVersion !== undefined ? { 'X-Api-Version': xAPIVersion } : {}) },
        options?.headers,
      ]),
    });
  }

  /**
   * The same question and answer, sent as it is written: `step` events while the agent works, then `sources`, the text in `delta` pieces, and `done`. An `error` event means the answer broke off.
   *
   * Needs the `ask` scope.
   *
   * @param {string} repositoryID - The repository's `id`, `rep_…`
   * @param {RepositoryAskStreamParams} params - The parameters to send with the request.
   * @param {RequestOptions} [options] - Options to apply to the request, such as headers and an abort signal.
   * @returns {APIPromise<Stream<AnswerEvent>>} The events of the answer.
   *
   * @example
   * ```ts
   * const stream = await client.repositories.askStream('repositoryId', {
   *   question: 'What notice period applies to termination?',
   * });
   *
   * for await (const answerEvent of stream) {
   *   console.log(answerEvent);
   * }
   * ```
   */
  askStream(
    repositoryID: string,
    params: RepositoryAskStreamParams,
    options?: RequestOptions,
  ): APIPromise<Stream<AnswerEvent>> {
    const { 'X-Api-Version': xAPIVersion, ...body } = params;
    return this._client.post(__scalarPath`/repositories/${repositoryID}/ask#stream`, {
      body,
      maxRetries: (this._client as any)._options.maxRetries ?? 0,
      timeout: (this._client as any)._options.timeout ?? 600_000,
      ...options,
      headers: buildHeaders([
        {
          Accept: 'text/event-stream',
          ...(xAPIVersion !== undefined ? { 'X-Api-Version': xAPIVersion } : {}),
        },
        options?.headers,
      ]),
      stream: true,
    });
  }
}

/**
 * A repository with its document counts.
 */
export interface Repository {
  object: string;
  /**
   * Repository identifier, prefixed 'rep_'
   */
  id: string;
  name: string;
  description: string | null;
  /**
   * infinite: kept until you delete it; open string
   */
  retention: string;
  /**
   * How many of a repository's documents are in each state.
   */
  documentCounts: DocumentCounts;
  /**
   * RFC 3339 UTC
   */
  createdAt: string;
  /**
   * RFC 3339 UTC
   */
  updatedAt: string;
}

/**
 * ``GET /repositories`` response.
 */
export interface RepositoryList {
  object: string;
  data: Array<Repository>;
}

/**
 * ``POST /repositories/{id}/ask``: the answer in one piece.
 */
export interface Answer {
  object: string;
  /**
   * Its id in the conversation; null when it was not saved
   */
  answerId: string | null;
  /**
   * The conversation the question went into; null when there is none
   */
  conversationId: string | null;
  /**
   * complete; open string
   */
  status: string;
  /**
   * The answer as Markdown text. For a form that has no text `answer` of its own, the object in `output` written as JSON.
   */
  answer: string;
  /**
   * With `agent`, the answer as an object, in the form the question gave. When it gave none: `{answer, differs, statements: [{says, document, page, quote}]}`, `differs` true when the documents give different versions. Wherever it names a `document` and a `quote`, `found` and `source` (the id in `sources`) are set and `page` is corrected; only those quotes are checked and listed in `sources`. Null for a quick answer.
   */
  output: Record<string, unknown> | null;
  /**
   * Every passage the answer was written from, `used` naming the ones it rests on. With `agent`, every passage it quotes, `found` saying whether it was confirmed.
   */
  sources: Array<AnswerSource>;
  /**
   * Ids of the sources the answer used; empty for none, null when not known. With `agent`, of every quote, also one whose `found` is not_found.
   */
  used: Array<number> | null;
  /**
   * With `agent`; null otherwise
   */
  coverage: AnswerCoverage | null;
}

/**
 * The data of one event. `type` is the event's name. An answer is any `step` events, `sources`, `delta` events, then `done`. An `error` can end it at any point. Ignore types and fields you do not know.
 */
export type AnswerEvent =
  | AnswerEvent.AnswerStepEvent
  | AnswerEvent.AnswerSourcesEvent
  | AnswerEvent.AnswerDeltaEvent
  | AnswerEvent.AnswerDoneEvent
  | AnswerEvent.AnswerErrorEvent;

export namespace AnswerEvent {
  export interface AnswerStepEvent {
    type: 'step';
    /**
     * Counts the agent's replies, from 1; 0 on a retry, after which the count starts again
     */
    turn: number;
    /**
     * thought (`text`), call (`id`, `tool`: it uses one), result (`id`, `tool`, `seconds`: what it gave) or retry (it starts again); open string
     */
    kind: string;
    /**
     * What it thought, in its own words
     */
    text?: string;
    tool?: string;
    /**
     * The same on a call and its result
     */
    id?: string;
    seconds?: number;
    [k: string]: unknown;
  }

  export interface AnswerSourcesEvent {
    type: 'sources';
    /**
     * Every passage the answer was written from, `used` naming the ones it rests on. With `agent`, every passage it quotes, `found` saying whether it was confirmed.
     */
    sources: Array<AnswerSource>;
  }

  export interface AnswerDeltaEvent {
    type: 'delta';
    text: string;
  }

  export interface AnswerDoneEvent {
    type: 'done';
    /**
     * complete; open string
     */
    status: string;
    /**
     * With `agent`, the answer as an object, in the form the question gave. When it gave none: `{answer, differs, statements: [{says, document, page, quote}]}`, `differs` true when the documents give different versions. Wherever it names a `document` and a `quote`, `found` and `source` (the id in `sources`) are set and `page` is corrected; only those quotes are checked and listed in `sources`. Null for a quick answer.
     */
    output: Record<string, unknown> | null;
    /**
     * Ids of the sources the answer used; empty for none, null when not known. With `agent`, of every quote, also one whose `found` is not_found.
     */
    used: Array<number> | null;
    /**
     * With `agent`; null otherwise
     */
    coverage: AnswerCoverage | null;
    /**
     * Its id in the conversation; null when it was not saved
     */
    answerId: string | null;
    /**
     * The conversation the question went into; null when there is none
     */
    conversationId: string | null;
  }

  export interface AnswerErrorEvent {
    type: 'error';
    /**
     * answer_cut_short or answer_empty; open string
     */
    code: string;
    message: string;
    /**
     * Its id in the conversation; null when it was not saved
     */
    answerId: string | null;
    /**
     * The conversation the question went into; null when there is none
     */
    conversationId: string | null;
  }
}

/**
 * How many of a repository's documents are in each state.
 */
export interface DocumentCounts {
  total: number;
  processing: number;
  processed: number;
  failed: number;
}

/**
 * One passage given with an answer: the same in an answer, its events and a conversation.
 */
export interface AnswerSource {
  /**
   * Its number within the answer, as `used` names it
   */
  id: number;
  /**
   * Null when the name is not that of a document the question was asked on
   */
  documentId: string | null;
  documentName: string;
  /**
   * Where it stands, or for words that were not found where the agent said; empty when the page is not known
   */
  pages: Array<number>;
  /**
   * text, table, figure or page; open string
   */
  kind: string;
  /**
   * The words themselves, a table's rows as text, as a rule CSV; a long passage ends in `[truncated]`. Null when no text is held for it.
   */
  passage: string | null;
  /**
   * Whether the words an agent quoted were found in the document, capitals, spacing and quote marks aside: page (on the page it named), other_page (on the page in `pages` instead), loosely (only the letters and digits agree) or not_found (they could not be confirmed); open string. Null for a passage taken from the document itself.
   */
  found: string | null;
  /**
   * For an answer that is a list, the numbers of the items it supports
   */
  items: Array<number> | null;
  /**
   * Whether the document has since been deleted from the repository
   */
  documentRemoved: boolean;
}

/**
 * How far the repository's agent looked.
 */
export interface AnswerCoverage {
  /**
   * Documents the question could be answered from
   */
  documents: number;
  /**
   * How many of them the agent looked into
   */
  checked: number;
}

/**
 * Something the repository's agent did, only with `agent: true`. For showing its progress: each `kind` has only the fields named with it, and fields not listed here, such as a call's `arguments`, may change.
 */
export interface AnswerStepEvent {
  type: 'step';
  /**
   * Counts the agent's replies, from 1; 0 on a retry, after which the count starts again
   */
  turn: number;
  /**
   * thought (`text`), call (`id`, `tool`: it uses one), result (`id`, `tool`, `seconds`: what it gave) or retry (it starts again); open string
   */
  kind: string;
  /**
   * What it thought, in its own words
   */
  text?: string;
  tool?: string;
  /**
   * The same on a call and its result
   */
  id?: string;
  seconds?: number;
  [k: string]: unknown;
}

/**
 * The passages of the answer, once, before its text.
 */
export interface AnswerSourcesEvent {
  type: 'sources';
  /**
   * Every passage the answer was written from, `used` naming the ones it rests on. With `agent`, every passage it quotes, `found` saying whether it was confirmed.
   */
  sources: Array<AnswerSource>;
}

/**
 * The next piece of the answer's text.
 */
export interface AnswerDeltaEvent {
  type: 'delta';
  text: string;
}

/**
 * The answer is complete. The fields are those of the JSON answer.
 */
export interface AnswerDoneEvent {
  type: 'done';
  /**
   * complete; open string
   */
  status: string;
  /**
   * With `agent`, the answer as an object, in the form the question gave. When it gave none: `{answer, differs, statements: [{says, document, page, quote}]}`, `differs` true when the documents give different versions. Wherever it names a `document` and a `quote`, `found` and `source` (the id in `sources`) are set and `page` is corrected; only those quotes are checked and listed in `sources`. Null for a quick answer.
   */
  output: Record<string, unknown> | null;
  /**
   * Ids of the sources the answer used; empty for none, null when not known. With `agent`, of every quote, also one whose `found` is not_found.
   */
  used: Array<number> | null;
  /**
   * With `agent`; null otherwise
   */
  coverage: AnswerCoverage | null;
  /**
   * Its id in the conversation; null when it was not saved
   */
  answerId: string | null;
  /**
   * The conversation the question went into; null when there is none
   */
  conversationId: string | null;
}

/**
 * The answer broke off; the text so far is not a whole answer.
 */
export interface AnswerErrorEvent {
  type: 'error';
  /**
   * answer_cut_short or answer_empty; open string
   */
  code: string;
  message: string;
  /**
   * Its id in the conversation; null when it was not saved
   */
  answerId: string | null;
  /**
   * The conversation the question went into; null when there is none
   */
  conversationId: string | null;
}

export interface RepositoryCreateParams {
  /**
   * Header param: Contract version. Currently only `2026-09-05`. Omit to get the current version. An unsupported value is rejected with 400.
   */
  'X-Api-Version'?: string;
  /**
   * Body param: What to call it
   * @minLength 1
   * @maxLength 120
   */
  name: string;
  /**
   * Body param: What it holds, for your own use
   * @maxLength 2000
   */
  description?: string | null;
}

export interface RepositoryListParams {
  /**
   * Contract version. Currently only `2026-09-05`. Omit to get the current version. An unsupported value is rejected with 400.
   */
  'X-Api-Version'?: string;
}

export interface RepositoryRetrieveParams {
  /**
   * Contract version. Currently only `2026-09-05`. Omit to get the current version. An unsupported value is rejected with 400.
   */
  'X-Api-Version'?: string;
}

export interface RepositoryUpdateParams {
  /**
   * Header param: Contract version. Currently only `2026-09-05`. Omit to get the current version. An unsupported value is rejected with 400.
   */
  'X-Api-Version'?: string;
  /**
   * Body param: What to call it
   * @minLength 1
   * @maxLength 120
   */
  name?: string;
  /**
   * Body param: What it holds, for your own use
   * @maxLength 2000
   */
  description?: string | null;
}

export interface RepositoryDeleteParams {
  /**
   * Contract version. Currently only `2026-09-05`. Omit to get the current version. An unsupported value is rejected with 400.
   */
  'X-Api-Version'?: string;
}

export interface RepositoryAskParams {
  /**
   * Header param: Contract version. Currently only `2026-09-05`. Omit to get the current version. An unsupported value is rejected with 400.
   */
  'X-Api-Version'?: string;
  /**
   * Body param: What to ask, in plain words
   * @minLength 1
   * @maxLength 2000
   */
  question: string;
  /**
   * Body param: Answer only from these documents of the repository. Absent means every processed document.
   * @minItems 1
   * @maxItems 20
   */
  documentIds?: Array<string> | null;
  /**
   * Body param: Keep the question in this conversation. With `agent` its last six complete turns are read with the question; without it the question is answered on its own. Absent starts a new conversation; the answer carries its id.
   * @format uuid
   */
  conversationId?: string | null;
  /**
   * Body param: Your own id for the person asking, when several people ask through your application. Each has their own conversations; send the same id to continue, list, read or delete them.
   * @minLength 1
   * @maxLength 128
   * @pattern ^[!-~]+$
   */
  endUserId?: string | null;
  /**
   * Body param: Have the repository's agent answer the question: it sees what the documents are, searches, opens the ones that matter and gives the exact words it rests on. The answer also comes as an object, in `output`; a form for it can be given in the question. In the event stream each step comes as a `step` event before the sources.
   */
  agent?: boolean | null;
}

export interface RepositoryAskStreamParams {
  /**
   * Header param: Contract version. Currently only `2026-09-05`. Omit to get the current version. An unsupported value is rejected with 400.
   */
  'X-Api-Version'?: string;
  /**
   * Body param: What to ask, in plain words
   * @minLength 1
   * @maxLength 2000
   */
  question: string;
  /**
   * Body param: Answer only from these documents of the repository. Absent means every processed document.
   * @minItems 1
   * @maxItems 20
   */
  documentIds?: Array<string> | null;
  /**
   * Body param: Keep the question in this conversation. With `agent` its last six complete turns are read with the question; without it the question is answered on its own. Absent starts a new conversation; the answer carries its id.
   * @format uuid
   */
  conversationId?: string | null;
  /**
   * Body param: Your own id for the person asking, when several people ask through your application. Each has their own conversations; send the same id to continue, list, read or delete them.
   * @minLength 1
   * @maxLength 128
   * @pattern ^[!-~]+$
   */
  endUserId?: string | null;
  /**
   * Body param: Have the repository's agent answer the question: it sees what the documents are, searches, opens the ones that matter and gives the exact words it rests on. The answer also comes as an object, in `output`; a form for it can be given in the question. In the event stream each step comes as a `step` event before the sources.
   */
  agent?: boolean | null;
}
Repositories.Documents = Documents;
Repositories.Conversations = Conversations;

export declare namespace Repositories {
  export {
    type Repository as Repository,
    type RepositoryList as RepositoryList,
    type Answer as Answer,
    type AnswerEvent as AnswerEvent,
    type DocumentCounts as DocumentCounts,
    type AnswerSource as AnswerSource,
    type AnswerCoverage as AnswerCoverage,
    type AnswerStepEvent as AnswerStepEvent,
    type AnswerSourcesEvent as AnswerSourcesEvent,
    type AnswerDeltaEvent as AnswerDeltaEvent,
    type AnswerDoneEvent as AnswerDoneEvent,
    type AnswerErrorEvent as AnswerErrorEvent,
    type RepositoryCreateParams as RepositoryCreateParams,
    type RepositoryListParams as RepositoryListParams,
    type RepositoryRetrieveParams as RepositoryRetrieveParams,
    type RepositoryUpdateParams as RepositoryUpdateParams,
    type RepositoryDeleteParams as RepositoryDeleteParams,
    type RepositoryAskParams as RepositoryAskParams,
    type RepositoryAskStreamParams as RepositoryAskStreamParams,
  };

  export {
    Documents as Documents,
    type RepositoryDocumentList as RepositoryDocumentList,
    type RepositoryDocument as RepositoryDocument,
    type DocumentAddParams as DocumentAddParams,
    type DocumentListParams as DocumentListParams,
    type DocumentDeleteParams as DocumentDeleteParams,
    type DocumentDownloadParams as DocumentDownloadParams,
  };

  export {
    Conversations as Conversations,
    type ConversationList as ConversationList,
    type ConversationTurns as ConversationTurns,
    type Conversation as Conversation,
    type ConversationTurn as ConversationTurn,
    type ConversationListParams as ConversationListParams,
    type ConversationRetrieveParams as ConversationRetrieveParams,
    type ConversationDeleteParams as ConversationDeleteParams,
  };
}
