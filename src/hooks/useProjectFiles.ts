import { useEffect, useState } from 'react';
import type { KnowledgeFile } from '../api/types';
import { api, errorMessage } from '../api/client';

interface Options {
  /** Receives the success message, or '' when a new upload clears the last one. */
  onNotice: (message: string) => void;
  /** Reloads the project, whose own details change with its files. */
  onChanged: () => Promise<void>;
}

/**
 * A project's knowledge files: the list, and uploading to and deleting from it.
 * Called by the page rather than the card, so the list loads alongside the
 * project instead of after it.
 */
export function useProjectFiles(projectId: string, { onNotice, onChanged }: Options) {
  const [files, setFiles] = useState<KnowledgeFile[]>([]);
  const [error, setError] = useState('');
  const [uploading, setUploading] = useState(false);
  const [fileToDelete, setFileToDelete] = useState<KnowledgeFile | null>(null);
  const [deleting, setDeleting] = useState(false);

  async function load(): Promise<void> {
    try {
      const data = await api.listFiles(projectId);
      setFiles(data.files || []);
      setError('');
    } catch (err) {
      setError(errorMessage(err, 'Could not load files'));
    }
  }

  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [projectId]);

  async function upload(picked: FileList): Promise<void> {
    setUploading(true);
    setError('');
    onNotice('');
    try {
      const data = await api.uploadFiles(projectId, picked);
      const failed = (data && data.failed) || [];
      const okCount = (data && data.files ? data.files.length : 0);
      if (okCount > 0) {
        onNotice(
          `Uploaded ${okCount} file${okCount === 1 ? '' : 's'} to the knowledge base.`
        );
      }
      await load();
      // After load, which clears the error when it succeeds.
      if (failed.length > 0) {
        setError(
          `Some files were skipped: ${failed.map((f) => `${f.filename} (${f.error})`).join('; ')}`
        );
      }
      await onChanged();
    } catch (err) {
      setError(errorMessage(err, 'Upload failed'));
    } finally {
      setUploading(false);
    }
  }

  async function confirmDelete(): Promise<void> {
    if (!fileToDelete) return;
    setDeleting(true);
    setError('');
    try {
      await api.deleteFile(projectId, fileToDelete.id);
      onNotice(`Removed "${fileToDelete.filename}" from the knowledge base.`);
      setFileToDelete(null);
      await load();
      await onChanged();
    } catch (err) {
      setError(errorMessage(err, 'Could not delete file'));
    } finally {
      setDeleting(false);
    }
  }

  return { files, error, uploading, upload, fileToDelete, setFileToDelete, deleting, confirmDelete };
}

export type ProjectFiles = ReturnType<typeof useProjectFiles>;
