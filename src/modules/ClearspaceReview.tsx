import { useState } from 'react';
import type { AgentMode } from '../services/cornermanEngine';
import { loadPersisted, savePersisted } from '../services/integrations';
import type { ChatMessage } from '../types/ironclad';

type ReviewedResult = { id: string; text: string; reviewedAt: string };

export function ClearspaceReview({ mode, messages }: { mode: AgentMode; messages: ChatMessage[] }) {
  const storageKey = 'clearspace_review_' + mode;
  const [results, setResults] = useState(() => loadPersisted<ReviewedResult[]>(storageKey, []));
  const [notice, setNotice] = useState('');
  const reply = [...messages].reverse().find(message => message.sender === 'cornerman');
  const latest = reply && !reply.statusNotice && !reply.isSafetyEscalation ? reply : undefined;

  function save(next: ReviewedResult[]) {
    setResults(next);
    savePersisted(storageKey, next);
  }

  function download(result: ReviewedResult) {
    const url = URL.createObjectURL(new Blob([result.text], { type: 'text/plain;charset=utf-8' }));
    const link = document.createElement('a');
    link.href = url;
    link.download = 'clearspace-' + mode + '-review.txt';
    link.click();
    window.setTimeout(() => URL.revokeObjectURL(url), 1000);
  }

  return (
    <section aria-label="Reviewed work" className="iron-card space-y-3 p-4">
      <h2 className="font-display text-lg">Reviewed work</h2>
      {latest && !results.some(result => result.id === latest.id) && (
        <button type="button" className="iron-btn-secondary px-3 py-2 text-sm" onClick={() => {
          save([{ id: latest.id, text: latest.text, reviewedAt: new Date().toISOString() }, ...results].slice(0, 30));
          setNotice('Latest reply marked as reviewed and saved on this device.');
        }}>Mark latest reply as reviewed</button>
      )}
      {!results.length && <p className="text-sm">Reviewed replies appear here after you save them.</p>}
      {results.map(result => (
        <details key={result.id} className="iron-surface space-y-2 p-3 text-sm">
          <summary className="cursor-pointer">{new Date(result.reviewedAt).toLocaleString()} · {result.text.slice(0, 65)}</summary>
          <p className="whitespace-pre-wrap break-words">{result.text}</p>
          <button type="button" onClick={() => download(result)} className="iron-btn-secondary px-2 py-1">Download reply</button>
          <button type="button" onClick={() => {
            save(results.filter(saved => saved.id !== result.id));
            setNotice('Reviewed reply removed from this device.');
          }} className="iron-btn-ghost ml-2 px-2 py-1">Remove</button>
        </details>
      ))}
      {notice && <p role="status" className="text-sm">{notice}</p>}
    </section>
  );
}
