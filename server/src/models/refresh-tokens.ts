// imports
import mongoose, { type BaseModel, Types } from '../shared/utils/mongoose.ts';
import { env } from '../config/env.ts';

/* -------------------------------------------------------------------------- */
/* Types                                                                      */
/* -------------------------------------------------------------------------- */

/** Refresh Token schema type for each property. */
interface IRefreshToken {
  user: Types.ObjectId;
  jti: string;
  familyId: string;
  revoked: boolean;
  replacedByJti?: string;
  ipAddress?: string;
  userAgent?: string;
}

/* -------------------------------------------------------------------------- */
/* Mongoose schema                                                            */
/* -------------------------------------------------------------------------- */
const refreshTokenSchema = new mongoose.Schema<
  IRefreshToken,
  BaseModel<IRefreshToken>
>(
  {
    user: {
      type: Types.ObjectId,
      ref: 'users',
      index: true,
      required: true,
    },

    jti: {
      type: String,
      unique: true,
      required: true,
    },

    familyId: {
      type: String,
      index: true,
      required: true,
    },

    revoked: {
      type: Boolean,
      default: false,
    },

    replacedByJti: {
      type: String,
      default: null,
    },

    ipAddress: String,
    userAgent: String,
  },
  { timestamps: { createdAt: true, updatedAt: false } },
);

// TTL (Time-To-Live) index on a Date field, to delete a document after 7 days
refreshTokenSchema.index(
  { createdAt: 1 },
  { expireAfterSeconds: env.tokens.refresh.expires * 24 * 60 * 60 },
);

// Compound index to revoke a family on logout
refreshTokenSchema.index({ userId: 1, familyId: 1 });

/**
 * Mongoose RefreshToken model: handles the refreshTokens collection with model
 * methods.
 */
const RefreshToken = mongoose.model<IRefreshToken, BaseModel<IRefreshToken>>(
  'refreshTokens',
  refreshTokenSchema,
  'refreshTokens',
);

export default RefreshToken;
