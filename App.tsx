import React, { useState, useEffect } from 'react';
import { Plus, LayoutDashboard, Settings, LogOut, Link2, X } from 'lucide-react';
import { LinkModel, ViewState, User, ClickData, GeoData, ReferrerData } from './types';
import { CreateLinkModal } from './components/CreateLinkModal';
import { LinkCard } from './components/LinkCard';
import { AnalyticsDashboard } from './components/AnalyticsDashboard';

// Mock Data Generators
const generateHistory = (): ClickData[] => {
  const days = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
  return days.map(day => ({
    timestamp: day,
    count: Math.floor(Math.random() * 500) + 50
  }));
};

const MOCK_LINKS: LinkModel[] = [
  {
    id: '1',
    originalUrl: 'https://www.codeclause.com/internships',
    shortCode: 'cc-intern',
    alias: 'cc-golden-project',
    createdAt: new Date().toISOString(),
    totalClicks: 12450,
    isActive: true,
    tags: ['education', 'coding'],
    analytics: {
      history: generateHistory(),
      devices: [{ name: 'Desktop', value: 65 }, { name: 'Mobile', value: 30 }, { name: 'Tablet', value: 5 }],
      referrers: [{ source: 'LinkedIn', count: 5000 }, { source: 'Direct', count: 3000 }],
      geo: [{ country: 'USA', count: 4000 }, { country: 'India', count: 3500 }, { country: 'UK', count: 1200 }, { country: 'Germany', count: 800 }]
    }
  },
  {
    id: '2',
    originalUrl: 'https://react.dev/blog/2024/02/15/react-canaries',
    shortCode: 'react-news',
    createdAt: new Date(Date.now() - 86400000 * 2).toISOString(),
    expiresAt: new Date(Date.now() - 86400000).toISOString(), // Expired yesterday
    totalClicks: 842,
    isActive: false, // Explicitly false since it's expired
    tags: ['tech', 'news'],
    analytics: {
      history: generateHistory(),
      devices: [{ name: 'Desktop', value: 80 }, { name: 'Mobile', value: 20 }, { name: 'Tablet', value: 0 }],
      referrers: [{ source: 'Twitter', count: 600 }, { source: 'Direct', count: 242 }],
      geo: [{ country: 'USA', count: 400 }, { country: 'Canada', count: 150 }, { country: 'France', count: 100 }]
    }
  }
];

