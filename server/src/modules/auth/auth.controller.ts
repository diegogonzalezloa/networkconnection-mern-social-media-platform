// Imports
import type { ValidateHandler } from '../../shared/middleware/validate.ts';
import schemas from './auth.validators.ts';
import service from './auth.service.ts';
import {
  successResponse,
  successResponseWithPayload,
  cookieOptions,
} from '../../shared/utils/helpers.ts';
import { env } from '../../config/env.ts';
import { httpLogger } from '../../shared/utils/logger.ts';

/* -------------------------------------------------------------------------- */
/* Types                                                                      */
/* -------------------------------------------------------------------------- */

/** Handlers exposed by the auth controller.  */
interface AuthController {
  username: ValidateHandler<'params', typeof schemas.params.username>;
  register: ValidateHandler<'body', typeof schemas.body.register>;
  verifyEmail: ValidateHandler<'body', typeof schemas.body.verifyEmail>;
  logIn: ValidateHandler<'body', typeof schemas.body.logIn>;
}

/* -------------------------------------------------------------------------- */
/* Auth controller                                                            */
/* -------------------------------------------------------------------------- */

/** Controllers the Express request handler for each action routes. */
const authController: AuthController = {
  async username(req, res) {
    const { username } = res.locals.params;
    const { event } = res.locals;

    const available = await service.username(username);

    httpLogger(req, 'info', {
      event,
      outcome: available ? 'available' : 'unavailable',
      message: `Username ${available ? 'available' : 'unavailable'}`,
    });
    successResponse(
      res,
      available ? 'This username is available' : 'This username already exists',
      200,
      { available },
    );
  },

  async register(req, res) {
    const { username, email, password, displayName, isUserAgree } =
      res.locals.body;
    const { event } = res.locals;

    const id = await service.register(
      username,
      email,
      password,
      displayName,
      isUserAgree,
    );

    // Audit log and response to user
    httpLogger(req, id ? 'info' : 'warn', {
      event,
      outcome: id ? 'success' : 'duplicate_email',
      userId: id ?? undefined,
      message: 'Register processed',
    });
    successResponse(
      res,
      'If this email is valid, a verification link has been sent',
      202,
    );
  },

  async verifyEmail(req, res) {
    const { token } = res.locals.body;
    const { event } = res.locals;

    const { id, email, message } = await service.verifyEmail(token);

    // Audit log and response to user
    httpLogger(req, id ? 'info' : 'warn', {
      event,
      outcome: id ? 'success' : 'already_verify_email',
      userId: id ?? undefined,
      message: 'Email verification processed',
    });
    successResponse(res, message, 200, { email });
  },

  async logIn(req, res) {
    // Get req data needed
    const { identifier, password } = res.locals.body;
    const { ip } = req;
    const userAgent = req.headers['user-agent'] || '';
    const { event } = res.locals;

    // Business logic
    const { id, accessToken, refreshToken } = await service.logIn(
      identifier,
      password,
      ip,
      userAgent,
    );

    // Audit log and response to user with a HTTP only, sameSite, signed cookie
    httpLogger(req, 'info', {
      event,
      outcome: 'success',
      userId: id,
      message: 'Login processed',
    });
    res.cookie('refreshToken', refreshToken, {
      ...cookieOptions,
      path: env.app.prefix + '/auth/sessions/refresh',
      maxAge: env.tokens.refresh.expires * 24 * 60 * 60 * 1000,
    });
    const payload = {
      accessToken,
      tokenType: 'Bearer',
      expiresIn: env.tokens.access.expires * 60,
    };
    successResponseWithPayload(res, payload);
  },
};

export default authController;
