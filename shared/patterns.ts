/* -------------------------------------------------------------------------- */
/* Constants                                                                  */
/* -------------------------------------------------------------------------- */

/** Error message of the string type. */
export const STRING_ERROR_MESSAGE = 'must be a string.';

/** Error message of the number type. */
export const NUMBER_ERROR_MESSAGE = 'must be a number.';

/** Error message of the integer number. */
export const INTEGER_ERROR_MESSAGE = 'must be an integer.';

/** Error message: string must be not empty and be required. */
export const EMPTY_STRING_ERROR_MESSAGE = 'cannot be empty.';

/**
 * Hex string of 64 characters.
 */
export const SECRET_REGEX = /^[0-9a-fA-F]{128}$/;

/**
 * Local URLs.
 */
export const URL_REGEX =
  /^(https?:\/\/(localhost|127\.0\.0\.1)(:\d+)?(\/.*)?|cloudinary:\/\/.*)$/;

/**
 *
 */
export const JWT_REGEX = /^[A-Za-z0-9_-]+\.[A-Za-z0-9_-]+\.[A-Za-z0-9_-]+$/;

/**
 * 3-30 characters, alphanumeric, accepting hyphens/underscores/periods.
 */
export const USERNAME_REGEX = /^[a-zA-Z0-9.-]{3,30}$/;

/**
 * email validator RFC 5322
 */
export const EMAIL_REGEX =
  /^[a-zA-Z0-9.!#$%&'*+/=?^_`{|}~-]+@[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?(?:\.[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?)*$/;

/**
 * Minimum 8 character, 1 uppercase, 1 lowercase, 1 digit, 1 special character
 */
export const PASSWORD_REGEX =
  /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[\W_]).{8,}$/;

/**
 * 1-150 characters
 */
export const DISPLAY_NAME_REGEX = /^.{1,150}$/;

/**
 * Maximum 160 characters
 */
export const BIO_REGEX = /^.{0,160}$/;

/**
 * User | Moderator | Admin
 */
export const ROLES_LIST = ['Admin', 'Moderator', 'User'];

/**
 * active | suspended | banned | deleted
 */
export const ACCOUNT_STATUS_LIST = ['active', 'suspended', 'banned', 'deleted'];

/* -------------------------------------------------------------------------- */
/* Types                                                                      */
/* -------------------------------------------------------------------------- */

/**
 * This type is a reusable object for each validator key that includes a RegEx
 * pattern.
 */
interface ObjectWithPattern {
  readonly pattern: RegExp;
  readonly message: string;
}

/**
 * Reusable object for each validator key, which includes a enum array
 */
interface ObjectWithMinMax {
  readonly min: number;
  readonly max: number;
  readonly message: string;
}

/**
 * Reusable object for each validator key, which includes a enum array
 */
interface ObjectWithEnum {
  readonly enum: Array<string>;
  readonly message: string;
}

/**
 * Type of each property from the object validator
 */
interface Validator {
  readonly general: {
    readonly secret: ObjectWithPattern;
    readonly url: ObjectWithPattern;
    readonly jwt: ObjectWithPattern;
  };
  readonly user: {
    readonly username: ObjectWithPattern;
    readonly email: ObjectWithPattern;
    readonly password: ObjectWithPattern;
    readonly displayName: ObjectWithPattern;
    readonly age: ObjectWithMinMax;
    readonly bio: ObjectWithPattern;
    readonly role: ObjectWithEnum;
    readonly accountStatus: ObjectWithEnum;
  };
}

/* -------------------------------------------------------------------------- */
/* Object of validators                                                       */
/* -------------------------------------------------------------------------- */

/**
 * Object which contains all the validators of the system
 */
export const VALIDATOR: Validator = Object.freeze({
  general: Object.freeze({
    secret: Object.freeze({
      pattern: SECRET_REGEX,
      message:
        'must be a 64-byte hex string (exactly 128 hexadecimal characters).',
    }),
    url: Object.freeze({
      pattern: URL_REGEX,
      message: 'must be a valid URL.',
    }),
    jwt: Object.freeze({
      pattern: JWT_REGEX,
      message: 'must be a valid JSON web token.',
    }),
  }),
  user: Object.freeze({
    username: Object.freeze({
      pattern: USERNAME_REGEX,
      message:
        'must be lowercase and 3 to 30 characters long. You can use letters, numbers, hyphens (-), underscores (_), and dots (.).',
    }),
    email: Object.freeze({
      pattern: EMAIL_REGEX,
      message: 'must be a valid email address.',
    }),
    password: Object.freeze({
      pattern: PASSWORD_REGEX,
      // message:
      //   'must have at least eight characters, including at least one uppercase letter, one lowercase letter, one number and one special character.',
      message:
        'must be at least 8 characters long and includes: an uppercase letter (A-Z); a lowercase letter (a-z); a number (0-9); and a special character (like !, @, #, $, _)',
    }),
    displayName: Object.freeze({
      pattern: DISPLAY_NAME_REGEX,
      message: 'must be 1-150 characters.',
    }),
    age: Object.freeze({
      min: 18,
      max: 99,
      message: 'must be from 18 to 99.',
    }),
    bio: Object.freeze({
      pattern: BIO_REGEX,
      message: 'must be maximum 160 characters.',
    }),
    role: Object.freeze({
      enum: ROLES_LIST,
      message: "must be 'Admin', 'Moderator', or 'User'.",
    }),
    accountStatus: Object.freeze({
      enum: ACCOUNT_STATUS_LIST,
      message: "must be 'active', 'suspended', 'banned', or 'deleted'.",
    }),
  }),
});
