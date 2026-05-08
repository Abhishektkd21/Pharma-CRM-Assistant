/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import LogInteractionForm from './components/LogInteractionForm';
import AIAssistant from './components/AIAssistant';
import { Activity } from 'lucide-react';

export default function App() {
  return (
    <div className="flex flex-col h-screen overflow-hidden bg-slate-50">
      {/* Top Header */}
      <header className="h-14 bg-white border-b border-slate-200 flex items-center px-6 shrink-0 relative z-10 shadow-sm">
        <div className="flex items-center gap-2">
          <div className="bg-brand-600 p-1.5 rounded-lg">
            <Activity className="text-white" size={20} />
          </div>
          <h1 className="text-lg font-bold text-slate-800 tracking-tight">Physician CRM</h1>
        </div>
        <nav className="ml-8 hidden md:flex items-center gap-6">
          <a href="#" className="text-sm font-semibold text-brand-600">Log Interaction</a>
          <a href="#" className="text-sm font-medium text-slate-500 hover:text-slate-700 transition-colors">HCP Directory</a>
          <a href="#" className="text-sm font-medium text-slate-500 hover:text-slate-700 transition-colors">Analytics</a>
        </nav>
        <div className="ml-auto flex items-center gap-4">
          <div className="text-right">
            <p className="text-xs font-bold text-slate-800">Field Agent</p>
            <p className="text-[10px] text-slate-500">Region: North East</p>
          </div>
          <div className="w-8 h-8 rounded-full bg-slate-200 border border-slate-300" />
        </div>
      </header>

      {/* Main Content Area */}
      <main className="flex-1 flex overflow-hidden">
        <div className="flex-1 overflow-hidden">
           <LogInteractionForm />
        </div>
        <div className="w-[400px] border-l border-slate-200 overflow-hidden bg-white">
           <AIAssistant />
        </div>
      </main>
    </div>
  );
}
