// import
import jwt from 'jsonwebtoken';
import type { StringValue } from 'ms';
import crypto from 'node:crypto';
import { env } from '../../config/env.ts';
import { badData } from '@hapi/boom';

// Consts
const { tokens } = env;
const ALGORITHM = 'HS256' as const;

// Types
export interface TokenHelpers<T extends object = jwt.JwtPayload> {
  sign: (payload: T) => string;
  verify: (token: string) => T & jwt.JwtPayload;
}

/** This return a random 64-bytes hexadecimal string. */
export const createKey = () => crypto.randomBytes(64).toString('hex');

/** Signs the payload and return a token using the HMAC SHA256 algorithm. */
export const sign = <T extends object = jwt.JwtPayload>(
  payload: T,
  secret: string,
  expires: StringValue,
  options?: jwt.SignOptions,
): string =>
  jwt.sign(payload, secret, {
    algorithm: ALGORITHM,
    expiresIn: expires,
    ...options,
  });

/** Decodes the proved token. */
export function verify<T extends object>(
  token: string,
  secret: string,
): T & jwt.JwtPayload {
  try {
    const decoded = jwt.verify(token, secret, { algorithms: [ALGORITHM] });

    // jwt.verify returns a string when the signed payload was a string
    if (typeof decoded === 'string') {
      throw badData('Invalid token payload');
    }

    return decoded as T & jwt.JwtPayload;
  } catch (error) {
    if (error instanceof jwt.TokenExpiredError) {
      throw badData('Token expired');
    }

    if (error instanceof jwt.JsonWebTokenError) {
      throw badData('Invalid token');
    }

    throw error;
  }
}

/** Builds sign/verify helpers bound to one token configuration. */
const createTokenHelpers = <T extends object = jwt.JwtPayload>(
  secret: string,
  expires: StringValue,
): TokenHelpers<T> => ({
  sign: (payload: T) => sign(payload, secret, expires),
  verify: (token: string) => verify<T>(token, secret),
});

/**
 * Object that contains the token helpers for verification, access, refresh
 * password reset, and email change
 */
const tokenHelpers = {
  verification: createTokenHelpers(
    tokens.verification.secret,
    `${tokens.verification.expires}m`,
  ),
  access: createTokenHelpers(tokens.access.secret, `${tokens.access.expires}m`),
  refresh: createTokenHelpers(
    tokens.refresh.secret,
    `${tokens.refresh.expires}d`,
  ),
  passwordReset: createTokenHelpers(
    tokens.passwordReset.secret,
    `${tokens.passwordReset.expires}m`,
  ),
  emailChange: createTokenHelpers(
    tokens.emailChange.secret,
    `${tokens.emailChange.expires}m`,
  ),
};

export default tokenHelpers;
