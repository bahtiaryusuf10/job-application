'use server';

import { createClient } from '@/utils/supabase/server';
import { NextResponse } from 'next/server';

export async function POST(req: Request) {
  // Get the data value
  const { email, password, role } = await req.json();

  // Checking for accesible role
  if (!['jobseeker', 'employer'].includes(role)) {
    return NextResponse.json({ error: 'Invalid role' }, { status: 400 });
  }

  const supabase = createClient();

  // Sign Up
  const { data, error } = await supabase.auth.signUp({
    email,
    password,
    options: { data: { role } },
  });

  if (error)
    return NextResponse.json({
      error: 'Failed to sign up. ' + error.message,
    });

  // Insert role and user id to public.profiles
  const { error: profileErr } = await supabase.from('profiles').insert([
    {
      id: data.user?.id,
      role: role,
    },
  ]);

  const userData = data?.user?.user_metadata;

  if (profileErr) return NextResponse.json({ error: profileErr.message });

  return NextResponse.json({ message: 'Register successful', data: userData });
}
