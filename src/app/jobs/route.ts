'use server';

import { createClient } from '@/utils/supabase/server';
import { NextResponse } from 'next/server';

export async function POST(req: Request) {
  // Get the data value
  const { title, description, company_name, salary_min, salary_max, location } =
    await req.json();

  const supabase = createClient();

  // Get user auth data
  const {
    data: { user },
    error: userErr,
  } = await supabase.auth.getUser();

  if (userErr || !user) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  // Insert job data
  const { data, error } = await supabase
    .from('jobs')
    .insert([
      {
        title: title,
        description: description,
        company_name: company_name,
        salary_min: salary_min,
        salary_max: salary_max,
        location: location,
        employer_id: user.id,
      },
    ])
    .select(); // Required for show new data on the return

  if (error)
    return NextResponse.json(
      { error: 'Failed to post a Job. ' + error.message },
      { status: 403 }
    );

  return NextResponse.json({ message: 'Job posted', data: data });
}

export async function GET() {
  const supabase = createClient();

  // Get user auth data
  const {
    data: { user },
    error: userErr,
  } = await supabase.auth.getUser();

  if (userErr || !user) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  // Fetch jobs data
  const { data, error } = await supabase.from('jobs').select('*');

  if (error)
    return NextResponse.json(
      { error: 'Failed to fetch Jobs data.' + error.message },
      { status: 403 }
    );

  return NextResponse.json({ message: 'Fetch data successful', data: data });
}
