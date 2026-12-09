// imports
import mongoose, { type BaseModel, Types } from '../shared/utils/mongoose.ts';
import { VALIDATOR } from '@network-connection/shared';
import { hash } from 'bcrypt';
import { env } from '../config/env.ts';

/* -------------------------------------------------------------------------- */
/* Types                                                                      */
/* -------------------------------------------------------------------------- */

export type Role = (typeof VALIDATOR.user.role.enum)[number];

/** User schema type for each property. */
export type IUser = {
  username: string;
  email: string;
  passwordHash?: string;
  googleSub?: string;
  displayName: string;
  age?: number;
  bio?: string;
  coverPhoto?: {
    secureUrl: string;
    publicId: string;
  };
  role: Role;
  accountStatus: string;
  isEmailVerified: boolean;
  isPrivate: boolean;
  blockedUsers: Types.ObjectId[];
};

/* -------------------------------------------------------------------------- */
/* Mongoose schema                                                            */
/* -------------------------------------------------------------------------- */

/** User schema */
const userSchema = new mongoose.Schema<IUser, BaseModel<IUser>>(
  {
    username: {
      type: String,
      required: true,
      unique: true,
      match: [VALIDATOR.user.username.pattern, VALIDATOR.user.username.message],
      lowercase: true,
      trim: true,
    },

    email: {
      type: String,
      required: true,
      unique: true,
      match: [VALIDATOR.user.email.pattern, VALIDATOR.user.email.message],
      lowercase: true,
      trim: true,
    },

    passwordHash: {
      type: String,
      required(this: IUser) {
        return !this.googleSub;
      },
      select: false,
      match: [VALIDATOR.user.password.pattern, VALIDATOR.user.password.message],
    },

    googleSub: {
      type: String,
      index: {
        unique: true,
        partialFilterExpression: {
          googleSub: { $type: 'string' }, // enforces uniqueness only when
          // googleSub is an actual string (ignoring null and undefined)
        },
      },
      select: false,
    },

    displayName: {
      type: String,
      required: true,
      match: [
        VALIDATOR.user.displayName.pattern,
        VALIDATOR.user.displayName.message,
      ],
    },

    age: {
      type: Number,
      min: [VALIDATOR.user.age.min, VALIDATOR.user.age.message],
      max: [VALIDATOR.user.age.max, VALIDATOR.user.age.message],
    },

    bio: {
      type: String,
      match: [VALIDATOR.user.bio.pattern, VALIDATOR.user.bio.message],
    },

    coverPhoto: {
      secureUrl: { type: String, default: null },
      publicId: { type: String, default: null },
    },

    role: {
      type: String,
      enum: {
        values: VALIDATOR.user.role.enum,
        message: VALIDATOR.user.role.message,
      },
      default: 'User',
    },

    accountStatus: {
      type: String,
      enum: {
        values: VALIDATOR.user.accountStatus.enum,
        message: VALIDATOR.user.accountStatus.message,
      },
      default: 'active',
    },

    isEmailVerified: {
      type: Boolean,
      default: false,
    },

    isPrivate: {
      type: Boolean,
      default: false,
    },

    blockedUsers: {
      type: [{ type: mongoose.Schema.Types.ObjectId, ref: 'users' }],
      validate: {
        validator(ids: Types.ObjectId[]) {
          return new Set(ids.map(String)).size === ids.length;
        },
        message: 'blockedUsers cannot contain duplicate user IDs.',
      },
    },
  },
  {
    timestamps: true,
  },
);

// Pre-save hook to hash the password property
userSchema.pre('save', async function hashPasswordBeforeSave() {
  // Google-only users have no password; skip unmodified hashes too
  if (!this.passwordHash || !this.isModified('passwordHash')) return;

  try {
    this.passwordHash = await hash(this.passwordHash, 12);
  } catch (error) {
    throw new Error(
      'There is a trouble hashing the password in the Mongoose pre-save ' +
        'middleware.',
      {
        cause: error,
      },
    );
  }
});

// TTL index: expires documents 15 minutes (900 seconds) after createdAt
// ONLY if isVerified is false
userSchema.index(
  { createdAt: 1 },
  {
    expireAfterSeconds: env.tokens.verification.expires * 60,
    partialFilterExpression: { isEmailVerified: false },
  },
);

/** Mongoose User model: handles the users collection with model methods. */
const User = mongoose.model<IUser, BaseModel<IUser>>('users', userSchema);

export default User;
