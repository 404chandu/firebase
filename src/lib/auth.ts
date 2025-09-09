
'use server';

import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';

const COOKIE_NAME = 'auth_session';

export async function getSession() {
  const cookieStore = cookies();
  return cookieStore.get(COOKIE_NAME);
}

export async function login(email: string) {
  // In a real app, you would validate user credentials here.
  // For this simulation, we'll just set the cookie.
  cookies().set(COOKIE_NAME, email, {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    maxAge: 60 * 60 * 24 * 7, // One week
    path: '/',
  });

  // Redirect to the home page after login.
  redirect('/');
}

export async function signup(email: string) {
  // In a real app, you would create a new user record here.
  // For this simulation, we'll just set the cookie.
  cookies().set(COOKIE_NAME, email, {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    maxAge: 60 * 60 * 24 * 7, // One week
    path: '/',
  });

  // Redirect to the home page after signup.
  redirect('/');
}

export async function logout() {
  // Clear the authentication cookie.
  cookies().delete(COOKIE_NAME);

  // Redirect to the home page after logout.
  redirect('/');
}
