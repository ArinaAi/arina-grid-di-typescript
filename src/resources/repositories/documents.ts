// File generated from our OpenAPI spec by Scalar. See README.md for details.

import { APIResource } from '../../resource';
import { APIPromise } from '../../api-promise';
import type { RequestOptions } from '../../internal/request-options';
import { buildHeaders } from '../../internal/headers';
import { multipartFormRequestOptions } from '../../internal/uploads';
import { path as __scalarPath } from '../../internal/utils/path';
import type { Uploadable } from '../../core/uploads';

export class Documents extends APIResource {
  /**
   * Add files to a repository; they are processed in the background. The request is checked whole: one file of the wrong type or size, or with a name the repository already holds, refuses all of it and is named. The response lists the documents you added, not the ones already there. Poll `GET /repositories/{id}/documents` until none is `PROCESSING`.
   *
   * A repository holds up to 500 documents, each under its own name.
   *
   * Needs the `documents:write` scope.
   *
   * @param {string} repositoryID - The repository's `id`, `rep_…`
   * @param {DocumentAddParams} params - The parameters to send with the request.
   * @param {RequestOptions} [options] - Options to apply to the request, such as headers and an abort signal.
   * @returns {APIPromise<RepositoryDocumentList>} The documents you added. One that could not be taken in is `FAILED`.
   *
   * @example
   * ```ts
   * const repositoryDocuments = await client.repositories.documents.add('repositoryId', {
   *   files: [new File(['file'], 'file')],
   * });
   * ```
   */
  add(
    repositoryID: string,
    params: DocumentAddParams,
    options?: RequestOptions,
  ): APIPromise<RepositoryDocumentList> {
    const { 'X-Api-Version': xAPIVersion, ...body } = params;
    return this._client.post(
      __scalarPath`/repositories/${repositoryID}/documents`,
      multipartFormRequestOptions(
        {
          body,
          ...options,
          headers: buildHeaders([
            { ...(xAPIVersion !== undefined ? { 'X-Api-Version': xAPIVersion } : {}) },
            options?.headers,
          ]),
        },
        this._client,
      ),
    );
  }

  /**
   * Every document of the repository with its state, in the order they were added. Poll it after adding some: a `PROCESSED` document can be asked about, a `FAILED` one says why in `failureMessage`. The list comes whole, without pages.
   *
   * Needs the `documents:read` scope.
   *
   * @param {string} repositoryID - The repository's `id`, `rep_…`
   * @param {DocumentListParams} [params] - The parameters to send with the request.
   * @param {RequestOptions} [options] - Options to apply to the request, such as headers and an abort signal.
   * @returns {APIPromise<RepositoryDocumentList>} The documents.
   *
   * @example
   * ```ts
   * const repositoryDocuments = await client.repositories.documents.list('repositoryId');
   * ```
   */
  list(
    repositoryID: string,
    params: DocumentListParams | null | undefined = {},
    options?: RequestOptions,
  ): APIPromise<RepositoryDocumentList> {
    const { 'X-Api-Version': xAPIVersion } = params ?? {};
    return this._client.get(__scalarPath`/repositories/${repositoryID}/documents`, {
      ...options,
      headers: buildHeaders([
        { ...(xAPIVersion !== undefined ? { 'X-Api-Version': xAPIVersion } : {}) },
        options?.headers,
      ]),
    });
  }

  /**
   * Delete a document, its original and everything read from it, for good. Answers already kept in a conversation stay; their sources from it are marked `documentRemoved`. After a `502`, send the request again.
   *
   * Needs the `documents:delete` scope.
   *
   * @param {string} documentID - The document's `id`
   * @param {DocumentDeleteParams} params - The parameters to send with the request.
   * @param {RequestOptions} [options] - Options to apply to the request, such as headers and an abort signal.
   * @returns Deleted.
   *
   * @example
   * ```ts
   * await client.repositories.documents.delete('documentId', {
   *   repository_id: 'repositoryId',
   * });
   * ```
   */
  delete(documentID: string, params: DocumentDeleteParams, options?: RequestOptions): APIPromise<void> {
    const { repository_id, 'X-Api-Version': xAPIVersion } = params;
    return this._client.delete(__scalarPath`/repositories/${repository_id}/documents/${documentID}`, {
      ...options,
      headers: buildHeaders([
        { Accept: '*/*', ...(xAPIVersion !== undefined ? { 'X-Api-Version': xAPIVersion } : {}) },
        options?.headers,
      ]),
    });
  }

