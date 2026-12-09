// Imports
import swaggerJsDoc, { type Options } from 'swagger-jsdoc';

/* -------------------------------------------------------------------------- */
/* Constants                                                                  */
/* -------------------------------------------------------------------------- */

const STATUS_DESCRIPTION = 'Condition of the response.';
const MESSAGE_DESCRIPTION = 'Description of the response.';
const PAYLOAD_DESCRIPTION = 'Content of the response.';
const STATUS_CODE_DESCRIPTION = 'HTTP error code.';
const ERROR_DESCRIPTION = 'HTTP type of error.';

/* -------------------------------------------------------------------------- */
/* Global options                                                             */
/* -------------------------------------------------------------------------- */

/**
 * The global OpenAPI Specifications (OAS): describes the global setup and the
 * reusable components.
 */
const options: Options = {
  definition: {
    openapi: '3.2.0',
    info: {
      title: 'NetworkConnection - API Specifications',
      summary: 'A social network and media sharing platform.',
      description:
        'This is the RESTful API design for the application server ' +
        'including: auth, user, feed, posts, profile, search, social-graph, ' +
        'moderation, and admin routes.',
      license: {
        name: 'MIT',
        url: 'https://opensource.org/licenses/MIT',
      },
      version: '1.0.0',
      contact: {
        name: 'Diego Gonzalez',
        email: 'diego.gonzalezloa@gmail.com',
      },
    },
    servers: [
      {
        url: 'http://127.0.0.1:3000/api/v1',
        description: 'Local Development Server',
        name: 'dev',
      },
    ],
    tags: [
      {
        name: 'Auth',
        description: 'Routes to manage authentication process',
      },
      {
        name: 'Users',
        description: 'Routes to manage users endpoints',
      },
    ],
    components: {
      schemas: {
        successResponse: {
          type: 'object',
          description: 'Simple success response with message.',
          required: ['status', 'message'],
          properties: {
            status: {
              type: 'string',
              description: STATUS_DESCRIPTION,
            },
            message: {
              type: 'string',
              description: MESSAGE_DESCRIPTION,
            },
          },
        },
        successResponseWithPayload: {
          type: 'object',
          description: 'Success response with payload.',
          required: ['status', 'payload'],
          properties: {
            status: {
              type: 'string',
              description: STATUS_DESCRIPTION,
            },
            payload: {
              type: 'object',
              description: PAYLOAD_DESCRIPTION,
            },
          },
        },
        failedResponse: {
          type: 'object',
          description: 'Failed response with payload and message.',
          required: ['status', 'payload'],
          properties: {
            status: {
              type: 'string',
              description: STATUS_DESCRIPTION,
            },
            payload: {
              type: 'object',
              description: PAYLOAD_DESCRIPTION,
              required: ['statusCode', 'error', 'message'],
              properties: {
                statusCode: {
                  type: 'integer',
                  description: STATUS_CODE_DESCRIPTION,
                },
                error: {
                  type: 'string',
                  description: ERROR_DESCRIPTION,
                },
                message: {
                  type: 'string',
                  description: MESSAGE_DESCRIPTION,
                },
              },
            },
          },
        },
      },
      responses: {
        badData: {
          description: 'Validation failed',
          content: {
            'application/json': {
              schema: {
                $ref: '#/components/schemas/failedResponse',
                example: {
                  status: 'fail',
                  payload: {
                    statusCode: 422,
                    error: 'Unprocessable Entity',
                    message: 'Validation failed.',
                  },
                },
              },
            },
          },
        },
      },
      headers: {
        refreshTokenCookie: {
          description:
            'HttpOnly, Secure, SameSite cookie containing the long-lived (7 days) refresh token.',
          schema: {
            type: 'string',
            example:
              'refreshToken=<token>; Secure; HttpOnly; SameSite=Lax; Path=/api/v1/auth; Max-Age=604800000',
          },
        },
        noRefreshTokenCookie: {
          description: 'No refresh token.',
          schema: {
            type: 'string',
            example:
              'refreshToken=; Secure; HttpOnly; SameSite=Lax; Path=/api/v1/auth; Max-Age=0',
          },
        },
      },
      securitySchemes: {
        refreshTokenCookie: {
          type: 'apiKey',
          in: 'cookie',
          name: 'refreshToken',
          description:
            'An HTTPOnly, Secure, SameSite=Strict cookie containing the refresh token.',
        },
        bearerAuth: {
          type: 'http',
          scheme: 'bearer',
          bearerFormat: 'JWT',
        },
      },
    },
  },
  apis: ['./src/modules/**/*.swagger.yaml'],
};

export default swaggerJsDoc(options);
