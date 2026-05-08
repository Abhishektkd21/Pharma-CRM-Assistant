import React from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { RootState } from '../store';
import { updateField, resetForm, InteractionState } from '../store/slices/interactionSlice';
import { Calendar, Clock, User, MessageSquare, ClipboardList, Target, Layers, Smile, Activity, Sparkles } from 'lucide-react';
import { cn } from '../lib/utils';

export default function LogInteractionForm() {
  const dispatch = useDispatch();
  const form = useSelector((state: RootState) => state.interaction);

  const handleFieldChange = (field: keyof InteractionState, value: any) => {
    dispatch(updateField({ field, value }));
  };

  const handleAddToList = (field: 'materialsShared' | 'samplesDistributed', value: string) => {
    if (!value.trim()) return;
    const currentList = form[field];
    dispatch(updateField({ field, value: [...currentList, value] }));
  };

  const handleRemoveFromList = (field: 'materialsShared' | 'samplesDistributed', index: number) => {
    const newList = form[field].filter((_, i) => i !== index);
    dispatch(updateField({ field, value: newList }));
  };

  const handleReset = () => {
    if (window.confirm('Are you sure you want to reset the entire form?')) {
      dispatch(resetForm());
    }
  };

  return (
    <div className="bg-white border-r border-slate-200 h-full overflow-y-auto p-6 space-y-8">
      <header className="border-b border-slate-100 pb-4 flex items-center justify-between">
        <h2 className="text-xl font-bold text-slate-800">Interaction Details</h2>
        <button 
          onClick={handleReset}
          className="text-xs font-semibold text-slate-400 hover:text-red-500 transition-colors uppercase tracking-wider"
        >
          Reset
        </button>
      </header>

      {/* Row 1: HCP and Type */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div>
          <label className="form-label flex items-center gap-2 text-slate-600">
            <User size={16} /> HCP Name
          </label>
          <input
            type="text"
            className="form-input"
            placeholder="Search or select HCP..."
            value={form.hcpName}
            onChange={(e) => handleFieldChange('hcpName', e.target.value)}
          />
        </div>
        <div>
          <label className="form-label flex items-center gap-2 text-slate-600">
            <Layers size={16} /> Interaction Type
          </label>
          <select
            className="form-input"
            value={form.interactionType}
            onChange={(e) => handleFieldChange('interactionType', e.target.value)}
          >
            <option>Meeting</option>
            <option>Call</option>
            <option>Lunch & Learn</option>
            <option>Remote</option>
          </select>
        </div>
      </div>

      {/* Row 2: Date and Time */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div>
          <label className="form-label flex items-center gap-2 text-slate-600">
            <Calendar size={16} /> Date
          </label>
          <input
            type="date"
            className="form-input"
            value={form.date}
            onChange={(e) => handleFieldChange('date', e.target.value)}
          />
        </div>
        <div>
          <label className="form-label flex items-center gap-2 text-slate-600">
            <Clock size={16} /> Time
          </label>
          <input
            type="time"
            className="form-input"
            value={form.time}
            onChange={(e) => handleFieldChange('time', e.target.value)}
          />
        </div>
      </div>

      {/* Topics */}
      <div className="space-y-4">
        <label className="form-label flex items-center gap-2 text-slate-600">
          <MessageSquare size={16} /> Topics Discussed
        </label>
        <textarea
          className="form-input h-32 resize-none"
          placeholder="Enter key discussion points..."
          value={form.topics}
          onChange={(e) => handleFieldChange('topics', e.target.value)}
        />
        <button className="flex items-center gap-2 text-xs text-brand-600 hover:text-brand-700 font-semibold bg-brand-50 px-3 py-1.5 rounded border border-brand-100 transition-colors">
          <Activity size={14} /> Summarize from Voice Note (Requires Consent)
        </button>
      </div>

      {/* Materials and Samples */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="space-y-4">
          <label className="form-label flex items-center gap-2 text-slate-600">
             Materials Shared / Samples Distributed
          </label>
          
          <div className="border border-slate-200 rounded-md p-3 space-y-3 bg-slate-50">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">Materials Shared</span>
              <button 
                onClick={() => {
                  const val = prompt('Enter material name:');
                  if (val) handleAddToList('materialsShared', val);
                }}
                className="text-xs text-brand-600 hover:text-brand-700 font-semibold flex items-center gap-1 bg-white px-2 py-0.5 rounded border border-slate-200 shadow-sm"
              >
                + Search/Add
              </button>
            </div>
            <div className="flex flex-wrap gap-2 min-h-[32px]">
              {form.materialsShared.length > 0 ? (
                form.materialsShared.map((m, i) => (
                  <span key={i} className="bg-white border border-slate-200 px-2 py-1 rounded text-xs text-slate-600 shadow-sm flex items-center gap-2 group">
                    {m}
                    <button 
                      onClick={() => handleRemoveFromList('materialsShared', i)}
                      className="text-slate-400 hover:text-red-500 transition-colors"
                    >
                      ×
                    </button>
                  </span>
                ))
              ) : (
                <span className="text-xs text-slate-400 italic">No materials shared yet</span>
              )}
            </div>
          </div>

          <div className="border border-slate-200 rounded-md p-3 space-y-3 bg-slate-50">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">Samples Distributed</span>
              <button 
                onClick={() => {
                  const val = prompt('Enter sample name:');
                  if (val) handleAddToList('samplesDistributed', val);
                }}
                className="text-xs text-brand-600 hover:text-brand-700 font-semibold flex items-center gap-1 bg-white px-2 py-0.5 rounded border border-slate-200 shadow-sm"
              >
                + Add Sample
              </button>
            </div>
            <div className="flex flex-wrap gap-2 min-h-[32px]">
              {form.samplesDistributed.length > 0 ? (
                form.samplesDistributed.map((s, i) => (
                  <span key={i} className="bg-white border border-slate-200 px-2 py-1 rounded text-xs text-slate-600 shadow-sm flex items-center gap-2">
                    {s}
                    <button 
                      onClick={() => handleRemoveFromList('samplesDistributed', i)}
                      className="text-slate-400 hover:text-red-500"
                    >
                      ×
                    </button>
                  </span>
                ))
              ) : (
                <span className="text-xs text-slate-400 italic">No samples distributed</span>
              )}
            </div>
          </div>
        </div>

        {/* Sentiment */}
        <div className="space-y-4">
          <label className="form-label flex items-center gap-2 text-slate-600">
            <Smile size={16} /> Observed HCP Sentiment
          </label>
          <div className="flex gap-4 mt-2">
            {['Positive', 'Neutral', 'Negative'].map((s) => (
              <label key={s} className="flex items-center gap-2 cursor-pointer group">
                <input
                  type="radio"
                  className="hidden"
                  name="sentiment"
                  checked={form.sentiment === s}
                  onChange={() => handleFieldChange('sentiment', s as any)}
                />
                <div className={cn(
                  "w-4 h-4 rounded-full border-2 transition-all",
                  form.sentiment === s 
                    ? "bg-brand-600 border-brand-600 shadow-[0_0_0_2px_rgba(37,99,235,0.2)]" 
                    : "border-slate-300 group-hover:border-slate-400"
                )} />
                <span className={cn(
                  "text-sm font-medium",
                  form.sentiment === s ? "text-slate-900" : "text-slate-500"
                )}>{s}</span>
              </label>
            ))}
          </div>
        </div>
      </div>

      {/* Suggested Follow-ups */}
      <div className="bg-blue-50/50 rounded-lg p-4 border border-blue-100">
        <label className="text-xs font-bold text-blue-700 uppercase tracking-widest flex items-center gap-2 mb-3">
          <Sparkles size={14} /> AI Suggested Follow-ups
        </label>
        <ul className="space-y-2">
          {[
            'Schedule follow-up meeting in 2 weeks',
            'Send Prodo-X Phase III Efficacy PDF',
            'Add Dr. Sharma to advisory board invite list'
          ].map((item, i) => (
            <li key={i} className="flex items-center gap-2 text-sm text-slate-700 hover:text-brand-600 cursor-pointer transition-colors">
              <span className="text-brand-600 text-lg leading-none">+</span>
              {item}
            </li>
          ))}
        </ul>
      </div>

      {/* Outcomes & Follow-ups */}
      <div className="space-y-6">
        <div>
          <label className="form-label flex items-center gap-2">
            <Target size={16} /> Outcomes
          </label>
          <textarea
            className="form-input h-24 resize-none"
            placeholder="Key outcomes or agreements..."
            value={form.outcomes}
            onChange={(e) => handleFieldChange('outcomes', e.target.value)}
          />
        </div>
        <div>
          <label className="form-label flex items-center gap-2">
            <ClipboardList size={16} /> Follow-up Actions
          </label>
          <textarea
            className="form-input h-24 resize-none"
            placeholder="Enter next steps or tasks..."
            value={form.followUpActions}
            onChange={(e) => handleFieldChange('followUpActions', e.target.value)}
          />
        </div>
      </div>

      <div className="pt-6 border-t border-slate-100 flex justify-end gap-3">
        <button className="px-4 py-2 border border-slate-200 rounded-md text-sm font-medium text-slate-600 hover:bg-slate-50 transition-colors">
          Cancel
        </button>
        <button className="px-4 py-2 bg-brand-600 text-white rounded-md text-sm font-medium hover:bg-brand-700 transition-colors shadow-sm">
          Log Interaction
        </button>
      </div>
    </div>
  );
}
