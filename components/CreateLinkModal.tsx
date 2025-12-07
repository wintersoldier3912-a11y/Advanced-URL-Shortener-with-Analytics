import React, { useState } from 'react';
import { X, Wand2, Loader2, Link as LinkIcon, CalendarClock } from 'lucide-react';
import { generateSmartAliases, analyzeUrlContent } from '../services/geminiService';

interface CreateLinkModalProps {
  isOpen: boolean;
  onClose: () => void;
  onCreate: (url: string, alias: string, tags: string[], expiresAt?: string) => void;
}

export const CreateLinkModal: React.FC<CreateLinkModalProps> = ({ isOpen, onClose, onCreate }) => {
  const [url, setUrl] = useState('');
  const [alias, setAlias] = useState('');
  const [expiresAt, setExpiresAt] = useState('');
  const [isGenerating, setIsGenerating] = useState(false);
  const [suggestions, setSuggestions] = useState<string[]>([]);
  const [error, setError] = useState('');

  if (!isOpen) return null;

  const handleGenerateAi = async () => {
    if (!url) {
      setError("Please enter a URL first.");
      return;
    }
    setError('');
    setIsGenerating(true);
    try {
      const aliases = await generateSmartAliases(url);
      setSuggestions(aliases);
    } catch (e) {
      setError("Failed to generate suggestions.");
    } finally {
      setIsGenerating(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!url) return;
    
    setIsGenerating(true); // Re-use loading state for submission
    // Analyze content for tags before creating
    const tags = await analyzeUrlContent(url);
    onCreate(url, alias, tags, expiresAt || undefined);
    setIsGenerating(false);
    resetForm();
  };

  const resetForm = () => {
    setUrl('');
    setAlias('');
    setExpiresAt('');
    setSuggestions([]);
    setError('');
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-sm">
      <div className="bg-white rounded-2xl w-full max-w-lg shadow-2xl overflow-hidden animate-in fade-in zoom-in duration-200">
        <div className="p-6 border-b border-slate-100 flex justify-between items-center">
          <h2 className="text-xl font-bold text-slate-800 flex items-center gap-2">
            <div className="bg-indigo-100 p-2 rounded-lg text-indigo-600">
                <LinkIcon size={20} />
            </div>
            Shorten New Link
          </h2>
          <button onClick={onClose} className="text-slate-400 hover:text-slate-600 transition-colors">
            <X size={24} />
          </button>
        </div>
        
        <form onSubmit={handleSubmit} className="p-6 space-y-6">
          <div className="space-y-2">
            <label className="text-sm font-medium text-slate-700">Destination URL</label>
            <input
              type="url"
              value={url}
              onChange={(e) => setUrl(e.target.value)}
              placeholder="https://very-long-website.com/awesome-article"
              className="w-full px-4 py-3 rounded-lg border border-slate-300 focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none transition-all"
              required
            />
          </div>

          <div className="space-y-2">
            <label className="text-sm font-medium text-slate-700 flex justify-between">
              <span>Custom Alias (Optional)</span>
              <span className="text-xs text-slate-400">snap.lnk/alias</span>
            </label>
            <div className="flex gap-2">
              <input
                type="text"
                value={alias}
                onChange={(e) => setAlias(e.target.value)}
                placeholder="my-link"
                className="flex-1 px-4 py-3 rounded-lg border border-slate-300 focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none transition-all"
              />
              <button
                type="button"
                onClick={handleGenerateAi}
                disabled={isGenerating || !url}
                className="px-4 py-2 bg-gradient-to-r from-violet-600 to-indigo-600 text-white rounded-lg hover:shadow-lg hover:shadow-indigo-500/30 disabled:opacity-50 disabled:cursor-not-allowed transition-all flex items-center gap-2 font-medium"
              >
                {isGenerating ? <Loader2 className="animate-spin" size={18} /> : <Wand2 size={18} />}
                AI Suggest
              </button>
            </div>
            {error && <p className="text-red-500 text-xs mt-1">{error}</p>}
            
            {suggestions.length > 0 && (
              <div className="mt-3 p-3 bg-violet-50 rounded-lg border border-violet-100">
                <p className="text-xs font-semibold text-violet-700 mb-2">AI Suggestions:</p>
                <div className="flex flex-wrap gap-2">
                  {suggestions.map((s) => (
                    <button
                      key={s}
                      type="button"
                      onClick={() => setAlias(s)}
                      className="text-xs bg-white text-violet-600 border border-violet-200 px-3 py-1.5 rounded-full hover:bg-violet-600 hover:text-white transition-colors"
                    >
                      {s}
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>

          <div className="space-y-2">
            <label className="text-sm font-medium text-slate-700 flex items-center gap-2">
                <CalendarClock size={16} className="text-slate-400" />
                Expiration Date (Optional)
            </label>
            <input
              type="datetime-local"
              value={expiresAt}
              onChange={(e) => setExpiresAt(e.target.value)}
              className="w-full px-4 py-3 rounded-lg border border-slate-300 focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none transition-all text-slate-600"
            />
             <p className="text-xs text-slate-400">Link will be automatically disabled after this date.</p>
          </div>

          <div className="pt-4 flex justify-end gap-3">
            <button
              type="button"
              onClick={onClose}
              className="px-5 py-2.5 text-slate-600 hover:bg-slate-100 rounded-lg font-medium transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isGenerating}
              className="px-5 py-2.5 bg-slate-900 text-white rounded-lg hover:bg-slate-800 font-medium transition-all shadow-lg shadow-slate-900/20"
            >
               Create Link
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};