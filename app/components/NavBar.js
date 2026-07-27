'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useEffect, useState } from 'react';
import { supabase } from '../../lib/supabase';

const tabs = [
  { href: '/', label: 'home' },
  { href: '/map', label: 'station map' },
  { href: '/account', label: 'account' },
  { href: '/history', label: 'history' }
];

export default function NavBar() {
  const pathname = usePathname();
  const [email, setEmail] = useState(null);

  useEffect(() => {
    supabase.auth.getUser().then(({ data }) => {
      setEmail(data?.user?.email || null);
    });
    const { data: listener } = supabase.auth.onAuthStateChange((_event, session) => {
      setEmail(session?.user?.email || null);
    });
    return () => listener.subscription.unsubscribe();
  }, []);

  return (
    <header>
      <nav>
        <Link href="/" className="logo">
          <span className="logo-dot"></span>driftline
        </Link>
        <div className="tabs">
          {tabs.map(t => (
            <Link
              key={t.href}
              href={t.href}
              className={'tab-btn' + (pathname === t.href ? ' active' : '')}
            >
              {t.label}
            </Link>
          ))}
        </div>
        <span className="pill-account">{email || 'not signed in'}</span>
      </nav>
    </header>
  );
}
