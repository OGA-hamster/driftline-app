'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { supabase } from '../lib/supabase';
import NavBar from './components/NavBar';

export default function HomePage() {
  const [stationCount, setStationCount] = useState('--');
  const [chargedCount, setChargedCount] = useState('--');
  const [mySwaps, setMySwaps] = useState(0);

  useEffect(() => {
    async function load() {
      const { data: stations } = await supabase.from('stations').select('slots');
      if (stations) {
        setStationCount(stations.length);
        const ready = stations.reduce(
          (sum, s) => sum + s.slots.filter(p => p >= 70).length,
          0
        );
        setChargedCount(ready);
      }
      const { data: userData } = await supabase.auth.getUser();
      if (userData?.user) {
        const { count } = await supabase
          .from('swaps')
          .select('*', { count: 'exact', head: true })
          .eq('user_id', userData.user.id);
        setMySwaps(count || 0);
      }
    }
    load();
  }, []);

  return (
    <>
      <NavBar />
      <main>
        <div className="hero">
          <div>
            <p className="eyebrow">live in {stationCount} stations across the city</p>
            <h1>
              Never plug in again. Just <span>swap</span> and go.
            </h1>
            <p className="lede">
              Pull up to any Driftline station, drop your dead battery, grab a
              charged one, and you're back on the road in seconds.
            </p>
            <div className="hero-ctas">
              <Link href="/map" className="btn-primary">
                Find a station
              </Link>
              <Link href="/account" className="btn-ghost">
                Create an account
              </Link>
            </div>
          </div>
          <div className="metric-grid" style={{ gridTemplateColumns: '1fr 1fr' }}>
            <div className="metric">
              <b>{stationCount}</b>
              <span>stations citywide</span>
            </div>
            <div className="metric">
              <b>{chargedCount}</b>
              <span>batteries ready now</span>
            </div>
            <div className="metric">
              <b>{mySwaps}</b>
              <span>your total swaps</span>
            </div>
            <div className="metric">
              <b>24/7</b>
              <span>station uptime</span>
            </div>
          </div>
        </div>
      </main>
    </>
  );
}
