import React from 'react';
import { LinkModel } from '../types';
import { ArrowLeft, Globe, Monitor, MousePointer } from 'lucide-react';
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  BarChart,
  Bar,
  Legend
} from 'recharts';

interface AnalyticsDashboardProps {
  link: LinkModel;
  onBack: () => void;
}

const COLORS = ['#6366f1', '#a855f7', '#ec4899', '#14b8a6'];

export const AnalyticsDashboard: React.FC<AnalyticsDashboardProps> = ({ link, onBack }) => {
  return (
    <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
      <button 
        onClick={onBack}
        className="flex items-center gap-2 text-slate-500 hover:text-slate-800 transition-colors mb-2 group"
      >
        <ArrowLeft size={20} className="group-hover:-translate-x-1 transition-transform" />
        Back to Links
      </button>

      <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6">
          <div>
            <h1 className="text-2xl font-bold text-slate-900">Analytics Report</h1>
            <p className="text-slate-500 flex items-center gap-2 mt-1">
              For: <span className="font-mono bg-slate-100 px-2 py-0.5 rounded text-indigo-600 text-sm">snap.lnk/{link.alias || link.shortCode}</span>
            </p>
          </div>
          <div className="flex gap-4">
             <div className="px-4 py-3 bg-indigo-50 rounded-xl border border-indigo-100">
                <p className="text-xs text-indigo-600 uppercase font-bold tracking-wider">Total Clicks</p>
                <p className="text-2xl font-black text-indigo-900">{link.totalClicks.toLocaleString()}</p>
             </div>
             <div className="px-4 py-3 bg-emerald-50 rounded-xl border border-emerald-100">
                <p className="text-xs text-emerald-600 uppercase font-bold tracking-wider">Unique</p>
                <p className="text-2xl font-black text-emerald-900">{(link.totalClicks * 0.85).toFixed(0)}</p>
             </div>
          </div>
        </div>

        {/* Main Chart */}
        <div className="h-[300px] w-full mt-8">
          <h3 className="text-sm font-semibold text-slate-700 mb-4 flex items-center gap-2">
            <MousePointer size={16} className="text-indigo-500" /> Click Performance (Last 30 Days)
          </h3>
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={link.analytics.history}>
              <defs>
                <linearGradient id="colorCount" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#6366f1" stopOpacity={0.3}/>
                  <stop offset="95%" stopColor="#6366f1" stopOpacity={0}/>
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
              <XAxis dataKey="timestamp" axisLine={false} tickLine={false} tick={{fill: '#94a3b8', fontSize: 12}} dy={10} />
              <YAxis axisLine={false} tickLine={false} tick={{fill: '#94a3b8', fontSize: 12}} />
              <Tooltip 
                contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }}
                cursor={{ stroke: '#6366f1', strokeWidth: 1 }}
              />
              <Area type="monotone" dataKey="count" stroke="#6366f1" strokeWidth={3} fillOpacity={1} fill="url(#colorCount)" />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Device Chart */}
        <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm h-[350px]">
          <h3 className="text-sm font-semibold text-slate-700 mb-4 flex items-center gap-2">
            <Monitor size={16} className="text-purple-500" /> Devices & Platforms
          </h3>
          <ResponsiveContainer width="100%" height="100%">
            <PieChart>
              <Pie
                data={link.analytics.devices}
                cx="50%"
                cy="50%"
                innerRadius={60}
                outerRadius={80}
                paddingAngle={5}
                dataKey="value"
              >
                {link.analytics.devices.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                ))}
              </Pie>
              <Tooltip />
              <Legend verticalAlign="bottom" height={36}/>
            </PieChart>
          </ResponsiveContainer>
        </div>

        {/* Geo/Referrer Chart */}
        <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm h-[350px]">
          <h3 className="text-sm font-semibold text-slate-700 mb-4 flex items-center gap-2">
            <Globe size={16} className="text-emerald-500" /> Top Locations
          </h3>
          <ResponsiveContainer width="100%" height="100%">
            <BarChart
              layout="vertical"
              data={link.analytics.geo}
              margin={{ top: 5, right: 30, left: 40, bottom: 5 }}
            >
              <CartesianGrid strokeDasharray="3 3" horizontal={true} vertical={false} stroke="#f1f5f9" />
              <XAxis type="number" hide />
              <YAxis dataKey="country" type="category" axisLine={false} tickLine={false} width={100} tick={{fill: '#64748b', fontSize: 12, fontWeight: 500}} />
              <Tooltip cursor={{fill: '#f8fafc'}} contentStyle={{borderRadius: '8px', border: 'none'}} />
              <Bar dataKey="count" fill="#14b8a6" radius={[0, 4, 4, 0]} barSize={20} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
};
