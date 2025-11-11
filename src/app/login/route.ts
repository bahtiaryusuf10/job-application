'use server';

import { createClient } from '@/utils/supabase/server';
import { NextResponse } from 'next/server';

export async function POST(req: Request) {
  // Get the data value
  const { email, password } = await req.json();

  const supabase = createClient();

  // Sign In
  const { data, error } = await supabase.auth.signInWithPassword({
    email,
    password,
  });

  console.log(data.session); // Get the access token

  const userData = data.user?.user_metadata;

  if (error)
    return NextResponse.json({
      error: 'Failed to sign in. ' + error.message,
    });

  return NextResponse.json({
    message: 'Login successful',
    data: userData,
  });
}
