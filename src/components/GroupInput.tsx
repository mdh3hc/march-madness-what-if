import { useState } from 'react';

interface Props {
  defaultValue: string;
  onLoad: (id: string) => void;
  loading: boolean;
}

export default function GroupInput({ defaultValue, onLoad, loading }: Props) {
  const [value, setValue] = useState(defaultValue);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onLoad(value);
  };

  return (
    <div className="bg-slate-900 rounded-xl border border-slate-800 p-4">
      <h2 className="text-sm font-medium text-slate-200 mb-3">ESPN Group</h2>
      <form onSubmit={handleSubmit} className="flex gap-2">
        <input
          type="text"
          value={value}
          onChange={e => setValue(e.target.value)}
          placeholder="Group UUID or full URL..."
          className="flex-1 bg-slate-800 border border-slate-700 rounded-lg px-3 py-2 text-sm text-slate-200 placeholder-slate-600 focus:outline-none focus:border-blue-500"
        />
        <button
          type="submit"
          disabled={loading || !value.trim()}
          className="bg-blue-600 hover:bg-blue-500 disabled:opacity-50 disabled:cursor-not-allowed text-white text-sm font-medium px-4 py-2 rounded-lg transition-colors whitespace-nowrap"
        >
          {loading ? 'Loading...' : 'Load'}
        </button>
      </form>
      <p className="mt-2 text-xs text-slate-500">
        Example: <span className="text-slate-400 font-mono">096c6d02-8c8b-4ab5-a59a-c5708e73e8b3</span>
      </p>
    </div>
  );
}
