// Imports
import express, { type Router } from 'express';
import authEndpoint from './auth/auth.routes.ts';
import swaggerUi from 'swagger-ui-express';
import swaggerSpec from '../config/swagger.ts';
import { env } from '../config/env.ts';

/**
 * Entry point: loads the endpoint of each resource and their respective action
 * routes.
 */
function loadEndpoints(): Router {
  const router = express.Router();

  // Auth endpoint
  router.use('/auth', authEndpoint());

  // Users endpoint

  // User interface of Swagger API Specification (OAS)
  if (env.nodeEnv !== 'production') {
    router.use('/docs', swaggerUi.serve, swaggerUi.setup(swaggerSpec));
  }

  return router;
}

export default loadEndpoints;
