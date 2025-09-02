import React, { useState } from 'react';
import { POSView } from './components/POSView';
import { HistoryView } from './components/HistoryView';
import { BookOpenIcon, ClockIcon } from './components/icons/Icons';
import type { Transaction } from './types';
import { useLocalStorage } from './hooks/useLocalStorage';


enum View {
  POS = 'POS',
  History = 'History',
}

const App: React.FC = () => {
  const [view, setView] = useState<View>(View.POS);
  const [transactions, setTransactions] = useLocalStorage<Transaction[]>('transactions', []);

  const addTransaction = (transaction: Transaction) => {
    setTransactions([transaction, ...transactions]);
  };

  const NavButton: React.FC<{
    active: boolean;
    onClick: () => void;
    children: React.ReactNode;
  }> = ({ active, onClick, children }) => (
    <button
      onClick={onClick}
      className={`flex items-center space-x-2 px-4 py-3 rounded-lg font-semibold transition-all duration-200 ${
        active
          ? 'bg-blue-600 text-white shadow-md'
          : 'bg-slate-700 text-slate-300 hover:bg-slate-600'
      }`}
    >
      {children}
    </button>
  );

  return (
    <div className="min-h-screen bg-slate-900 font-sans text-slate-200">
      <header className="bg-slate-800 border-b border-slate-700 sticky top-0 z-10">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-20">
            <div className="flex items-center space-x-3">
              <BookOpenIcon className="h-8 w-8 text-blue-500" />
              <h1 className="text-2xl font-bold text-slate-100">Pak Stationery POS</h1>
            </div>
            <nav className="flex items-center space-x-2 p-1 bg-slate-700 rounded-xl">
              <NavButton active={view === View.POS} onClick={() => setView(View.POS)}>
                <BookOpenIcon className="h-5 w-5" />
                <span>POS</span>
              </NavButton>
              <NavButton active={view === View.History} onClick={() => setView(View.History)}>
                <ClockIcon className="h-5 w-5" />
                <span>History</span>
              </NavButton>
            </nav>
          </div>
        </div>
      </header>
      <main className="container mx-auto p-4 sm:p-6 lg:p-8">
        {view === View.POS && <POSView addTransaction={addTransaction} />}
        {view === View.History && <HistoryView transactions={transactions} />}
      </main>
    </div>
  );
};

export default App;