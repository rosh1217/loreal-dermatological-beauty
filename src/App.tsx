import { ReactNode, useState } from 'react';
import { AuthProvider, useAuth } from '@/lib/AuthContext';
import { LocaleProvider, useLocale } from '@/lib/i18n';
import { SkinScanProvider } from '@/lib/SkinScanContext';
import Home from '@/views/Home';
import Auth from '@/views/Auth';
import CustomerDashboard from '@/views/CustomerDashboard';
import ProfessionalWorkspace from '@/views/ProfessionalWorkspace';
import SkinScanPage from '@/views/SkinScanPage';
import { Disclaimer } from '@/components/ui';

type View = 'home' | 'auth' | 'customer' | 'professional' | 'scan';
type CustomerTab = 'loop' | 'radar' | 'budget';

function Shell() {
  const { profile, signOut } = useAuth();
  const { t } = useLocale();
  const [view, setView] = useState<View>('home');
  const [customerTab, setCustomerTab] = useState<CustomerTab>('loop');

  const isCustomer = profile?.account_type === 'customer';
  const isPro = profile?.account_type === 'professional';

  const goto = (v: View) => {
    setView(v);
    window.scrollTo({ top: 0 });
  };

  const gotoCustomerTab = (tab: CustomerTab) => {
    setCustomerTab(tab);
    setView('customer');
    window.scrollTo({ top: 0 });
  };

  const accountSlot: ReactNode = (
    <>
      {isCustomer && (
        <button
          type="button"
          onClick={() => goto('customer')}
          className="rounded-full bg-dusty-rose px-4 py-2 text-[11px] font-bold uppercase tracking-[0.12em] text-white transition hover:bg-plum"
        >
          {t('nav.dashboard')}
        </button>
      )}
      {isPro && (
        <button
          type="button"
          onClick={() => goto('professional')}
          className="rounded-full bg-aubergine px-4 py-2 text-[11px] font-bold uppercase tracking-[0.12em] text-white transition hover:bg-plum"
        >
          {t('nav.workspace')}
        </button>
      )}
      {profile && (
        <button
          type="button"
          onClick={() => {
            signOut();
            goto('home');
          }}
          className="rounded-full border border-champagne/60 bg-white px-4 py-2 text-[11px] font-bold uppercase tracking-[0.12em] text-aubergine transition hover:bg-blush/50"
        >
          {t('nav.signOut')}
        </button>
      )}
      {!profile && (
        <button
          type="button"
          onClick={() => goto('auth')}
          className="rounded-full bg-aubergine px-4 py-2 text-[11px] font-bold uppercase tracking-[0.12em] text-white transition hover:bg-dusty-rose"
        >
          {t('nav.signIn')}
        </button>
      )}
    </>
  );

  if (view === 'home') {
    return (
      <div className="min-h-screen flex flex-col">
        <main className="flex-1">
          <Home
            onExplore={() => goto('auth')}
            onOpenScan={() => goto('scan')}
            onOpenSmartRoutine={() => gotoCustomerTab('budget')}
            onOpenDashboardTab={(t) => gotoCustomerTab(t)}
            accountSlot={accountSlot}
          />
        </main>
      </div>
    );
  }

  if (view === 'scan') {
    return (
      <div className="min-h-screen flex flex-col">
        <main className="flex-1">
          <SkinScanPage
            onBackHome={() => goto('home')}
            onOpenSmartRoutine={() => gotoCustomerTab('budget')}
            onOpenProLoop={() => gotoCustomerTab('loop')}
          />
        </main>
      </div>
    );
  }

  return (
    <div className="min-h-screen ambient-glow flex flex-col">
      <header className="sticky top-0 z-40 border-b border-soft-border bg-white/90 backdrop-blur-xl">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 py-3 md:px-8">
          <button onClick={() => goto('home')} className="flex flex-col text-left leading-none">
            <span className="font-display text-lg font-semibold uppercase tracking-[0.28em] text-aubergine">
              L’ORÉAL
            </span>
            <span className="mt-1 text-[9px] font-bold uppercase tracking-[0.22em] text-plum">
              Dermatological Beauty
            </span>
          </button>
          <nav className="flex items-center gap-2">
            <button
              onClick={() => goto('home')}
              className="rounded-full px-4 py-2 text-sm font-semibold text-body-grey transition hover:bg-lilac/60 hover:text-plum"
            >
              Home
            </button>
            <button
              onClick={() => goto('scan')}
              className="rounded-full px-4 py-2 text-sm font-semibold text-body-grey transition hover:bg-lilac/60 hover:text-plum"
            >
              Skin Scan
            </button>
            {isCustomer && view !== 'customer' && (
              <button
                onClick={() => goto('customer')}
                className="rounded-full bg-plum px-4 py-2 text-sm font-semibold text-white shadow-sm transition hover:bg-aubergine"
              >
                My dashboard
              </button>
            )}
            {isPro && view !== 'professional' && (
              <button
                onClick={() => goto('professional')}
                className="rounded-full bg-aubergine px-4 py-2 text-sm font-semibold text-white transition hover:bg-plum"
              >
                Workspace
              </button>
            )}
            {!profile && view !== 'auth' && (
              <button
                onClick={() => goto('auth')}
                className="rounded-full bg-aubergine px-4 py-2 text-sm font-semibold text-white transition hover:bg-plum"
              >
                Sign in
              </button>
            )}
            {profile && (
              <button
                onClick={() => {
                  signOut();
                  goto('home');
                }}
                className="rounded-full border border-soft-border bg-white px-4 py-2 text-sm font-semibold text-aubergine transition hover:bg-lilac"
              >
                Sign out
              </button>
            )}
          </nav>
        </div>
      </header>

      <main className="flex-1">
        {view === 'auth' && <Auth onDone={(v) => goto(v)} />}
        {view === 'customer' && (isCustomer || !profile) && (
          <CustomerDashboard initialTab={customerTab} onOpenScan={() => goto('scan')} />
        )}
        {view === 'professional' && (isPro || !profile) && <ProfessionalWorkspace />}
        {view === 'customer' && isPro && <ProfessionalWorkspace />}
        {view === 'professional' && isCustomer && (
          <CustomerDashboard initialTab={customerTab} onOpenScan={() => goto('scan')} />
        )}
      </main>

      <footer className="border-t border-champagne/30 bg-aubergine text-white">
        <div className="mx-auto max-w-7xl px-4 py-10 md:px-8">
          <div className="mb-6 flex flex-wrap items-center justify-between gap-4 border-b border-white/10 pb-6">
            <div>
              <p className="font-display text-xl font-semibold tracking-wide text-white">
                L’Oréal Dermatological Beauty
              </p>
              <p className="mt-1 text-xs text-white/65">
                Skin health, guided by dermatological science and trusted professionals.
              </p>
            </div>
            <button
              type="button"
              onClick={() => goto('scan')}
              className="rounded-full bg-dusty-rose px-5 py-2.5 text-[11px] font-bold uppercase tracking-[0.14em] text-white transition hover:bg-white hover:text-aubergine"
            >
              Scan Your Skin
            </button>
          </div>
          <p className="text-xs leading-relaxed text-white/65">
            These tools provide skincare guidance only. They do not diagnose, treat or prescribe medication.
            If a concern is serious or unclear, consult a pharmacist or dermatologist.
          </p>
          <p className="mt-2 text-[11px] text-white/45">
            Prototype concept for L’Oréal Dermatological Beauty. Product data is a sample catalogue for demonstration.
          </p>
        </div>
      </footer>
    </div>
  );
}

export default function App() {
  return (
    <LocaleProvider>
      <AuthProvider>
        <SkinScanProvider>
          <Shell />
        </SkinScanProvider>
      </AuthProvider>
    </LocaleProvider>
  );
}