const App: React.FC = () => {
  const [user, setUser] = useState<User | null>(null);
  const [links, setLinks] = useState<LinkModel[]>(MOCK_LINKS);
  const [currentView, setCurrentView] = useState<ViewState>('DASHBOARD');
  const [selectedLink, setSelectedLink] = useState<LinkModel | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [authEmail, setAuthEmail] = useState('');
  const [authPassword, setAuthPassword] = useState('');
  const [toast, setToast] = useState<string | null>(null);

  // Simulating Auth for MVP
  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    if(authEmail && authPassword) {
        setUser({ id: 'u1', email: authEmail, name: authEmail.split('@')[0] });
        setCurrentView('DASHBOARD');
    }
  };

  // Check for expired links periodically
  useEffect(() => {
    const checkExpiration = () => {
        setLinks(currentLinks => currentLinks.map(link => {
            if (link.expiresAt && new Date(link.expiresAt) < new Date() && link.isActive) {
                return { ...link, isActive: false };
            }
            return link;
        }));
    };
    
    // Check immediately on mount
    checkExpiration();
    
    // Check every minute
    const interval = setInterval(checkExpiration, 60000);
    return () => clearInterval(interval);
  }, []);

  // Auto-dismiss toast
  useEffect(() => {
    if (toast) {
      const timer = setTimeout(() => setToast(null), 4000);
      return () => clearTimeout(timer);
    }
  }, [toast]);

  const handleCreateLink = (url: string, alias: string, tags: string[], expiresAt?: string) => {
    const newLink: LinkModel = {
      id: Math.random().toString(36).substr(2, 9),
      originalUrl: url,
      shortCode: Math.random().toString(36).substr(2, 6),
      alias: alias || undefined,
      createdAt: new Date().toISOString(),
      expiresAt: expiresAt,
      totalClicks: 0,
      isActive: true,
      tags: tags,
      analytics: {
        history: generateHistory().map(h => ({...h, count: 0})),
        devices: [{ name: 'Desktop', value: 0 }, { name: 'Mobile', value: 0 }],
        referrers: [],
        geo: []
      }
    };
    setLinks([newLink, ...links]);

    if (expiresAt) {
      const dateStr = new Date(expiresAt).toLocaleString(undefined, { 
        dateStyle: 'medium', 
        timeStyle: 'short' 
      });
      setToast(`Link created! Expires on ${dateStr}`);
    } else {
      setToast('Link created successfully!');
    }
  };

  const handleSelectLink = (link: LinkModel) => {
    setSelectedLink(link);
    setCurrentView('ANALYTICS');
  };

  const handleCopy = (text: string) => {
    navigator.clipboard.writeText(text);
    setToast('Copied to clipboard');
  };

  if (!user) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50">
        <div className="bg-white p-8 rounded-2xl shadow-xl w-full max-w-md border border-slate-100">
          <div className="flex justify-center mb-6">
            <div className="bg-indigo-600 p-3 rounded-xl shadow-lg shadow-indigo-600/30">
               <Link2 className="text-white h-8 w-8" />
            </div>
          </div>
          <h2 className="text-3xl font-bold text-center text-slate-800 mb-2">SnapLink</h2>
          <p className="text-center text-slate-500 mb-8">AI-Powered URL Analytics</p>
          
          <form onSubmit={handleLogin} className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Email</label>
              <input 
                type="email" 
                required
                className="w-full px-4 py-3 rounded-lg border border-slate-200 focus:ring-2 focus:ring-indigo-500 outline-none"
                placeholder="intern@codeclause.com"
                value={authEmail}
                onChange={e => setAuthEmail(e.target.value)}
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Password</label>
              <input 
                type="password" 
                required
                className="w-full px-4 py-3 rounded-lg border border-slate-200 focus:ring-2 focus:ring-indigo-500 outline-none"
                placeholder="••••••••"
                value={authPassword}
                onChange={e => setAuthPassword(e.target.value)}
              />
            </div>
            <button className="w-full bg-slate-900 text-white py-3 rounded-lg font-bold hover:bg-slate-800 transition-colors">
              Sign In
            </button>
          </form>
          <div className="mt-6 text-center text-xs text-slate-400">
             Project CC9888 • Golden Level Intern
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50 font-sans text-slate-900">
      {/* Navbar */}
      <nav className="sticky top-0 z-30 bg-white/80 backdrop-blur-md border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between h-16 items-center">
            <div className="flex items-center gap-2 cursor-pointer" onClick={() => setCurrentView('DASHBOARD')}>
               <div className="bg-indigo-600 p-1.5 rounded-lg">
                   <Link2 className="text-white h-5 w-5" />
               </div>
               <span className="text-xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-slate-900 to-slate-600">SnapLink</span>
            </div>
            <div className="flex items-center gap-4">
              <span className="text-sm font-medium text-slate-500 hidden sm:block">Welcome, {user.name}</span>
              <button 
                onClick={() => setUser(null)}
                className="p-2 text-slate-400 hover:text-red-500 transition-colors"
                title="Logout"
              >
                <LogOut size={20} />
              </button>
            </div>
          </div>
        </div>
      </nav>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {currentView === 'DASHBOARD' && (
          <div className="animate-in fade-in duration-500">
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-8 gap-4">
              <div>
                <h1 className="text-2xl font-bold text-slate-900">Dashboard</h1>
                <p className="text-slate-500">Manage your links and view performance.</p>
              </div>
              <button 
                onClick={() => setIsModalOpen(true)}
                className="group flex items-center gap-2 bg-indigo-600 hover:bg-indigo-700 text-white px-5 py-2.5 rounded-xl font-medium transition-all shadow-lg shadow-indigo-600/30 hover:shadow-indigo-600/40"
              >
                <Plus size={20} className="group-hover:rotate-90 transition-transform duration-300" />
                New Link
              </button>
            </div>

            {/* Stats Overview */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-10">
               <div className="bg-gradient-to-br from-indigo-500 to-purple-600 p-6 rounded-2xl text-white shadow-lg">
                  <p className="text-indigo-100 font-medium mb-1">Total Active Links</p>
                  <h3 className="text-4xl font-bold">{links.filter(l => l.isActive).length}</h3>
               </div>
               <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm">
                  <p className="text-slate-500 font-medium mb-1">Total Clicks (All Time)</p>
                  <h3 className="text-4xl font-bold text-slate-800">{links.reduce((acc, curr) => acc + curr.totalClicks, 0).toLocaleString()}</h3>
               </div>
               <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm">
                  <p className="text-slate-500 font-medium mb-1">Avg. CTR</p>
                  <h3 className="text-4xl font-bold text-slate-800">4.2%</h3>
               </div>
            </div>

            {/* Links List */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {links.map(link => (
                <LinkCard 
                  key={link.id} 
                  link={link} 
                  onSelect={handleSelectLink} 
                  onCopy={handleCopy}
                />
              ))}
            </div>
            
            {links.length === 0 && (
                <div className="text-center py-20 bg-white rounded-2xl border border-dashed border-slate-300">
                    <p className="text-slate-400">No links created yet.</p>
                </div>
            )}
          </div>
        )}

        {currentView === 'ANALYTICS' && selectedLink && (
          <AnalyticsDashboard 
            link={selectedLink} 
            onBack={() => setCurrentView('DASHBOARD')} 
          />
        )}
      </main>

      <CreateLinkModal 
        isOpen={isModalOpen} 
        onClose={() => setIsModalOpen(false)} 
        onCreate={handleCreateLink}
      />

      {/* Toast Notification */}
      {toast && (
        <div className="fixed bottom-6 right-6 z-50 animate-in slide-in-from-bottom-5 fade-in duration-300">
          <div className="bg-slate-900 text-white px-4 py-3 rounded-lg shadow-xl flex items-center gap-3 border border-slate-700/50">
             <span className="text-sm font-medium">{toast}</span>
             <button onClick={() => setToast(null)} className="text-slate-400 hover:text-white transition-colors p-1 rounded-md hover:bg-slate-800">
               <X size={16} />
             </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default App;