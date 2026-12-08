import bcrypt from 'bcryptjs';
import crypto from 'crypto';
import { OAuth2Client } from 'google-auth-library';
import { env } from '../config/env';
import { ProviderProfile } from '../models/ProviderProfile';
import { User } from '../models/User';
import { ApiError } from '../utils/ApiError';
import { computeCompleteness } from '../utils/completeness';
import { signAuthToken } from '../utils/jwt';
import { dispatchNotification } from './emailService';

const googleClient = env.googleClientId ? new OAuth2Client(env.googleClientId) : null;

async function generateApplicationCode(): Promise<string> {
  const year = new Date().getFullYear();
  for (let i = 0; i < 6; i += 1) {
    const suffix = crypto.randomInt(1000, 9999);
    const code = `CB-${year}-${suffix}`;
    const exists = await ProviderProfile.exists({ applicationCode: code });
    if (!exists) return code;
  }
  return `CB-${year}-${Date.now().toString().slice(-5)}`;
}

function sanitizeUser(user: {
  _id: unknown;
  name: string;
  email: string;
  role: 'provider' | 'admin';
  authProvider: 'local' | 'google';
  avatarUrl?: string;
  createdAt?: Date;
}) {
  return {
    id: String(user._id),
    name: user.name,
    email: user.email,
    role: user.role,
    authProvider: user.authProvider,
    avatarUrl: user.avatarUrl || '',
    createdAt: user.createdAt,
  };
}

export async function registerProvider(input: {
  name: string;
  email: string;
  password: string;
  phone?: string;
}) {
  const normalizedEmail = input.email.trim().toLowerCase();
  const existing = await User.findOne({ email: normalizedEmail });
  if (existing) {
    throw ApiError.conflict('An account with this email address already exists', 'EMAIL_EXISTS');
  }

  const passwordHash = await bcrypt.hash(input.password, 12);
  const user = await User.create({
    name: input.name.trim(),
    email: normalizedEmail,
    passwordHash,
    role: 'provider',
    authProvider: 'local',
    lastLoginAt: new Date(),
  });

  const applicationCode = await generateApplicationCode();
  const profile = await ProviderProfile.create({
    userId: user._id,
    applicationCode,
    fullName: user.name,
    email: user.email,
    phone: input.phone?.trim() || '',
    status: 'draft',
    statusHistory: [
      {
        status: 'draft',
        changedBy: user._id,
        changedByName: user.name,
        changedByRole: 'provider',
        remarks: 'Onboarding profile created',
        changedAt: new Date(),
      },
    ],
  });

  await dispatchNotification({
    userId: String(user._id),
    recipientEmail: user.email,
    recipientName: user.name,
    type: 'welcome',
    subject: 'Welcome to CraftBridge — Complete Your Provider Profile',
    headline: 'Your Provider Onboarding Has Started',
    bodyText: `Your application reference is ${applicationCode}. Complete your profile details, select your service categories, add your coverage area, and upload your verification documents to submit for approval.`,
  });

  const token = signAuthToken({
    userId: String(user._id),
    email: user.email,
    role: user.role,
  });

  return {
    token,
    user: sanitizeUser(user),
    profile,
    completeness: computeCompleteness(profile),
  };
}

export async function loginUser(input: { email: string; password: string }) {
  const normalizedEmail = input.email.trim().toLowerCase();
  const user = await User.findOne({ email: normalizedEmail }).select('+passwordHash');

  if (!user) {
    throw ApiError.unauthorized('Invalid email or password', 'INVALID_CREDENTIALS');
  }

  if (!user.passwordHash) {
    throw ApiError.unauthorized(
      'This account uses Google Sign-In. Please continue with Google.',
      'GOOGLE_ACCOUNT_ONLY'
    );
  }

  const isMatch = await user.comparePassword(input.password);
  if (!isMatch) {
    throw ApiError.unauthorized('Invalid email or password', 'INVALID_CREDENTIALS');
  }

  if (!user.isActive) {
    throw ApiError.forbidden('Your account has been deactivated. Contact support.', 'ACCOUNT_INACTIVE');
  }

  user.lastLoginAt = new Date();
  await user.save();

  const profile =
    user.role === 'provider' ? await ProviderProfile.findOne({ userId: user._id }) : null;

  const token = signAuthToken({
    userId: String(user._id),
    email: user.email,
    role: user.role,
  });

  return {
    token,
    user: sanitizeUser(user),
    profile,
    completeness: profile ? computeCompleteness(profile) : null,
  };
}

