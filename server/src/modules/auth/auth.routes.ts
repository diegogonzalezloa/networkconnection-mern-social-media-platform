// Imports
import express, { type Router } from 'express';
import validate from '../../shared/middleware/validate.ts';
import schemas from './auth.validators.ts';
import controller from './auth.controller.ts';
import limiters from '../../shared/middleware/limiters.ts';
import auditEvent from '../../shared/middleware/audit-event.ts';

/**
 * Auth Endpoint: sets the route level middleware and controllers for each
 * action route.
 */
function authEndpoint(): Router {
  const router = express.Router();

  // GET Username: checks if a username already exists
  router.get(
    '/username/:username',
    auditEvent('auth.username'),
    validate.params(schemas.params.username),
    controller.username,
  );

  // POST Register: inserts a new user to the database
  router.post(
    '/register',
    auditEvent('auth.register'),
    validate.body(schemas.body.register),
    limiters.auth.register,
    controller.register,
  );

  // POST Verification: confirms the email address
  router.post(
    '/verification',
    auditEvent('auth.verification'),
    validate.body(schemas.body.verifyEmail),
    controller.verifyEmail,
  );

  // POST Login: signs in registered user
  router.post(
    '/login',
    auditEvent('auth.login'),
    limiters.auth.logIn,
    validate.body(schemas.body.logIn),
    controller.logIn,
  );

  return router;
}

export default authEndpoint;
