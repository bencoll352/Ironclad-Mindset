import { useState, type FormEvent } from 'react';

type Company = { id: string; name: string };

export function ClearspaceTwenty() {
  const [origin, setOrigin] = useState('');
  const [token, setToken] = useState('');
  const [id, setId] = useState('');
  const [company, setCompany] = useState<Company>();
  const [name, setName] = useState('');
  const [notice, setNotice] = useState('');
  const [busy, setBusy] = useState(false);

  function invalidate() {
    setCompany(undefined);
    setName('');
    setNotice('');
  }

  async function request(method: 'GET' | 'PATCH', recordId: string, nextName?: string) {
    const url = new URL(origin.trim());
    if (url.protocol !== 'https:' || url.username || url.password || url.pathname !== '/' || url.search || url.hash) {
      throw new Error('Use your Twenty API origin, such as https://api.twenty.com.');
    }
    if (!/^[a-f\d]{8}(?:-[a-f\d]{4}){3}-[a-f\d]{12}$/i.test(recordId)) {
      throw new Error('Enter the company record ID from Twenty.');
    }
    const response = await fetch(url.origin + '/rest/companies/' + recordId, {
      method,
      redirect: 'error',
      headers: {
        Authorization: 'Bearer ' + token.trim(),
        ...(method === 'PATCH' ? { 'Content-Type': 'application/json' } : {}),
      },
      body: method === 'PATCH' ? JSON.stringify({ name: nextName }) : undefined,
      signal: AbortSignal.timeout(10_000),
    });
    if (!response.ok) throw new Error('Twenty returned HTTP ' + response.status + '. Check the key and company access.');
    const data = (await response.json()).data;
    const record = method === 'GET' ? data?.company : data?.updateCompany;
    if (record?.id !== recordId || typeof record.name !== 'string') throw new Error('Twenty did not return the expected company record.');
    return { id: record.id, name: record.name } as Company;
  }

  async function loadCompany(event: FormEvent) {
    event.preventDefault();
    setBusy(true);
    invalidate();
    try {
      const record = await request('GET', id.trim());
      setCompany(record);
      setName(record.name);
    } catch (error) {
      setNotice(error instanceof Error && !(error instanceof TypeError) ? error.message : 'Could not connect to Twenty from this browser.');
    } finally {
      setBusy(false);
    }
  }

  async function updateCompany() {
    if (!company || !name.trim() || name.trim() === company.name) return;
    setBusy(true);
    setNotice('');
    try {
      const current = await request('GET', company.id);
      if (current.name !== company.name) {
        setCompany(current);
        setNotice('The company name changed in Twenty. Review the current value before applying your update.');
        return;
      }
      const updated = await request('PATCH', company.id, name.trim());
      if (updated.name !== name.trim()) throw new Error('Twenty returned a different company name.');
      setCompany(updated);
      setName(updated.name);
      setNotice('Twenty confirmed the update for company ' + updated.id + '.');
    } catch {
      setCompany(undefined);
      setNotice('The update could not be confirmed. Reload the record to check its current value before trying again.');
    } finally {
      setBusy(false);
    }
  }

  return (
    <details className="iron-card space-y-3 p-4">
      <summary className="cursor-pointer font-semibold">Twenty CRM · Update a company</summary>
      <p className="text-sm">Load an existing company, review the new name and apply the change. Your key is used for direct requests to your Twenty server during this session.</p>
      <form onSubmit={loadCompany} className="space-y-3">
        <fieldset disabled={busy} className="grid gap-3 sm:grid-cols-3">
          <label className="text-sm">Twenty API origin
            <input value={origin} onChange={event => { setOrigin(event.target.value); setToken(''); invalidate(); }}
              type="url" required className="iron-surface mt-1 block w-full p-2" />
          </label>
          <label className="text-sm">Twenty API key
            <input value={token} onChange={event => { setToken(event.target.value); invalidate(); }}
              type="password" autoComplete="off" required className="iron-surface mt-1 block w-full p-2" />
          </label>
          <label className="text-sm">Company record ID
            <input value={id} onChange={event => { setId(event.target.value); invalidate(); }}
              required className="iron-surface mt-1 block w-full p-2" />
          </label>
        </fieldset>
        <button type="submit" disabled={busy} className="iron-btn-secondary px-3 py-2 text-sm disabled:opacity-50">Load company from Twenty</button>
      </form>
      {company && <div className="space-y-2 text-sm">
        <p>Current name in Twenty: <strong>{company.name}</strong></p>
        <label className="block">Proposed company name
          <input value={name} onChange={event => setName(event.target.value)} disabled={busy}
            maxLength={255} className="iron-surface mt-1 block w-full p-2" />
        </label>
        <button type="button" disabled={busy || !name.trim() || name.trim() === company.name} onClick={updateCompany}
          className="iron-btn-primary px-3 py-2 disabled:opacity-50">Apply name change in Twenty</button>
      </div>}
      {notice && <p role="status" className="text-sm">{notice}</p>}
    </details>
  );
}
