// File generated from our OpenAPI spec by Scalar. See README.md for details.

import { APIResource } from '../../resource';
import { APIPromise } from '../../api-promise';
import type { RequestOptions } from '../../internal/request-options';
import { buildHeaders } from '../../internal/headers';
import { path as __scalarPath } from '../../internal/utils/path';
import type * as RepositoriesAPI from './repositories';

export class Conversations extends APIResource {
  /**
   * Your conversations in a repository, the most recently used first. They belong to the API key that asked: another key does not see them.
   *
   * Needs the `ask` scope.
   *
   * @param {string} repositoryID - The repository's `id`, `rep_…`
   * @param {ConversationListParams} [params] - The parameters to send with the request.
   * @param {RequestOptions} [options] - Options to apply to the request, such as headers and an abort signal.
   * @returns {APIPromise<ConversationList>} The conversations.
   *
   * @example
   * ```ts
   * const conversations = await client.repositories.conversations.list('repositoryId', {
   *   limit: 20,
   * });
   * ```
   */
  list(
    repositoryID: string,
    params: ConversationListParams | null | undefined = {},
    options?: RequestOptions,
  ): APIPromise<ConversationList> {
    const { 'X-Api-Version': xAPIVersion, ...query } = params ?? {};
    return this._client.get(__scalarPath`/repositories/${repositoryID}/conversations`, {
      query,
      ...options,
      headers: buildHeaders([
        { ...(xAPIVersion !== undefined ? { 'X-Api-Version': xAPIVersion } : {}) },
        options?.headers,
      ]),
    });
  }

  /**
   * The questions and answers of a conversation, each answer with its sources. The first page holds the latest ones, and `nextBefore` leads to the page before it; within a page the oldest comes first. An answer from the agent is kept as its text, without `output`.
   *
   * Needs the `ask` scope.
   *
   * @param {string} conversationID - The conversation's `id`, a UUID
   * @param {ConversationRetrieveParams} params - The parameters to send with the request.
   * @param {RequestOptions} [options] - Options to apply to the request, such as headers and an abort signal.
   * @returns {APIPromise<ConversationTurns>} The conversation.
   *
   * @example
   * ```ts
   * const conversationTurns = await client.repositories.conversations.retrieve('conversationId', {
   *   repository_id: 'repositoryId',
   *   limit: 50,
   * });
   * ```
   */
  retrieve(
    conversationID: string,
    params: ConversationRetrieveParams,
    options?: RequestOptions,
  ): APIPromise<ConversationTurns> {
    const { repository_id, 'X-Api-Version': xAPIVersion, ...query } = params;
    return this._client.get(__scalarPath`/repositories/${repository_id}/conversations/${conversationID}`, {
      query,
      ...options,
      headers: buildHeaders([
        { ...(xAPIVersion !== undefined ? { 'X-Api-Version': xAPIVersion } : {}) },
        options?.headers,
      ]),
    });
  }

  /**
   * Delete a conversation with its questions and answers, for good. The documents stay.
   *
   * Needs the `ask` scope.
   *
   * @param {string} conversationID - The conversation's `id`, a UUID
   * @param {ConversationDeleteParams} params - The parameters to send with the request.
   * @param {RequestOptions} [options] - Options to apply to the request, such as headers and an abort signal.
   * @returns Deleted.
   *
   * @example
   * ```ts
   * await client.repositories.conversations.delete('conversationId', {
   *   repository_id: 'repositoryId',
   * });
   * ```
   */
  delete(
    conversationID: string,
    params: ConversationDeleteParams,
    options?: RequestOptions,
  ): APIPromise<void> {
    const { repository_id, endUserId, 'X-Api-Version': xAPIVersion } = params;
    return this._client.delete(__scalarPath`/repositories/${repository_id}/conversations/${conversationID}`, {
      query: { endUserId },
      ...options,
      headers: buildHeaders([
        { Accept: '*/*', ...(xAPIVersion !== undefined ? { 'X-Api-Version': xAPIVersion } : {}) },
        options?.headers,
      ]),
    });
  }
}

