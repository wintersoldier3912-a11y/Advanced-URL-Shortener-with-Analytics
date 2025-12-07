import React from 'react';
import { LinkModel } from '../types';
import { Copy, BarChart2, ExternalLink, QrCode, Clock } from 'lucide-react';

interface LinkCardProps {
  link: LinkModel;
  onSelect: (link: LinkModel) => void;
  onCopy: (code: string) => void;
}

export const LinkCard: React.FC<LinkCardProps> = ({ link, onSelect, onCopy }) => {
  const shortUrl = `https://snap.lnk/${link.alias || link.shortCode}`;
  
  const isExpired = link.expiresAt ? new Date(link.expiresAt) < new Date() : false;
  
  // Determine status badge style and text
  let statusText = 'Active';
  let statusClass = 'bg-green-100 text-green-700';

  if (isExpired) {
      statusText = 'Expired';
      statusClass = 'bg-orange-100 text-orange-700';
  } else if (!link.isActive) {
      statusText = 'Archived';
      statusClass = 'bg-red-100 text-red-700';
  }

  return (
    <div className={`bg-white rounded-xl border p-5 hover:shadow-lg transition-shadow duration-300 ${isExpired ? 'border-orange-200 bg-orange-50/10' : 'border-slate-200'}`}>
      <div className="flex justify-between items-start mb-4">
        <div>
            <div className="flex items-center gap-2 mb-1">
                <h3 className="text-lg font-bold text-slate-800">/{link.alias || link.shortCode}</h3>
                <div className="flex gap-1">
                    {link.tags.map(tag => (
                        <span key={tag} className="text-[10px] uppercase tracking-wider font-semibold bg-indigo-50 text-indigo-600 px-2 py-0.5 rounded-full">
                            {tag}
                        </span>
                    ))}
                </div>
            </div>
          <p className="text-sm text-slate-500 truncate max-w-[250px] sm:max-w-md" title={link.originalUrl}>
            {link.originalUrl}
          </p>
        </div>
        <div className={`px-3 py-1 rounded-full text-xs font-medium ${statusClass}`}>
          {statusText}
        </div>
      </div>

      <div className="flex items-center justify-between mt-4 pt-4 border-t border-slate-100">
        <div className="flex items-center gap-4">
          <div className="flex flex-col">
            <span className="text-xs text-slate-400">Total Clicks</span>
            <span className="text-xl font-bold text-slate-900">{link.totalClicks.toLocaleString()}</span>
          </div>
          <div className="h-8 w-px bg-slate-200"></div>
           <div className="flex flex-col">
            <span className="text-xs text-slate-400">Created</span>
            <span className="text-sm font-medium text-slate-700">{new Date(link.createdAt).toLocaleDateString()}</span>
          </div>
          {link.expiresAt && (
              <>
                <div className="h-8 w-px bg-slate-200"></div>
                <div className="flex flex-col">
                    <span className="text-xs text-slate-400 flex items-center gap-1"><Clock size={10}/> Expires</span>
                    <span className={`text-sm font-medium ${isExpired ? 'text-orange-600' : 'text-slate-700'}`}>
                        {new Date(link.expiresAt).toLocaleDateString()}
                    </span>
                </div>
              </>
          )}
        </div>

        <div className="flex gap-2">
          <button 
            onClick={() => onCopy(shortUrl)}
            className="p-2 text-slate-500 hover:text-indigo-600 hover:bg-indigo-50 rounded-lg transition-colors"
            title="Copy to Clipboard"
          >
            <Copy size={18} />
          </button>
          <button 
            className="p-2 text-slate-500 hover:text-indigo-600 hover:bg-indigo-50 rounded-lg transition-colors"
            title="Show QR Code"
          >
            <QrCode size={18} />
          </button>
          <button 
            onClick={() => onSelect(link)}
            className="flex items-center gap-2 px-3 py-2 bg-slate-900 text-white text-sm font-medium rounded-lg hover:bg-slate-800 transition-colors shadow-sm"
          >
            <BarChart2 size={16} />
            Analytics
          </button>
        </div>
      </div>
    </div>
  );
};