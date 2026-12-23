import { useEffect, useState } from 'react';

const API = (import.meta.env.VITE_API_URL || 'http://localhost:3005/api').replace(/\/$/, '');

async function request(path = '', options = {}) {
  const response = await fetch(`${API}/notes${path}`, options);
  if (!response.ok) {
    const data = await response.json().catch(() => ({}));
    throw new Error(data.error || `Request failed (HTTP ${response.status}).`);
  }
  return response.status === 204 ? null : response.json();
}

function NoteForm({ initial = { title: '', content: '' }, busy, onSave, onCancel }) {
  const [title, setTitle] = useState(initial.title);
  const [content, setContent] = useState(initial.content);
  const [validation, setValidation] = useState('');
  const contentLength = [...content].length;

  function submit(event) {
    event.preventDefault();
    if (!title.trim()) {
      setValidation('Please enter a title.');
      return;
    }
    if (contentLength > 1000) {
      setValidation('Content must be 1000 characters or fewer.');
      return;
    }
    setValidation('');
    onSave({ title: title.trim(), content });
  }

  return (
    <form className="note-form" onSubmit={submit}>
      <label htmlFor={onCancel ? 'edit-title' : 'new-title'}>Title</label>
      <input id={onCancel ? 'edit-title' : 'new-title'} value={title} onChange={(event) => setTitle(event.target.value)} placeholder="Give your note a title" disabled={busy} />
      <div className="label-row"><label htmlFor={onCancel ? 'edit-content' : 'new-content'}>Content</label><span>{contentLength} / 1000</span></div>
      <textarea id={onCancel ? 'edit-content' : 'new-content'} value={content} onChange={(event) => setContent(event.target.value)} placeholder="Write something worth remembering..." rows="5" disabled={busy} />
      {validation && <p className="form-error" role="alert">{validation}</p>}
      <div className="form-actions">
        {onCancel && <button className="button button-light" type="button" onClick={onCancel} disabled={busy}>Cancel</button>}
        <button className="button button-primary" type="submit" disabled={busy}>{busy ? 'Saving...' : onCancel ? 'Save changes' : '+ Add note'}</button>
      </div>
    </form>
  );
}

export default function App() {
  const [notes, setNotes] = useState([]);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState('');
  const [actionError, setActionError] = useState('');
  const [busy, setBusy] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [formKey, setFormKey] = useState(0);
  const [refresh, setRefresh] = useState(0);

  useEffect(() => {
    const controller = new AbortController();
    setLoading(true);
    setLoadError('');
    const timer = setTimeout(async () => {
      try {
        const query = new URLSearchParams({ q: search, sort: 'newest' });
        const data = await request(`?${query}`, { signal: controller.signal });
        setNotes(data);
      } catch (error) {
        if (error.name !== 'AbortError') setLoadError(error.message || 'Could not connect to the API.');
      } finally {
        if (!controller.signal.aborted) setLoading(false);
      }
    }, 300);
    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [search, refresh]);

  async function saveNote(values, id) {
    setBusy(true);
    setActionError('');
    try {
      await request(id == null ? '' : `/${id}`, {
        method: id == null ? 'POST' : 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(values),
      });
      setEditingId(null);
      if (id == null) setFormKey((key) => key + 1);
      setRefresh((value) => value + 1);
    } catch (error) {
      setActionError(error.message || 'Could not save the note.');
    } finally {
      setBusy(false);
    }
  }

  async function deleteNote(id) {
    setBusy(true);
    setActionError('');
    try {
      await request(`/${id}`, { method: 'DELETE' });
      if (editingId === id) setEditingId(null);
      setRefresh((value) => value + 1);
    } catch (error) {
      setActionError(error.message || 'Could not delete the note.');
    } finally {
      setBusy(false);
    }
  }

  return (
    <main className="page">
      <header className="header">
        <div className="brand"><span className="brand-mark" aria-hidden="true">✳</span> LITTLE NOTES <span className="brand-divider">/</span> YOUR THINKING SPACE</div>
        <span className="header-note">A place for everything on your mind.</span>
      </header>

      <section className="intro">
        <p className="eyebrow"><span className="status-dot" /> YOUR PERSONAL NOTEBOOK</p>
        <h1>Make room for <em>ideas.</em></h1>
        <p>Capture the little things, the big ideas, and everything in between.</p>
      </section>

      <div className="workspace">
        <section className="composer panel" aria-labelledby="create-heading">
          <div className="panel-heading"><div><p className="eyebrow">START HERE</p><h2 id="create-heading">Write a note</h2></div><span className="heading-icon" aria-hidden="true">✎</span></div>
          <p className="section-description">A thought today, a good idea tomorrow.</p>
          <NoteForm key={formKey} busy={busy} onSave={(values) => saveNote(values)} />
        </section>

        <section className="collection" aria-labelledby="notes-heading">
          <div className="collection-heading"><div><p className="eyebrow">YOUR COLLECTION</p><h2 id="notes-heading">All notes <span className="count">{loading || loadError ? '–' : notes.length}</span></h2></div></div>
          <label className="search"><span aria-hidden="true">⌕</span><span className="sr-only">Search notes</span><input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Search your notes..." /></label>
          {actionError && <p className="error" role="alert">{actionError}</p>}
          {loading ? <div className="empty" role="status">Loading notes...</div> : loadError ? (
            <div className="empty error" role="alert"><p>Could not load notes: {loadError}</p><button className="button button-light" type="button" onClick={() => setRefresh((value) => value + 1)}>Try again</button></div>
          ) : notes.length === 0 ? (
            <div className="empty"><span className="empty-icon" aria-hidden="true">✳</span><h3>{search ? 'No matching notes' : 'No notes yet'}</h3><p>{search ? 'Try a different search term.' : 'Your first idea is waiting to be written.'}</p></div>
          ) : (
            <ul className="notes-list">{notes.map((note) => (
              <li className="note-card" key={note.id}>
                {editingId === note.id ? <NoteForm key={note.id} initial={note} busy={busy} onSave={(values) => saveNote(values, note.id)} onCancel={() => setEditingId(null)} /> : <>
                  <div className="note-top"><span className="note-tag">NOTE {String(note.id).padStart(2, '0')}</span><time dateTime={note.createdAt}>{new Date(note.createdAt).toLocaleDateString(undefined, { year: 'numeric', month: 'short', day: 'numeric' })}</time></div>
                  <h3>{note.title}</h3><p className="note-content">{note.content || 'No additional content.'}</p>
                  <div className="note-actions"><button type="button" disabled={busy} onClick={() => { setActionError(''); setEditingId(note.id); }}>Edit</button><button type="button" disabled={busy} onClick={() => deleteNote(note.id)}>Delete</button></div>
                </>}
              </li>
            ))}</ul>
          )}
        </section>
      </div>
      <footer>MADE FOR THE THOUGHTS WORTH KEEPING <span>✳</span> ONE NOTE AT A TIME</footer>
    </main>
  );
}
