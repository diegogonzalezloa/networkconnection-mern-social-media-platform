/**
 * Typed, validated environment configuration.
 *
 * `process.env` values are `string | undefined`. This module
 * fails fast at startup, and exposes strongly typed values.
 *
 * IMPORTANT: `dotenv/config` is imported before this module (see
 * server.ts). ES module imports are evaluated in order.
 */

// Imports
import { z } from 'zod';
import {
  VALIDATOR,
  STRING_ERROR_MESSAGE,
  EMPTY_STRING_ERROR_MESSAGE,
  NUMBER_ERROR_MESSAGE,
  INTEGER_ERROR_MESSAGE,
} from '@network-connection/shared';

/* -------------------------------------------------------------------------- */
/* Types                                                                      */
/* -------------------------------------------------------------------------- */

/**
 * The allowed values which describe the node environment phase.
 */
export type NodeEnv = 'development' | 'production' | 'test';

/**
 * The allowed values which describe the pino log levels.
 */
export type LogLevel =
  'trace' | 'debug' | 'info' | 'warn' | 'error' | 'fatal' | 'silent';

/** The reusable object for each typ of token. */
export interface TokenObject {
  readonly secret: string;
  readonly expires: number;
}

/**
 * Object which stores all the environment variables.
 */
export interface Env {
  readonly nodeEnv: NodeEnv;
  readonly logLevel: LogLevel;
  readonly db: {
    readonly host: string;
    readonly port: number;
    readonly name: string;
  };
  readonly app: {
    readonly host: string;
    readonly port: number;
    readonly prefix: string;
  };
  readonly clientUrl: string;
  readonly fileSize: number;
  readonly cookieSecret: string;
  readonly tokens: {
    readonly verification: TokenObject;
    readonly access: TokenObject;
    readonly refresh: TokenObject;
    readonly passwordReset: TokenObject;
    readonly emailChange: TokenObject;
  };
  readonly mail: {
    readonly user: string;
    readonly clientId: string;
    readonly clientSecret: string;
    readonly refreshToken: string;
    readonly redirectUri: string;
  };
  readonly cloudinaryUrl: string;
}

/* -------------------------------------------------------------------------- */
/* Reusable building blocks                                                   */
/* -------------------------------------------------------------------------- */

/** No empty string, trimmed. Blank values (`KEY=`) are rejected. */
const requiredString = z
  .string(STRING_ERROR_MESSAGE)
  .trim()
  .min(1, EMPTY_STRING_ERROR_MESSAGE);

/** Integer number. */
const intNumber = z.coerce
  .number({ message: NUMBER_ERROR_MESSAGE })
  .int(INTEGER_ERROR_MESSAGE);

/**
 * Secret used to sign token/cookies: a random 32-bytes value encoded as hex.
 */
const secret = requiredString
  .regex(VALIDATOR.general.secret.pattern, VALIDATOR.general.secret.message)
  .transform((value) => value.toLowerCase());

/** Positive integer parsed from a string (e.g. minutes, days). */
const positiveInt = intNumber.positive('must be positive.');

/** TCP port in the valid range 1-65535. */
const port = intNumber
  .min(1, 'must be between 1 and 65535.')
  .max(65535, 'must be between 1 and 65535.');

/**
 * URL without trailing slashes, so it can be safely concatenated with paths.
 */
const url = requiredString.regex(
  VALIDATOR.general.url.pattern,
  VALIDATOR.general.url.message,
);

/** Make sure a email is valid. */
const email = requiredString
  .toLowerCase()
  .regex(VALIDATOR.user.email.pattern, VALIDATOR.user.email.message);

/* -------------------------------------------------------------------------- */
/* Zod schema                                                                 */
/* -------------------------------------------------------------------------- */

