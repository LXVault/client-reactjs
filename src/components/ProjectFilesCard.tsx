import { useRef } from 'react';
import type { ChangeEvent } from 'react';
import { formatBytes, formatDateTime } from '../format';
import type { ProjectFiles } from '../hooks/useProjectFiles';
import Modal from './Modal';

// Mirror the backend allow-list so the picker only offers valid types.
const ALLOWED_FILE_TYPES = '.md,.txt,.pdf';

interface ProjectFilesCardProps {
  projectFiles: ProjectFiles;
  canEdit: boolean;
}

// Central index: the files this project's knowledge base was built from.
export default function ProjectFilesCard({ projectFiles, canEdit }: ProjectFilesCardProps) {
  const { files, error, uploading, upload, fileToDelete, setFileToDelete, deleting, confirmDelete } =
    projectFiles;
  const fileInputRef = useRef<HTMLInputElement>(null);

  const onUpload = async (e: ChangeEvent<HTMLInputElement>) => {
    const picked = e.target.files;
    if (!picked || picked.length === 0) return;
    await upload(picked);
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  return (
    <>
      <div className="card" style={{ marginTop: '1.5rem' }}>
        <div className="page-header" style={{ marginBottom: '0.75rem' }}>
          <div>
            <h2 className="section-title" style={{ margin: 0 }}>Knowledge files</h2>
            <p className="muted" style={{ margin: 0 }}>
              The source files this project's knowledge base was built from
              (.md, .txt, .pdf). Each file is split into searchable chunks.
            </p>
          </div>
          {/* Upload is owner/admin only. */}
          {canEdit && (
            <div>
              <input
                ref={fileInputRef}
                type="file"
                accept={ALLOWED_FILE_TYPES}
                multiple
                onChange={onUpload}
                disabled={uploading}
                style={{ display: 'none' }}
                id="file-upload-input"
              />
              <button
                type="button"
                className="btn btn-inline"
                onClick={() => fileInputRef.current && fileInputRef.current.click()}
                disabled={uploading}
              >
                {uploading ? 'Uploading…' : '+ Upload files'}
              </button>
            </div>
          )}
        </div>

        {error && <div className="error-banner">{error}</div>}

        {files.length === 0 ? (
          <p className="muted">
            No files yet.{' '}
            {canEdit
              ? 'Upload .md, .txt or .pdf files to populate the knowledge base.'
              : 'An owner or admin can upload files to populate the knowledge base.'}
          </p>
        ) : (
          <div className="table-wrap">
            <table className="table">
              <thead>
                <tr>
                  <th>File</th>
                  <th>Type</th>
                  <th>Size</th>
                  <th>Chunks</th>
                  <th>Uploaded by</th>
                  <th>Uploaded</th>
                  {canEdit && <th aria-label="actions" />}
                </tr>
              </thead>
              <tbody>
                {files.map((file) => (
                  <tr key={file.id}>
                    <td className="strong">{file.filename}</td>
                    <td>
                      <span className="badge badge-muted">{file.file_type}</span>
                    </td>
                    <td className="muted">{formatBytes(file.byte_size)}</td>
                    <td>{file.chunk_count ?? 0}</td>
                    <td className="muted">{file.uploaded_by || '—'}</td>
                    <td className="muted">{formatDateTime(file.created_at)}</td>
                    {canEdit && (
                      <td className="row-actions">
                        <button
                          type="button"
                          className="link-btn danger"
                          onClick={() => setFileToDelete(file)}
                        >
                          Delete
                        </button>
                      </td>
                    )}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {fileToDelete && (
        <Modal
          title="Delete file"
          onClose={() => !deleting && setFileToDelete(null)}
          footer={
            <>
              <button
                type="button"
                className="btn btn-ghost"
                onClick={() => setFileToDelete(null)}
                disabled={deleting}
              >
                Cancel
              </button>
              <button
                type="button"
                className="btn"
                onClick={confirmDelete}
                disabled={deleting}
              >
                {deleting ? 'Deleting…' : 'Delete file'}
              </button>
            </>
          }
        >
          <p>
            Delete <strong>{fileToDelete.filename}</strong> and its{' '}
            {fileToDelete.chunk_count ?? 0} knowledge chunk
            {fileToDelete.chunk_count === 1 ? '' : 's'}? This cannot be undone.
          </p>
        </Modal>
      )}
    </>
  );
}
