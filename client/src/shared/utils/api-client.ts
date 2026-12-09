// imports
import axios from 'axios';
import type { AxiosRequestConfig, Method } from 'axios';
import { z } from 'zod';
import type { output, ZodType } from 'zod';

/* -------------------------------------------------------------------------- */
/* Types                                                                      */
/* -------------------------------------------------------------------------- */

/** Options accepted as object argument for `handleApiResponse()` function. */
export type ApiRequestConfig = Omit<AxiosRequestConfig, 'url' | 'method'>;

/* -------------------------------------------------------------------------- */
/* Helpers                                                                    */
/* -------------------------------------------------------------------------- */

/** API success response validator schema */
const apiSuccessResponseSchema = z.strictObject({
  status: z.literal('success'),
  payload: z.object({
    statusCode: z.number(),
    message: z.string(),
    data: z.record(z.string(), z.unknown()).optional(),
  }),
});

/** API failed response validator schema */
const apiFailedResponseSchema = z.strictObject({
  requestId: z.uuid().optional(),
  status: z.literal('fail'),
  payload: z.strictObject({
    statusCode: z.number(),
    error: z.string(),
    message: z.string(),
  }),
  details: z
    .strictObject({
      issues: z.array(z.record(z.string(), z.unknown())),
    })
    .optional(),
});

/** Api response schema */
export const apiResponseSchema = z.discriminatedUnion('status', [
  apiSuccessResponseSchema,
  apiFailedResponseSchema,
]);

/** API response type */
export type ApiResponse = z.infer<typeof apiResponseSchema>;

/** Checks out if the entered data is a ApiResponse type. */
export const isApiResponse = (data: unknown): data is ApiResponse =>
  apiResponseSchema.safeParse(data).success;

/* -------------------------------------------------------------------------- */
/* Axios instance and functions                                               */
/* -------------------------------------------------------------------------- */

/**
 * Shared Axios client for the SPA. Set VITE_API_BASE_URL in the Vite
 * environment (for example, in `.env.local`).
 */
export const apiClient = axios.create({
  baseURL: '/api/v1',
  timeout: 15000,
  headers: {
    Accept: 'application/json',
  },
});

/**
 * Make an API request using any Axios HTTP method and always resolve to an
 * ApiResult. Pass request-specific settings such as `data`, `params`,
 * `signal`, or `headers` in `options`.
 *
 * Example: handleApiResponse<User>("GET", "/users/42")
 * Example: handleApiResponse<User>("POST", "/users", { data: newUser })
 */
export async function handleApiResponse<S extends ZodType>(
  method: Method,
  url: string,
  data?: output<S>,
  config?: ApiRequestConfig,
): Promise<ApiResponse> {
  try {
    const response = await apiClient.request({
      ...config,
      method,
      url,
      data,
    });
    if (isApiResponse(response.data)) return response.data;

    return {
      status: 'success',
      payload: {
        statusCode: 200,
        message: 'The success response is not a ApiResponse type.',
      },
    };
  } catch (error) {
    if (axios.isAxiosError(error)) {
      if (isApiResponse(error.response?.data)) return error.response.data;

      return {
        status: 'fail',
        payload: {
          statusCode: 500,
          error: 'Server error',
          message: 'The error response is not a ApiResponse type.',
        },
      };
    }

    throw error;
  }
}