const envSchema = z.object({
  // Node environment
  NODE_ENV: z.enum(['development', 'production', 'test']).default('production'),

  // Pino log level
  LOG_LEVEL: z
    .enum(['trace', 'debug', 'info', 'warn', 'error', 'fatal', 'silent'])
    .optional(),

  // DB variables
  DB_HOST: requiredString,
  DB_PORT: port,
  DB_NAME: requiredString,

  // Application variables
  APP_HOST: requiredString,
  APP_PORT: port,
  APP_PREFIX: requiredString.regex(
    /^\/api\/v[1-9]\d*$/,
    "must be '/api/v<positive number>'.",
  ),

  // Client variable
  CLIENT_URL: url,

  // Max size of files (MB)
  FILE_SIZE: z.coerce
    .number({ message: NUMBER_ERROR_MESSAGE })
    .gt(0, 'must be greater than 0 and equal or less than 10 (value in MB)')
    .lte(10, 'must be greater than 0 and equal or less than 10 (value in MB)'),

  // Cookie variable
  COOKIE_SECRET: secret,

  // Token variables
  VERIFICATION_TOKEN_SECRET: secret,
  VERIFICATION_TOKEN_EXPIRES: positiveInt, // minutes
  ACCESS_TOKEN_SECRET: secret,
  ACCESS_TOKEN_EXPIRES: positiveInt, // minutes
  REFRESH_TOKEN_SECRET: secret,
  REFRESH_TOKEN_EXPIRES: positiveInt, // days
  PASSWORD_RESET_TOKEN_SECRET: secret,
  PASSWORD_RESET_TOKEN_EXPIRES: positiveInt, // minutes
  EMAIL_CHANGE_TOKEN_SECRET: secret,
  EMAIL_CHANGE_TOKEN_EXPIRES: positiveInt, // minutes

  // Mailer variables (Google)
  MAIL_USER: email,
  MAIL_CLIENT_ID: requiredString,
  MAIL_CLIENT_SECRET: requiredString,
  MAIL_REFRESH_TOKEN: requiredString,
  // Must match the redirect URI set in Google Cloud Console
  MAIL_REDIRECT_URI: url,

  // Cloudinary variables
  CLOUDINARY_URL: url,
});

/* -------------------------------------------------------------------------- */
/* Parse and object environment                                               */
/* -------------------------------------------------------------------------- */

type EnvSchema = z.infer<typeof envSchema>;

function loadEnv(): EnvSchema {
  const result = envSchema.safeParse(process.env);

  if (!result.success) {
    throw new Error(z.prettifyError(result.error));
  }

  return result.data;
}

const treatedEnv = loadEnv();

/**
 * Environment Object: stores all the treated environment variables as object.
 * It also prevents from adding new properties (read only).
 */
export const env: Env = Object.freeze({
  nodeEnv: treatedEnv.NODE_ENV,
  logLevel:
    treatedEnv.LOG_LEVEL ??
    (treatedEnv.NODE_ENV === 'production' ? 'info' : 'debug'),
  db: Object.freeze({
    host: treatedEnv.DB_HOST,
    port: treatedEnv.DB_PORT,
    name: treatedEnv.DB_NAME,
  }),
  app: Object.freeze({
    host: treatedEnv.APP_HOST,
    port: treatedEnv.APP_PORT,
    prefix: treatedEnv.APP_PREFIX,
  }),
  clientUrl: treatedEnv.CLIENT_URL,
  fileSize: treatedEnv.FILE_SIZE,
  cookieSecret: treatedEnv.COOKIE_SECRET,
  tokens: Object.freeze({
    verification: Object.freeze({
      secret: treatedEnv.VERIFICATION_TOKEN_SECRET,
      expires: treatedEnv.VERIFICATION_TOKEN_EXPIRES,
    }),
    access: Object.freeze({
      secret: treatedEnv.ACCESS_TOKEN_SECRET,
      expires: treatedEnv.ACCESS_TOKEN_EXPIRES,
    }),
    refresh: Object.freeze({
      secret: treatedEnv.REFRESH_TOKEN_SECRET,
      expires: treatedEnv.REFRESH_TOKEN_EXPIRES,
    }),
    passwordReset: Object.freeze({
      secret: treatedEnv.PASSWORD_RESET_TOKEN_SECRET,
      expires: treatedEnv.PASSWORD_RESET_TOKEN_EXPIRES,
    }),
    emailChange: Object.freeze({
      secret: treatedEnv.EMAIL_CHANGE_TOKEN_SECRET,
      expires: treatedEnv.EMAIL_CHANGE_TOKEN_EXPIRES,
    }),
  }),
  mail: Object.freeze({
    user: treatedEnv.MAIL_USER,
    clientId: treatedEnv.MAIL_CLIENT_ID,
    clientSecret: treatedEnv.MAIL_CLIENT_SECRET,
    refreshToken: treatedEnv.MAIL_REFRESH_TOKEN,
    redirectUri: treatedEnv.MAIL_REDIRECT_URI,
  }),
  cloudinaryUrl: treatedEnv.CLOUDINARY_URL,
});
