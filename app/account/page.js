'use client';

import { useEffect, useState } from 'react';
import { supabase } from '../../lib/supabase';
import NavBar from '../components/NavBar';

export default function AccountPage() {
  const [user, setUser] = useState(null);
  const [mode, setMode] = useState('login');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [swapCount, setSwapCount] = useState(0);

  async function refreshUser() {
    const { data } = await supabase.auth.getUser();
    setUser(data?.user || null);
    if (data?.user) {
      const { count } = await supabase
        .from('swaps')
        .select('*', { count: 'exact', head: true })
        .eq('user_id', data.user.id);
      setSwapCount(count || 0);
    }
  }

  useEffect(() => {
    refreshUser();
  }, []);

  async function submit(e) {
    e.preventDefault();
    setError('');
    if (!email || !password) {
      setError('Enter an email and password to continue.');
      return;
    }
    if (mode === 'signup') {
      const { error: signUpError } = await supabase.auth.signUp({
        email,
        password,
        options: { data: { full_name: name || 'Rider' } }
      });
      if (signUpError) {
        setError(signUpError.message);
        return;
      }
    } else {
      const { error: signInError } = await supabase.auth.signInWithPassword({ email, password });
      if (signInError) {
        setError(signInError.message);
        return;
      }
    }
    await refreshUser();
  }

  async function logout() {
    await supabase.auth.signOut();
    setUser(null);
  }

  return (
    <>
      <NavBar />
      <main>
        <div className="section-head">
          <p className="eyebrow">Your account</p>
          <h2>{user ? 'Your profile' : mode === 'login' ? 'Sign in' : 'Create a profile'}</h2>
        </div>

        {user ? (
          <div className="profile-card">
            <div className="profile-row">
              <span>Name</span>
              <span>{user.user_metadata?.full_name || 'Rider'}</span>
            </div>
            <div className="profile-row">
              <span>Email</span>
              <span>{user.email}</span>
            </div>
            <div className="profile-row">
              <span>Total swaps</span>
              <span>{swapCount}</span>
            </div>
            <button className="logout-btn" onClick={logout}>
              Sign out
            </button>
          </div>
        ) : (
          <form className="auth-box" onSubmit={submit}>
            {mode === 'signup' && (
              <>
                <label>Name</label>
                <input
                  type="text"
                  placeholder="Alex Rivera"
                  value={name}
                  onChange={e => setName(e.target.value)}
                />
              </>
            )}
            <label>Email</label>
            <input
              type="email"
              placeholder="you@example.com"
              value={email}
              onChange={e => setEmail(e.target.value)}
            />
            <label>Password</label>
            <input
              type="password"
              placeholder="At least 6 characters"
              value={password}
              onChange={e => setPassword(e.target.value)}
            />
            <button type="submit" className="btn-primary" style={{ width: '100%', marginTop: 20 }}>
              {mode === 'login' ? 'Sign in' : 'Create profile'}
            </button>
            {error && <div className="error-msg">{error}</div>}
            <div className="auth-switch">
              {mode === 'login' ? 'New here?' : 'Already have a profile?'}
              <button type="button" onClick={() => setMode(mode === 'login' ? 'signup' : 'login')}>
                {mode === 'login' ? 'Create a profile' : 'Sign in'}
              </button>
            </div>
          </form>
        )}
      </main>
    </>
  );
}
