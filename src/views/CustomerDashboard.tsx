import { useEffect, useState } from 'react';
import {
  ChevronLeft,
  ChevronRight,
  HeartPulse,
  LayoutGrid,
  Menu,
  Radar,
  ScanFace,
  Wallet,
  X,
} from 'lucide-react';
import { Disclaimer } from '@/components/ui';
import BrandProductExplorer from '@/components/BrandProductExplorer';
import ProLoop from './customer/ProLoop';
import CollisionRadar from './customer/CollisionRadar';
import BudgetSmart from './customer/BudgetSmart';

const TABS = [
  { id: 'loop', label: 'Pharmacist & Doctor Loop', short: 'Pro Loop', icon: HeartPulse, accent: 'bg-soft-pink text-plum' },
  { id: 'radar', label: 'Ingredient Collision Radar', short: 'Radar', icon: Radar, accent: 'bg-lilac text-plum' },
  { id: 'budget', label: 'Budget-Smart Routine', short: 'Routine', icon: Wallet, accent: 'bg-[#477A65]/15 text-[#335C4B]' },
] as const;

type TabId = (typeof TABS)[number]['id'];

export default function CustomerDashboard({
  initialTab = 'loop',
  onOpenScan,
}: {
  initialTab?: TabId;
  onOpenScan?: () => void;
}) {
  const [tab, setTab] = useState<TabId>(initialTab);
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [showLibrary, setShowLibrary] = useState(false);

  useEffect(() => {
    setTab(initialTab);
  }, [initialTab]);

  const selectTab = (id: TabId) => {
    setTab(id);
    setShowLibrary(false);
    setMobileOpen(false);
  };

  const renderNavItems = (isMobile = false) => (
    <nav className="space-y-1.5" aria-label="Dashboard navigation">
      {TABS.map(({ id, label, icon: Icon }) => {
        const active = !showLibrary && tab === id;
        return (
          <button
            key={id}
            type="button"
            onClick={() => selectTab(id)}
            title={collapsed && !isMobile ? label : undefined}
            className={`flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left text-sm font-semibold transition-all duration-200 ${
              active
                ? 'bg-plum text-white shadow-sm'
                : 'text-body-grey hover:bg-lilac/70 hover:text-plum'
            }`}
          >
            <Icon className="h-4 w-4 shrink-0" />
            {(!collapsed || isMobile) && <span className="truncate">{label}</span>}
          </button>
        );
      })}

      <button
        type="button"
        onClick={() => {
          setShowLibrary(true);
          setMobileOpen(false);
        }}
        title={collapsed && !isMobile ? 'Product library' : undefined}
        className={`flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left text-sm font-semibold transition-all duration-200 ${
          showLibrary
            ? 'bg-plum text-white shadow-sm'
            : 'text-body-grey hover:bg-lilac/70 hover:text-plum'
        }`}
      >
        <LayoutGrid className="h-4 w-4 shrink-0" />
        {(!collapsed || isMobile) && <span className="truncate">Five-brand library</span>}
      </button>

      {onOpenScan && (
        <div className="pt-3 mt-3 border-t border-soft-border">
          <button
            type="button"
            onClick={() => {
              setMobileOpen(false);
              onOpenScan();
            }}
            title={collapsed && !isMobile ? 'Skin Scan' : undefined}
            className="flex w-full items-center gap-3 rounded-xl border border-mauve/60 bg-lilac/60 px-3 py-2.5 text-left text-sm font-semibold text-plum transition hover:bg-lilac"
          >
            <ScanFace className="h-4 w-4 shrink-0" />
            {(!collapsed || isMobile) && <span className="truncate">Open Skin Scan</span>}
          </button>
        </div>
      )}
    </nav>
  );

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 md:px-8 md:py-10 animate-fadeIn">
      {/* Mobile top bar */}
      <div className="mb-5 flex items-center justify-between gap-3 lg:hidden">
        <div>
          <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-plum">Customer dashboard</p>
          <h1 className="font-display text-2xl font-semibold text-aubergine">Skin-health workspace</h1>
        </div>
        <button
          type="button"
          onClick={() => setMobileOpen(true)}
          aria-label="Open dashboard menu"
          className="inline-flex items-center gap-2 rounded-xl border border-soft-border bg-white px-3.5 py-2 text-xs font-semibold text-aubergine shadow-sm hover:bg-lilac/60"
        >
          <Menu className="h-4 w-4" /> Menu
        </button>
      </div>

      {/* Mobile drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden" role="dialog" aria-modal="true" aria-label="Dashboard menu">
          <button
            type="button"
            onClick={() => setMobileOpen(false)}
            className="absolute inset-0 bg-aubergine/40 backdrop-blur-sm"
            aria-label="Close menu"
          />
          <aside className="relative flex h-full w-72 max-w-[82vw] flex-col bg-white p-5 shadow-2xl animate-dropIn">
            <div className="mb-6 flex items-center justify-between border-b border-soft-border pb-4">
              <span className="font-display text-lg font-semibold text-aubergine">Workspace</span>
              <button
                type="button"
                onClick={() => setMobileOpen(false)}
                className="rounded-lg border border-soft-border p-1.5 text-aubergine hover:bg-lilac"
                aria-label="Close menu"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            {renderNavItems(true)}
          </aside>
        </div>
      )}

      <div className="flex flex-col gap-6 lg:flex-row">
        {/* Desktop collapsible sidebar */}
        <aside
          className={`hidden shrink-0 lg:block transition-all duration-200 ease-out ${
            collapsed ? 'w-[76px]' : 'w-64'
          }`}
        >
          <div className="sticky top-24 rounded-card border border-soft-border bg-white p-3.5 shadow-card">
            <div className={`mb-4 flex items-center ${collapsed ? 'justify-center' : 'justify-between px-1.5'}`}>
              {!collapsed && (
                <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-plum">Workspace</p>
              )}
              <button
                type="button"
                onClick={() => setCollapsed((c) => !c)}
                aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
                className="rounded-lg border border-soft-border p-1.5 text-body-grey transition hover:bg-lilac hover:text-plum"
              >
                {collapsed ? <ChevronRight className="h-4 w-4" /> : <ChevronLeft className="h-4 w-4" />}
              </button>
            </div>
            {renderNavItems(false)}
          </div>
        </aside>

        {/* Main content */}
        <div className="min-w-0 flex-1">
          <header className="mb-6 hidden flex-wrap items-end justify-between gap-4 lg:flex">
            <div>
              <p className="text-xs font-bold uppercase tracking-[0.18em] text-plum">Customer dashboard</p>
              <h1 className="mt-1 font-display text-3xl font-semibold text-aubergine md:text-4xl">
                {showLibrary ? 'Five-brand product library' : TABS.find((t) => t.id === tab)?.label}
              </h1>
            </div>
            {onOpenScan && (
              <button
                type="button"
                onClick={onOpenScan}
                className="inline-flex items-center gap-2 rounded-full bg-plum px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-aubergine"
              >
                <ScanFace className="h-4 w-4" /> Update Skin Scan
              </button>
            )}
          </header>

          {showLibrary ? (
            <div className="glass-card p-5 md:p-7 animate-fadeIn">
              <BrandProductExplorer />
            </div>
          ) : (
            <div className="animate-fadeIn">
              {tab === 'loop' && <ProLoop onOpenScan={onOpenScan} />}
              {tab === 'radar' && <CollisionRadar />}
              {tab === 'budget' && (
                <BudgetSmart onOpenScan={onOpenScan} onTalkToPro={() => selectTab('loop')} />
              )}
            </div>
          )}

          <Disclaimer className="mt-8 rounded-2xl border border-soft-border bg-white p-4" />
        </div>
      </div>
    </div>
  );
}
