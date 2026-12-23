import { useEffect, useState } from 'react';
import type { ChangeEvent, FormEvent } from 'react';
import type { DocumentPayload, ProjectDocument } from '../api/types';
import { useParams, Link } from 'react-router-dom';
import { api, errorMessage } from '../api/client';
import Modal from '../components/Modal';
import ProjectFilesCard from '../components/ProjectFilesCard';
import { formatDateTime } from '../format';
import { useProjectFiles } from '../hooks/useProjectFiles';

export default function ProjectDetail() {
  // The route is /documents/:id, so the param is always present.
  const { id = '' } = useParams<{ id: string }>();

  const [document, setDocument] = useState<ProjectDocument | null>(null);
  const [canEdit, setCanEdit] = useState(false);
  const [role, setRole] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');

  // Edit state. Fields are display-only until the user clicks "Edit".
  const [editing, setEditing] = useState(false);
  const [form, setForm] = useState<DocumentPayload>({ title: '', summary: '' });
  const [confirming, setConfirming] = useState(false);
  const [saving, setSaving] = useState(false);

  const projectFiles = useProjectFiles(id, { onNotice: setNotice, onChanged: load });

  async function load(): Promise<void> {
    try {
      const data = await api.getDocument(id);
      setDocument(data.document);
      setCanEdit(Boolean(data.canEdit));
      setRole(data.role || null);
      setError('');
    } catch (err) {
      setError(errorMessage(err, 'Could not load project'));
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id]);

  const startEdit = () => {
    if (!document) return;
    setNotice('');
    setForm({ title: document.title || '', summary: document.summary || '' });
    setEditing(true);
  };

  const cancelEdit = () => {
    setEditing(false);
    setConfirming(false);
  };

  const onChange = (e: ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => setForm((f) => ({ ...f, [e.target.name]: e.target.value }));

  // Save is a two-step action: clicking Save opens a confirmation popup; the
  // actual PUT only happens after the user confirms.
  const requestSave = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setError('');
    if (!form.title.trim()) {
      setError('Title cannot be empty');
      return;
    }
    setConfirming(true);
  };

  const confirmSave = async () => {
    setSaving(true);
    setError('');
    try {
      const data = await api.updateDocument(id, {
        title: form.title.trim(),
        summary: form.summary.trim(),
      });
      setDocument(data.document);
      setEditing(false);
      setConfirming(false);
      setNotice('Project updated.');
    } catch (err) {
      setError(errorMessage(err, 'Could not update project'));
      setConfirming(false);
    } finally {
      setSaving(false);
    }
  };

  if (loading) return <div className="page-center">Loading project…</div>;

  if (error && !document) {
    return (
      <div>
        <Link className="link-btn" to="/">← Back to dashboard</Link>
        <div className="error-banner" style={{ marginTop: '1rem' }}>{error}</div>
      </div>
    );
  }

  // A successful load always sets the document, and a failed one sets the
  // error handled above, so this only narrows the type for what follows.
  if (!document) return null;

  return (
    <div>
      <Link className="link-btn" to="/">← Back to dashboard</Link>

      <div className="page-header" style={{ marginTop: '0.75rem' }}>
        <div>
          <h1>Project details</h1>
          <p className="muted">View and manage this project.</p>
        </div>
        {/* Edit button only appears for owners and admins. */}
        {canEdit && !editing && (
          <button type="button" className="btn btn-inline" onClick={startEdit}>
            Edit
          </button>
        )}
      </div>

      {error && <div className="error-banner">{error}</div>}
      {notice && <div className="success-banner">{notice}</div>}

      <div className="card" style={{ maxWidth: 640 }}>
        {editing ? (
          <form onSubmit={requestSave}>
            <div className="form-group">
              <label htmlFor="title">Title</label>
              <input
                id="title"
                name="title"
                value={form.title}
                onChange={onChange}
                required
                autoFocus
              />
            </div>
            <div className="form-group">
              <label htmlFor="summary">Description</label>
              <textarea
                id="summary"
                name="summary"
                value={form.summary}
                onChange={onChange}
                rows={4}
                placeholder="A short description of this project"
              />
            </div>
            <div className="btn-row">
              <button type="submit" className="btn btn-inline">Save</button>
              <button type="button" className="btn btn-ghost" onClick={cancelEdit}>
                Cancel
              </button>
            </div>
          </form>
        ) : (
          <>
            <div className="form-group">
              <span className="label muted">Title</span>
              <strong>{document.title}</strong>
            </div>
            <div className="form-group">
              <span className="label muted">Description</span>
              <span>{document.summary || <span className="muted">—</span>}</span>
            </div>
            <div className="form-group">
              <span className="label muted">Your role</span>
              <span className="badge badge-muted">{role || 'member'}</span>
            </div>
            <div className="form-group">
              <span className="label muted">Created</span>
              <strong>{formatDateTime(document.created_at)}</strong>
            </div>
            <div className="form-group">
              <span className="label muted">Last updated</span>
              <strong>{formatDateTime(document.updated_at)}</strong>
            </div>
          </>
        )}
      </div>

      <ProjectFilesCard projectFiles={projectFiles} canEdit={canEdit} />

      <div style={{ marginTop: '1rem' }}>
        <Link className="link-btn" to={`/documents/${id}/members`}>
          Manage members & settings →
        </Link>
      </div>

      {confirming && (
        <Modal
          title="Confirm changes"
          onClose={() => !saving && setConfirming(false)}
          footer={
            <>
              <button
                type="button"
                className="btn btn-ghost"
                onClick={() => setConfirming(false)}
                disabled={saving}
              >
                Cancel
              </button>
              <button type="button" className="btn" onClick={confirmSave} disabled={saving}>
                {saving ? 'Saving…' : 'Confirm & save'}
              </button>
            </>
          }
        >
          <p>Save these changes to the project?</p>
          <div className="form-group">
            <span className="label muted">Title</span>
            <strong>{form.title.trim()}</strong>
          </div>
          <div className="form-group">
            <span className="label muted">Description</span>
            <span>{form.summary.trim() || <span className="muted">—</span>}</span>
          </div>
        </Modal>
      )}
    </div>
  );
}
