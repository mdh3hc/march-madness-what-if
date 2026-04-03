import { useState } from 'react';
import type { EspnCredentials } from '../types';

interface Props {
  creds: EspnCredentials;
  onChange: (c: EspnCredentials) => void;
}

export default function CredentialsPanel({ creds, onChange }: Props) {
  const [open, setOpen] = useState(!creds.espnS2);

  return (
    <div className="bg-slate-900 rounded-xl border border-slate-800 p-4">
      <button
        className="flex items-center justify-between w-full text-left"
        onClick={() => setOpen(o => !o)}
      >
        <div className="flex items-center gap-2">
          <span className={`w-2 h-2 rounded-full ${creds.espnS2 ? 'bg-green-500' : 'bg-slate-600'}`} />
          <span className="text-sm font-medium text-slate-200">ESPN Credentials</span>
        </div>
        <span className="text-slate-500 text-xs">{open ? '▲' : '▼'}</span>
      </button>

      {open && (
        <div className="mt-3 space-y-3">
          <p className="text-xs text-slate-400">
            Required for private groups. Log into ESPN in your browser, then open DevTools →
            Application → Cookies → fantasy.espn.com and copy the values below.
          </p>

          <div>
            <label className="text-xs text-slate-400 block mb-1">espn_s2</label>
            <input
              type="password"
              value={creds.espnS2}
              onChange={e => onChange({ ...creds, espnS2: e.target.value })}
              placeholder="Paste espn_s2 cookie value..."
              className="w-full bg-slate-800 border border-slate-700 rounded-lg px-3 py-2 text-xs text-slate-200 placeholder-slate-600 focus:outline-none focus:border-blue-500"
            />
          </div>

          <div>
            <label className="text-xs text-slate-400 block mb-1">SWID</label>
            <input
              type="text"
              value={creds.swid}
              onChange={e => onChange({ ...creds, swid: e.target.value })}
              placeholder="{xxxxxxxx-xxxx-xxxx-xxxx-xxxxxxxxxxxx}"
              className="w-full bg-slate-800 border border-slate-700 rounded-lg px-3 py-2 text-xs text-slate-200 placeholder-slate-600 focus:outline-none focus:border-blue-500"
            />
          </div>

          {creds.espnS2 && (
            <p className="text-xs text-green-400">Credentials saved to localStorage.</p>
          )}
        </div>
      )}
    </div>
  );
}
