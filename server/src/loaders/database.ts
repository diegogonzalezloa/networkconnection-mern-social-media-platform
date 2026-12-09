// Imports
import mongoose from '../shared/utils/mongoose.ts';
import { env } from '../config/env.ts';
import { logger } from '../shared/utils/logger.ts';

const { host, port, name } = env.db;

/**
 * Mongoose connection: accesses the MongoDB database
 */
async function connectMongoDB(): Promise<void> {
  try {
    await mongoose.connect(`mongodb://${host}:${port}/${name}`);
    logger.info(`The ${name} database is connected`);
  } catch (error) {
    throw new Error('There is a trouble connecting to database', {
      cause: error,
    });
  }
}

export default connectMongoDB;
