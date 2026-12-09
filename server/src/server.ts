// Loads dotenv dependencies first of all. The modules imported below read
// process.env
import 'dotenv/config';

// Imports
import { env } from './config/env.ts';
import mongoose from './shared/utils/mongoose.ts';
import connectDB from './loaders/database.ts';
import loadMiddlewareAndRoutes from './loaders/application.ts';
import { logger } from './shared/utils/logger.ts';

/* -------------------------------------------------------------------------- */
/* Helpers                                                                    */
/* -------------------------------------------------------------------------- */

/**
 * Application Running Error: handles the application error and disconnect the
 * MongoDB database.
 */
async function handleApplicationRunningError(error: unknown): Promise<void> {
  // Clean up Mongoose connection
  if (
    mongoose.connection.readyState !== mongoose.ConnectionStates.disconnected
  ) {
    await mongoose.connection
      .close()
      .catch((err) =>
        logger.error({ err }, 'Failed to close MongoDB connection cleanly'),
      );
  }

  // Throws the error to let the caller handle process termination
  logger.fatal(
    {
      err: new Error('There was a trouble running the application server', {
        cause: error,
      }),
    },
    'Application server failed to start',
  );
  process.exitCode = 1; // orchestrators see the failure
}

/**
 * Application Server - Connects to the MongoDB server,
 * and runs the Express application server.
 */
async function runApplicationServer(): Promise<void> {
  try {
    await connectDB(); // Connects the MongoDB database

    // Loads the routes and global middlewares
    const app = loadMiddlewareAndRoutes();
    const { host, port, prefix } = env.app;

    // Express 5 passes listen errors to the callback instead of throwing them,
    // so a surrounding try/catch would never see them.
    app.listen(port, host, async (error?: unknown) => {
      if (error) {
        await handleApplicationRunningError(error);
        return;
      }

      logger.info({ host, port, prefix }, 'The HTTP server is running');
    });
  } catch (error: unknown) {
    await handleApplicationRunningError(error);
  }
}

// Entry function that runs the application server
await runApplicationServer();
