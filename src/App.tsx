import { useState } from 'react';
import { ArrowDownToLine } from 'lucide-react';
import { OverviewView } from './components/OverviewView';
import { BusinessPlanView } from './components/BusinessPlanView';
import { FinancialModelView } from './components/FinancialModelView';
import { RegistersView } from './components/RegistersView';

type ActiveTab = 'overview' | 'plan' | 'financials' | 'registers';

export default function App() {
  const [activeTab, setActiveTab] = useState<ActiveTab>('overview');
  const [selectedChapter, setSelectedChapter] = useState<number>(1);

  const handleNavigate = (tab: ActiveTab, chapterNum?: number) => {
    setActiveTab(tab);
    if (chapterNum !== undefined) {
      setSelectedChapter(chapterNum);
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const jumpToDeliverables = () => {
    if (activeTab !== 'overview') {
      setActiveTab('overview');
      setTimeout(() => {
        document.getElementById('deliverables-vault')?.scrollIntoView({ behavior: 'smooth' });
      }, 60);
    } else {
      document.getElementById('deliverables-vault')?.scrollIntoView({ behavior: 'smooth' });
    }
  };

  return (
    <div className="min-h-screen bg-[#FBF9F5] text-[#1C1917]">
      {/* Institutional 3-Zone Top Header */}
      <header className="sticky top-0 z-30 border-b border-[#E7E5E4] bg-[#FBF9F5]/95 backdrop-blur">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-x-4 gap-y-2.5 px-4 py-3 sm:px-6 lg:gap-8">
          <div className="flex items-baseline gap-3">
            <button
              type="button"
              onClick={() => handleNavigate('overview')}
              className="font-serif text-xl font-bold tracking-tight text-[#1C1917]"
            >
              AIGAMERIA
            </button>
            <span className="hidden font-mono text-[11px] uppercase tracking-wider text-[#57534E] md:inline">
              Global Business Plan 2027–2037
            </span>
          </div>

          <nav
            className="order-3 flex w-full items-center justify-between gap-2 border-t border-[#E7E5E4]/80 pt-2 sm:order-none sm:w-auto sm:justify-start sm:gap-7 sm:border-t-0 sm:pt-0"
            aria-label="Primary Navigation"
          >
            {(
              [
                { id: 'overview', label: 'Overview' },
                { id: 'plan', label: 'Business Plan' },
                { id: 'financials', label: 'Financial Model' },
                { id: 'registers', label: 'Registers' },
              ] as const
            ).map((nav) => {
              const isCurrent = activeTab === nav.id;
              return (
                <button
                  key={nav.id}
                  type="button"
                  onClick={() => handleNavigate(nav.id)}
                  className={`whitespace-nowrap border-b-2 py-1 text-[13px] font-medium sm:text-sm ${
                    isCurrent
                      ? 'border-[#1E3A8A] text-[#1E3A8A]'
                      : 'border-transparent text-[#57534E] hover:text-[#1C1917]'
                  }`}
                >
                  {nav.label}
                </button>
              );
            })}
          </nav>

          <button
            type="button"
            onClick={jumpToDeliverables}
            className="inline-flex items-center gap-1.5 border border-[#1E3A8A] bg-[#1E3A8A] px-3 py-1.5 text-xs font-medium text-white hover:bg-[#172554] sm:px-3.5 sm:py-2"
          >
            <ArrowDownToLine className="h-3.5 w-3.5" />
            <span>Deliverables (6)</span>
          </button>
        </div>
      </header>

      {/* Main Content */}
      <main className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:py-10">
        {activeTab === 'overview' && <OverviewView onNavigate={handleNavigate} />}
        {activeTab === 'plan' && (
          <BusinessPlanView
            selectedChapter={selectedChapter}
            onSelectChapter={(num) => {
              setSelectedChapter(num);
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
          />
        )}
        {activeTab === 'financials' && <FinancialModelView />}
        {activeTab === 'registers' && <RegistersView />}
      </main>

      {/* Clean Editorial Footer */}
      <footer className="mt-16 border-t border-[#E7E5E4] bg-[#FAF8F4]">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-4 px-4 py-6 text-xs text-[#57534E] sm:px-6">
          <span>
            AIGAMERIA Global Gaming Intelligence Company · Institutional Strategy &amp; Financial Plan v2.0 (Prepared Dec 21, 2026)
          </span>
          <span className="font-mono">
            Evidence-Tagged · First-Principles Formula Model
          </span>
        </div>
      </footer>
    </div>
  );
}
