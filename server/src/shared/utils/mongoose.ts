// Imports
import mongoose, {
  type HydratedDocument,
  type Model,
  type ProjectionType,
  type Query,
  type QueryOptions,
  type SaveOptions,
  type Schema,
} from 'mongoose';

/* -------------------------------------------------------------------------- */
/* Global options                                                             */
/* -------------------------------------------------------------------------- */
mongoose.set({
  // Wraps nested objects containing `$` operators, defending against query
  // selector injection.
  sanitizeFilter: true,
  // Paths not declared in a schema are not saved.
  strict: true,
});

/* -------------------------------------------------------------------------- */
/* Helpers                                                                    */
/* -------------------------------------------------------------------------- */

/**
 * Throws a 422 error unless `id` is an ObjectId or a 24-character hex string.
 */
function assertValidId(id: unknown): asserts id is string {
  if (!mongoose.isObjectIdOrHexString(id)) {
    throw new Error("Invalid MongoDB's ID");
  }
}

/* -------------------------------------------------------------------------- */
/* Global statics: typing                                                     */
/* -------------------------------------------------------------------------- */

/**
 * Re-exports all runtime values, classes, and standard exports
 */
export * from 'mongoose';

/**
 * Statics that the global plugin adds to every model.
 *
 * Mongoose models have no generic parameter for statics, so the documented
 * approach is an interface that the model type extends.
 */
export interface GlobalStatics<TRawDocType> {
  /** Creates and saves one document. */
  insertOneDoc(
    doc: Partial<TRawDocType>,
    options?: SaveOptions,
  ): Promise<HydratedDocument<TRawDocType>>;

  /** Finds one document by id, rejecting malformed ids with a
   *  500 server error. */
  findOneDocById(
    id: string,
    projection?: ProjectionType<TRawDocType>,
    options?: QueryOptions<TRawDocType>,
  ): Query<
    HydratedDocument<TRawDocType> | null,
    HydratedDocument<TRawDocType>,
    TRawDocType
  >;
}

/** A Mongoose model that also carries the global statics. */
export type BaseModel<TRawDocType> = Model<TRawDocType> &
  GlobalStatics<TRawDocType>;

/* -------------------------------------------------------------------------- */
/* Global plugin                                                              */
/* -------------------------------------------------------------------------- */

/**
 * Global plugin: adds the statics declared in `GlobalStatics` to every
 * schema.
 */
function globalStaticsPlugin(schema: Schema): void {
  schema.static(
    'insertOneDoc',
    function insertOneDoc(
      this: Model<unknown>,
      doc: Record<string, unknown>,
      options?: SaveOptions,
    ) {
      return new this(doc).save(options);
    },
  );

  schema.static(
    'findOneDocById',
    function findOneDocById(
      this: Model<unknown>,
      id: string,
      projection?: ProjectionType<unknown>,
      options?: QueryOptions<unknown>,
    ) {
      assertValidId(id);
      return this.findById(id, projection, options);
    },
  );
}

// Importing this module's default export everywhere (instead of 'mongoose')
// guarantees that.
mongoose.plugin(globalStaticsPlugin);

export default mongoose;