/**
 * ``GET /repositories/{id}/conversations``: newest activity first.
 */
export interface ConversationList {
  object: string;
  data: Array<Conversation>;
  /**
   * `before` for the next page, or null
   */
  nextBefore: string | null;
}

/**
 * ``GET /repositories/{id}/conversations/{conversationId}``: its turns, oldest first.
 */
export interface ConversationTurns {
  object: string;
  id: string;
  turns: Array<ConversationTurn>;
  /**
   * `before` for older turns, or null
   */
  nextBefore: string | null;
}

/**
 * One of the caller's conversations in a repository.
 */
export interface Conversation {
  object: string;
  id: string;
  /**
   * The first question, shortened
   */
  title: string;
  /**
   * RFC 3339 UTC
   */
  createdAt: string;
  /**
   * RFC 3339 UTC; when its last answer was kept
   */
  updatedAt: string;
  /**
   * The documents its first question was asked on; null for all
   */
  documentIds: Array<string> | null;
}

/**
 * One question and its answer, as kept when the answer ended.
 */
export interface ConversationTurn {
  answerId: string;
  question: string;
  answer: string;
  /**
   * complete, cut_short (it broke off or had no text) or stopped (the event stream was closed before its end; `answer` is the text so far); open string
   */
  status: string | null;
  /**
   * RFC 3339 UTC
   */
  askedAt: string | null;
  /**
   * RFC 3339 UTC
   */
  answeredAt: string | null;
  /**
   * The documents asked; null for all
   */
  documentIds: Array<string> | null;
  sources: Array<RepositoriesAPI.AnswerSource>;
  /**
   * Ids of the sources the answer used; empty for none, null when not known
   */
  used: Array<number> | null;
}

export interface ConversationListParams {
  /**
   * Query param: How many to return
   * @default 20
   * @minimum 1
   * @maximum 100
   */
  limit?: number;
  /**
   * Query param: For the next page: the `nextBefore` of the one you have, as it came
   */
  before?: string;
  /**
   * Query param: Your own id for one of your users, as sent with the questions: lists that person's conversations. Without it, the ones asked without it.
   * @minLength 1
   * @maxLength 128
   * @pattern ^[!-~]+$
   */
  endUserId?: string;
  /**
   * Header param: Contract version. Currently only `2026-09-05`. Omit to get the current version. An unsupported value is rejected with 400.
   */
  'X-Api-Version'?: string;
}

export interface ConversationRetrieveParams {
  /**
   * Path param: The repository's `id`, `rep_…`
   */
  repository_id: string;
  /**
   * Query param: How many to return
   * @default 50
   * @minimum 1
   * @maximum 100
   */
  limit?: number;
  /**
   * Query param: For the next page: the `nextBefore` of the one you have, as it came
   */
  before?: string;
  /**
   * Query param: The `endUserId` it was started with, if any
   * @minLength 1
   * @maxLength 128
   * @pattern ^[!-~]+$
   */
  endUserId?: string;
  /**
   * Header param: Contract version. Currently only `2026-09-05`. Omit to get the current version. An unsupported value is rejected with 400.
   */
  'X-Api-Version'?: string;
}

export interface ConversationDeleteParams {
  /**
   * Path param: The repository's `id`, `rep_…`
   */
  repository_id: string;
  /**
   * Query param: The `endUserId` it was started with, if any
   * @minLength 1
   * @maxLength 128
   * @pattern ^[!-~]+$
   */
  endUserId?: string;
  /**
   * Header param: Contract version. Currently only `2026-09-05`. Omit to get the current version. An unsupported value is rejected with 400.
   */
  'X-Api-Version'?: string;
}
export declare namespace Conversations {
  export {
    type ConversationList as ConversationList,
    type ConversationTurns as ConversationTurns,
    type Conversation as Conversation,
    type ConversationTurn as ConversationTurn,
    type ConversationListParams as ConversationListParams,
    type ConversationRetrieveParams as ConversationRetrieveParams,
    type ConversationDeleteParams as ConversationDeleteParams,
  };
}