export async function authenticateWithGoogle(idToken: string) {
  if (!googleClient || !env.googleClientId) {
    throw ApiError.badRequest(
      'Google OAuth is not configured on this server (missing GOOGLE_CLIENT_ID)',
      undefined,
      'GOOGLE_NOT_CONFIGURED'
    );
  }

  let ticket;
  try {
    ticket = await googleClient.verifyIdToken({
      idToken,
      audience: env.googleClientId,
    });
  } catch {
    throw ApiError.unauthorized('Invalid or expired Google credential', 'GOOGLE_TOKEN_INVALID');
  }

  const payload = ticket.getPayload();
  if (!payload || !payload.email || payload.email_verified !== true) {
    throw ApiError.unauthorized(
      'Google account email must be verified before signing in',
      'GOOGLE_EMAIL_UNVERIFIED'
    );
  }

  const email = payload.email.toLowerCase();
  let user = await User.findOne({ email });

  if (user && !user.isActive) {
    throw ApiError.forbidden('Your account has been deactivated. Contact support.', 'ACCOUNT_INACTIVE');
  }

  if (user && user.role === 'admin') {
    throw ApiError.forbidden(
      'Admin accounts must sign in with password credentials',
      'GOOGLE_ADMIN_DISABLED'
    );
  }

  if (!user) {
    user = await User.create({
      name: payload.name || email.split('@')[0],
      email,
      role: 'provider',
      authProvider: 'google',
      googleId: payload.sub,
      avatarUrl: payload.picture || '',
      lastLoginAt: new Date(),
    });

    const applicationCode = await generateApplicationCode();
    await ProviderProfile.create({
      userId: user._id,
      applicationCode,
      fullName: user.name,
      email: user.email,
      status: 'draft',
      statusHistory: [
        {
          status: 'draft',
          changedBy: user._id,
          changedByName: user.name,
          changedByRole: 'provider',
          remarks: 'Onboarding profile created via Google Sign-In',
          changedAt: new Date(),
        },
      ],
    });

    await dispatchNotification({
      userId: String(user._id),
      recipientEmail: user.email,
      recipientName: user.name,
      type: 'welcome',
      subject: 'Welcome to CraftBridge — Complete Your Provider Profile',
      headline: 'Your Provider Onboarding Has Started',
      bodyText: `Your application reference is ${applicationCode}. Complete your profile details and upload verification documents to submit for approval.`,
    });
  } else {
    if (!user.googleId) {
      user.googleId = payload.sub;
    }
    user.lastLoginAt = new Date();
    await user.save();
  }

  const profile =
    user.role === 'provider' ? await ProviderProfile.findOne({ userId: user._id }) : null;

  const token = signAuthToken({
    userId: String(user._id),
    email: user.email,
    role: user.role,
  });

  return {
    token,
    user: sanitizeUser(user),
    profile,
    completeness: profile ? computeCompleteness(profile) : null,
  };
}

export async function getCurrentSession(userId: string) {
  const user = await User.findById(userId);
  if (!user) {
    throw ApiError.notFound('User account not found');
  }

  const profile =
    user.role === 'provider' ? await ProviderProfile.findOne({ userId: user._id }) : null;

  return {
    user: sanitizeUser(user),
    profile,
    completeness: profile ? computeCompleteness(profile) : null,
  };
}
