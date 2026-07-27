'use client';

import { useEffect, useState } from 'react';
import { supabase } from '../../lib/supabase';
import NavBar from '../components/NavBar';

export default function HistoryPage() {
  const [user, setUser] = useState(null);
  const [swaps, setSwaps] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function load() {
      const { data: userData } = await supabase.auth.getUser();
      setUser(userData?.user || null);
      if (userData?.user) {
        const { data } = await supabase
          .from('swaps')
          .select('station_name, created_at')
          .eq('user_id', userData.user.id)
          .order('created_at', { ascending: false });
        setSwaps(data || []);
      }
      setLoading(false);
    }
    load();
  }, []);

  return (
    <>
      <NavBar />
      <main>
        <div className="section-head">
          <p className="eyebrow">Your swap log</p>
          <h2>Swap history.</h2>
        </div>
        {loading ? (
          <p className="empty-state">Loading…</p>
        ) : !user ? (
          <p className="empty-state">Sign in to see your swap history.</p>
        ) : swaps.length === 0 ? (
          <p className="empty-state">No swaps yet. Head to the station map to make your first one.</p>
        ) : (
          <table className="history-table">
            <thead>
              <tr>
                <th>Date</th>
                <th>Station</th>
              </tr>
            </thead>
            <tbody>
              {swaps.map((s, i) => (
                <tr key={i}>
                  <td>{new Date(s.created_at).toLocaleString()}</td>
                  <td>{s.station_name}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </main>
    </>
  );
}
