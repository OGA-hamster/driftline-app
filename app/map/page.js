'use client';

import { useEffect, useState } from 'react';
import { supabase } from '../../lib/supabase';
import NavBar from '../components/NavBar';
import Toast from '../components/Toast';

function fillColor(pct) {
  if (pct >= 70) return 'linear-gradient(180deg, var(--cyan), var(--green))';
  if (pct >= 30) return 'linear-gradient(180deg, var(--violet), var(--violet-dim))';
  return 'linear-gradient(180deg, var(--red), #7a2a21)';
}

export default function MapPage() {
  const [stations, setStations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [signedIn, setSignedIn] = useState(false);
  const [toast, setToast] = useState({ message: '', visible: false });

  function showToast(message) {
    setToast({ message, visible: true });
    setTimeout(() => setToast({ message: '', visible: false }), 2400);
  }

  async function loadStations() {
    const { data, error } = await supabase.from('stations').select('*').order('id');
    if (!error && data) setStations(data);
    setLoading(false);
  }

  useEffect(() => {
    loadStations();
    supabase.auth.getUser().then(({ data }) => setSignedIn(!!data?.user));
  }, []);

  async function handleSwap(stationId) {
    const { data: sessionData } = await supabase.auth.getSession();
    const accessToken = sessionData?.session?.access_token;
    if (!accessToken) {
      showToast('Sign in first to swap a battery.');
      return;
    }
    const res = await fetch('/api/swap', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ stationId, accessToken })
    });
    const result = await res.json();
    if (!res.ok) {
      showToast(result.error || 'Could not complete swap.');
      return;
    }
    showToast(`Swapped at ${result.stationName}. Enjoy the ride.`);
    loadStations();
  }

  return (
    <>
      <NavBar />
      <main>
        <div className="section-head">
          <p className="eyebrow">Live network</p>
          <h2>Pick a station and swap.</h2>
        </div>
        {loading ? (
          <p className="empty-state">Loading stations…</p>
        ) : (
          <div className="station-grid">
            {stations.map(st => {
              const readyCount = st.slots.filter(p => p >= 70).length;
              return (
                <div className="station-card" key={st.id}>
                  <div className="station-top">
                    <h3>{st.name}</h3>
                    <span className="dist">{st.distance_miles} mi</span>
                  </div>
                  <div className="battery-row">
                    {st.slots.map((p, i) => (
                      <div className="slot" key={i}>
                        <span className="pct">{p}%</span>
                        <div className="fill" style={{ height: `${p}%`, background: fillColor(p) }} />
                      </div>
                    ))}
                  </div>
                  <div className="station-foot">
                    <span>{readyCount} ready</span>
                    <span>24/7</span>
                  </div>
                  <button
                    className="swap-btn"
                    disabled={readyCount === 0}
                    onClick={() => handleSwap(st.id)}
                  >
                    {signedIn ? 'Swap here' : 'Sign in to swap'}
                  </button>
                </div>
              );
            })}
          </div>
        )}
      </main>
      <Toast message={toast.message} visible={toast.visible} />
    </>
  );
}