  /**
   * The original file, byte for byte as you added it. Use it to show a source: open the PDF at the page the source names.
   *
   * Needs the `documents:read` scope.
   *
   * @param {string} documentID - The document's `id`
   * @param {DocumentDownloadParams} params - The parameters to send with the request.
   * @param {RequestOptions} [options] - Options to apply to the request, such as headers and an abort signal.
   * @returns {APIPromise<Response>} The file.
   *
   * @example
   * ```ts
   * const response = await client.repositories.documents.download('documentId', {
   *   repository_id: 'repositoryId',
   * });
   * ```
   */
  download(
    documentID: string,
    params: DocumentDownloadParams,
    options?: RequestOptions,
  ): APIPromise<Response> {
    const { repository_id, 'X-Api-Version': xAPIVersion } = params;
    return this._client.get(__scalarPath`/repositories/${repository_id}/documents/${documentID}/file`, {
      ...options,
      headers: buildHeaders([
        { Accept: 'application/pdf', ...(xAPIVersion !== undefined ? { 'X-Api-Version': xAPIVersion } : {}) },
        options?.headers,
      ]),
      __binaryResponse: true,
    });
  }
}

/**
 * ``GET /repositories/{id}/documents``: every document. After adding some, those alone.
 */
export interface RepositoryDocumentList {
  object: string;
  data: Array<RepositoryDocument>;
}

/**
 * One document of a repository and its state.
 */
export interface RepositoryDocument {
  object: string;
  /**
   * Document identifier
   */
  id: string;
  repositoryId: string;
  /**
   * Its file name, unique within the repository
   */
  name: string;
  /**
   * PROCESSING, PROCESSED or FAILED; open string
   */
  status: string;
  /**
   * Why a FAILED document could not be processed, null for any other. For people to read; its wording may change.
   */
  failureMessage: string | null;
  /**
   * RFC 3339 UTC
   */
  createdAt: string | null;
  /**
   * RFC 3339 UTC
   */
  updatedAt: string | null;
}

export interface DocumentAddParams {
  /**
   * Header param: Contract version. Currently only `2026-09-05`. Omit to get the current version. An unsupported value is rejected with 400.
   */
  'X-Api-Version'?: string;
  /**
   * Body param: PDF files to add, one part per file under this name. They can have many pages. Up to 100 files, 15 MB each, 90 MB per request.
   * @minItems 1
   * @maxItems 100
   */
  files: Array<Uploadable>;
}

export interface DocumentListParams {
  /**
   * Contract version. Currently only `2026-09-05`. Omit to get the current version. An unsupported value is rejected with 400.
   */
  'X-Api-Version'?: string;
}

export interface DocumentDeleteParams {
  /**
   * Path param: The repository's `id`, `rep_…`
   */
  repository_id: string;
  /**
   * Header param: Contract version. Currently only `2026-09-05`. Omit to get the current version. An unsupported value is rejected with 400.
   */
  'X-Api-Version'?: string;
}

export interface DocumentDownloadParams {
  /**
   * Path param: The repository's `id`, `rep_…`
   */
  repository_id: string;
  /**
   * Header param: Contract version. Currently only `2026-09-05`. Omit to get the current version. An unsupported value is rejected with 400.
   */
  'X-Api-Version'?: string;
}
export declare namespace Documents {
  export {
    type RepositoryDocumentList as RepositoryDocumentList,
    type RepositoryDocument as RepositoryDocument,
    type DocumentAddParams as DocumentAddParams,
    type DocumentListParams as DocumentListParams,
    type DocumentDeleteParams as DocumentDeleteParams,
    type DocumentDownloadParams as DocumentDownloadParams,
  };
}
