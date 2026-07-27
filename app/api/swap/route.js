import { createClient } from '@supabase/supabase-js';
import { NextResponse } from 'next/server';

export async function POST(request) {
  const { stationId, accessToken } = await request.json();

  if (!stationId || !accessToken) {
    return NextResponse.json({ error: 'Missing stationId or accessToken.' }, { status: 400 });
  }

  const supabase = createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY,
    { global: { headers: { Authorization: `Bearer ${accessToken}` } } }
  );

  const { data: userData, error: userError } = await supabase.auth.getUser(accessToken);
  if (userError || !userData?.user) {
    return NextResponse.json({ error: 'Not signed in.' }, { status: 401 });
  }

  const { data: station, error: stationError } = await supabase
    .from('stations')
    .select('*')
    .eq('id', stationId)
    .single();

  if (stationError || !station) {
    return NextResponse.json({ error: 'Station not found.' }, { status: 404 });
  }

  const slots = [...station.slots];
  const readyIndex = slots.findIndex(p => p >= 70);
  if (readyIndex === -1) {
    return NextResponse.json({ error: 'No charged batteries here right now.' }, { status: 409 });
  }

  slots[readyIndex] = Math.floor(Math.random() * 15);

  const { error: updateError } = await supabase
    .from('stations')
    .update({ slots })
    .eq('id', stationId);

  if (updateError) {
    return NextResponse.json({ error: 'Could not update station.' }, { status: 500 });
  }

  const { error: swapError } = await supabase.from('swaps').insert({
    user_id: userData.user.id,
    station_id: station.id,
    station_name: station.name
  });

  if (swapError) {
    return NextResponse.json({ error: 'Swap recorded partially, refresh to check.' }, { status: 500 });
  }

  return NextResponse.json({ success: true, stationName: station.name });
}
