import { Download, ExternalLink, X } from 'lucide-react';
import { useEffect } from 'react';
import { formatFileSize, getMaterialFileUrl } from '../lib/api';
import type { MaterialRecord } from '../types/cma';

interface PdfPreviewModalProps {
  material: MaterialRecord | null;
  onClose: () => void;
}

export function PdfPreviewModal({ material, onClose }: PdfPreviewModalProps) {
  useEffect(() => {
    if (!material) return;
    function onKeyDown(e: KeyboardEvent) {
      if (e.key === 'Escape') {
        onClose();
      }
    }
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [material, onClose]);

  if (!material) return null;

  const previewUrl = getMaterialFileUrl(material.id, false);
  const downloadUrl = getMaterialFileUrl(material.id, true);

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="pdf-preview-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/75 p-4 backdrop-blur-sm"
      onClick={onClose}
    >
      <div
        className="flex h-[88vh] w-full max-w-5xl flex-col overflow-hidden rounded-xl border border-[#DCE4F2] bg-white shadow-2xl dark:border-[#192B52] dark:bg-[#0A1733]"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#DCE4F2] px-5 py-4 dark:border-[#192B52]">
          <div className="min-w-0 flex-1">
            <h2
              id="pdf-preview-title"
              className="truncate font-serif-display text-lg font-semibold text-[#07142B] dark:text-[#F8FAFC]"
            >
              {material.title}
            </h2>
            <p className="mt-0.5 text-xs text-slate-600 dark:text-slate-400">
              <span>{material.level}</span>
              <span aria-hidden="true"> · </span>
              <span>{material.subject}</span>
              <span aria-hidden="true"> · </span>
              <span>{material.type}</span>
              <span aria-hidden="true"> · </span>
              <span className="tabular-nums">{formatFileSize(material.file_size)}</span>
            </p>
          </div>

          <div className="flex shrink-0 items-center gap-2">
            <a
              href={previewUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 rounded-lg border border-[#CBD5E1] px-3 py-2 text-xs font-medium whitespace-nowrap text-slate-700 transition-colors hover:border-[#0D47C7] hover:text-[#0D47C7] dark:border-[#1E335C] dark:text-slate-200 dark:hover:border-[#F5C438] dark:hover:text-[#F5C438]"
            >
              <ExternalLink className="h-3.5 w-3.5" />
              New Tab
            </a>
            <a
              href={downloadUrl}
              download={material.file_name}
              className="inline-flex items-center gap-1.5 rounded-lg bg-[#0D47C7] px-3.5 py-2 text-xs font-medium whitespace-nowrap text-white transition-colors hover:bg-[#1D5CE6] dark:bg-[#F5C438] dark:text-[#050C1C] dark:hover:bg-[#FDE047]"
            >
              <Download className="h-3.5 w-3.5" />
              Download PDF
            </a>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close PDF preview"
              className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-slate-200 text-slate-600 transition-colors hover:bg-slate-100 hover:text-slate-900 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800 dark:hover:text-white"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>

        <div className="relative flex-1 bg-slate-100 dark:bg-[#060E1F]">
          <iframe
            title={`PDF preview of ${material.title}`}
            src={previewUrl}
            className="h-full w-full border-0"
          />
        </div>
      </div>
    </div>
  );
}
