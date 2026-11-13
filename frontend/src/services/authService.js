import { supabase } from '../supabase';

/**
 * Logs in an existing user using email and password.
 */
export async function loginUser({ identifier, password }) {
  const email = (identifier || '').trim();

  if (!email) {
    return { success: false, errorKey: 'errEmptyIdentifier' };
  }

  if (!email.includes('@')) {
    return { success: false, errorKey: 'errInvalidIdentifier' };
  }

  if (!password || password.length < 6) {
    return { success: false, errorKey: 'errShortPassword' };
  }

  const { data, error } = await supabase.auth.signInWithPassword({
    email,
    password
  });

  if (error) {
  console.error('login error:', error.message);

  return {
    success: false,
    errorKey: 'errInvalidIdentifier',
    error: error.message
  };
}

  localStorage.setItem(
    'virasat_user_session',
    JSON.stringify(data.user)
  );

  return {
    success: true,
    user: data.user
  };
}

/**
 * Registers a new user using Supabase.
 */
export async function registerUser({ email, password, confirmPassword }) {
  const cleanEmail = (email || '').trim();

  if (!cleanEmail) {
    return { success: false, errorKey: 'errEmptyEmail' };
  }

  if (!cleanEmail.includes('@')) {
    return { success: false, errorKey: 'errInvalidEmail' };
  }

  if (!password || password.length < 6) {
    return { success: false, errorKey: 'errShortPassword' };
  }

  if (password !== confirmPassword) {
    return { success: false, errorKey: 'errPasswordMismatch' };
  }

  const { data, error } = await supabase.auth.signUp({
    email: cleanEmail,
    password
  });

  if (error) {
    return {
      success: false,
      errorKey: 'errInvalidEmail',
      error: error.message
    };
  }

  return {
    success: true,
    user: data.user
  };
}

/**
 * Retrieves the currently logged-in user.
 */
export function getCurrentUser() {
  try {
    const saved = localStorage.getItem('virasat_user_session');
    return saved ? JSON.parse(saved) : null;
  } catch {
    return null;
  }
}

/**
 * Logs out the current user.
 */
export async function logoutUser() {
  await supabase.auth.signOut();
  localStorage.removeItem('virasat_user_session');
}