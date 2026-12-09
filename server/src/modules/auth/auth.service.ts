// Imports
import User from '../../models/users.ts';
import RefreshToken from '../../models/refresh-tokens.ts';
import mongoose from '../../shared/utils/mongoose.ts';
import { conflict, notFound, unauthorized, forbidden } from '@hapi/boom';
import { env } from '../../config/env.ts';
import tokenHelpers, { createKey } from '../../shared/utils/token-helpers.ts';
import { sendMail } from '../../shared/mail/mailer.ts';
import { verifyEmailTemplate } from '../../shared/mail/templates/verify-email.ts';
import z from 'zod';
import {
  STRING_ERROR_MESSAGE,
  EMPTY_STRING_ERROR_MESSAGE,
} from '@network-connection/shared';
import { isRecord, isString } from '../../shared/utils/helpers.ts';
import { compare } from 'bcrypt';

/* -------------------------------------------------------------------------- */
/* Helpers                                                                    */
/* -------------------------------------------------------------------------- */

/** Minimum user data needed to send an email */
interface UserRecipient {
  _id: mongoose.Types.ObjectId;
  email: string;
  displayName: string;
}

/* -------------------------------------------------------------------------- */
/* Helpers                                                                    */
/* -------------------------------------------------------------------------- */

/** Schemas to validate the payload decoded from signed tokens */
const requiredString = z
  .string(STRING_ERROR_MESSAGE)
  .trim()
  .min(1, EMPTY_STRING_ERROR_MESSAGE);
const tokenSchemas = {
  verification: z.object({ id: requiredString }),
};

/** Checks out if the user exists */
function isFound(
  user: mongoose.Document | object | null,
): asserts user is mongoose.Document {
  if (!user) {
    throw notFound('User not found');
  }
}

/** Sends a link to email */
async function sendLinkToEmail(user: UserRecipient) {
  const id = String(user._id);

  // Sing id for verification token
  const verificationToken = tokenHelpers.verification.sign({ id });

  // Send email to user
  const { subject, html, text } = verifyEmailTemplate({
    displayName: user.displayName,
    verificationToken,
    expiryMinutes: env.tokens.verification.expires,
    clientUrl: env.clientUrl,
  });
  await sendMail({ to: user.email, subject, html, text });
}

/* -------------------------------------------------------------------------- */
/* Business Logic                                                             */
/* -------------------------------------------------------------------------- */

/**
 * Handles the business logic of the auth endpoint.
 */
const authService = {
  async username(username: string): Promise<boolean> {
    const user = await User.findOne({ username }).lean();

    return user ? false : true;
  },

  async register(
    username: string,
    email: string,
    password: string,
    displayName: string,
    isUserAgree: boolean,
  ): Promise<string | null> {
    try {
      if (!isUserAgree) {
        throw forbidden('User must be agree with terms and conditions.');
      }

      // Inserts a new user document
      const newUser = await User.insertOneDoc({
        username,
        email,
        passwordHash: password,
        displayName,
      });

      await sendLinkToEmail(newUser);

      return String(newUser._id);
    } catch (error) {
      if (
        error instanceof mongoose.mongo.MongoServerError &&
        error.code === 11000 &&
        isRecord(error.keyPattern)
      ) {
        const key = Object.keys(error.keyPattern)[0];

        if (key === 'username') throw conflict('This username already exists');

        if (key === 'email') {
          const foundUser = await User.findOne({ email })
            .select('_id email displayName')
            .lean();

          if (foundUser) {
            await sendLinkToEmail(foundUser);
          }

          return null; // same response to the client
        }
      }

      throw error; // anything else is a real failure
    }
  },

  async verifyEmail(
    token: string,
  ): Promise<{ id: string | null; email: string; message: string }> {
    // Decodes token and validates the payload
    const decoded = tokenSchemas.verification.parse(
      tokenHelpers.verification.verify(token),
    );
    const { id } = decoded;

    // Gets a user document by ID
    const user = await User.findOneDocById(id).exec();
    isFound(user);

    // Verifies the email
    if (!user.isEmailVerified) {
      user.isEmailVerified = true;
      await user.save();
      return { id, email: user.email, message: 'Email verified!' };
    }

    return { id: null, email: user.email, message: 'Email already verified!' };
  },

  async logIn(
    identifier: string,
    password: string,
    ip: string | undefined,
    userAgent: string,
  ): Promise<{
    id: string;
    accessToken: string;
    refreshToken: string;
  }> {
    // Queries a user document by username or email
    const user = await User.findOne({
      $or: [{ username: identifier }, { email: identifier }],
    })
      .select('passwordHash role isEmailVerified')
      .lean();

    // Validates credentials
    const httpError = unauthorized('Invalid credential');
    if (!user || !user.isEmailVerified) throw httpError;
    const passwordMatches = await compare(
      password,
      isString(user.passwordHash) ? user.passwordHash : '',
    );
    if (!passwordMatches) throw httpError;

    // Destructing variables from user object
    const { _id, role } = user;
    const id = String(_id);

    // Sign access and refresh tokens
    const jti = createKey();
    const familyId = createKey();

    const accessToken = tokenHelpers.access.sign({ id, role });
    const refreshToken = tokenHelpers.refresh.sign({ id, role, jti, familyId });

    // Creates new refresh token document
    await RefreshToken.insertOneDoc({
      user: user._id,
      jti,
      familyId,
      ipAddress: ip,
      userAgent,
    });

    return { id, accessToken, refreshToken };
  },
};

export default authService;
