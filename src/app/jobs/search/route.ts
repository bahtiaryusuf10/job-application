import { createClient } from '@/utils/supabase/server';
import { NextResponse } from 'next/server';
import { NextRequest } from 'next/server';

export async function GET(req: NextRequest) {
  const supabase = createClient();

  // Get user auth data
  const {
    data: { user },
    error: userErr,
  } = await supabase.auth.getUser();

  if (userErr || !user) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const { searchParams } = req.nextUrl;

  // Get location and salary from url
  const location = searchParams.get('location');

  let salary: number | undefined;
  const salaryStr = searchParams.get('salary');

  if (salaryStr !== null) {
    const n = Number(salaryStr);
    if (Number.isFinite(n)) salary = n; // Not NaN and Infinity
  }

  if (salary === undefined) {
    // Search the key = 'salary > 5000000'
    const key = Array.from(searchParams.keys()).find((k) =>
      /^salary>(\d+)$/.test(k)
    );

    // If any
    if (key) {
      const n = Number(key.split('>')[1]);
      if (Number.isFinite(n)) salary = n;
    }
  }

  let query = supabase.from('jobs').select('*');

  // Concate location and salary to query
  if (location) {
    query = query.ilike('location', `%${location}%`);
  }

  if (Number.isFinite(salary)) {
    query = query.gte('salary_min', salary);
  }

  // Fetch jobs data
  const { data: jobs, error } = await query;

  if (error)
    return NextResponse.json(
      { error: 'Failed to fetch Jobs data. ' + error.message },
      { status: 403 }
    );

  return NextResponse.json({ message: 'Fetch data successful', data: jobs });
}
