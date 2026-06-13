import { chapters } from '../../data/chapters';

export function ChapterFilter({ selected, onChange, multi = true }: { selected: number[]; onChange: (chapters: number[]) => void; multi?: boolean }) {
  const toggle = (idx: number) => {
    if (multi) onChange(selected.includes(idx) ? selected.filter(i => i !== idx) : [...selected, idx]);
    else onChange([idx]);
  };
  return (
    <div className="flex flex-wrap gap-2">
      <button onClick={() => onChange(multi ? [] : [0])} className={`px-3 py-1.5 rounded-lg text-sm font-medium transition-colors ${selected.length === 0 ? 'bg-primary-600 text-white' : 'bg-gray-100 text-gray-600 hover:bg-gray-200 dark:bg-gray-700 dark:text-gray-400'}`}>全部</button>
      {chapters.map(ch => (
        <button key={ch.index} onClick={() => toggle(ch.index)} className={`px-3 py-1.5 rounded-lg text-sm font-medium transition-colors ${selected.includes(ch.index) ? 'bg-primary-600 text-white' : 'bg-gray-100 text-gray-600 hover:bg-gray-200 dark:bg-gray-700 dark:text-gray-400'}`}>{ch.shortTitle}</button>
      ))}
    </div>
  );
}
