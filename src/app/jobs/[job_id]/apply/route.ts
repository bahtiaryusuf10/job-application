'use server';

import { createClient } from '@/utils/supabase/server';
import { NextResponse } from 'next/server';

export async function POST(
  req: Request,
  { params }: { params: { job_id: string } }
) {
  const { job_id } = await params; // Get job id from url
  const jobId = parseInt(job_id, 10);

  // If not a number
  if (isNaN(jobId)) {
    return NextResponse.json({ error: 'Invalid job Id' }, { status: 400 });
  }

  const supabase = createClient();

  // Get user auth data
  const {
    data: { user },
    error: userErr,
  } = await supabase.auth.getUser();

  if (userErr || !user) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  // Create application date
  const now = new Date().toISOString();

  // Insert application data
  const { data, error } = await supabase
    .from('applications')
    .insert({
      job_id: jobId,
      user_id: user.id,
      date: now,
    })
    .select();

  if (error)
    return NextResponse.json(
      { error: 'Failed to apply for Job. ' + error.message },
      { status: 403 }
    );

  return NextResponse.json({ message: 'Application successful', data: data });
}
