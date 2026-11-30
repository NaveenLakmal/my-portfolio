import { useEffect } from 'react';
import { FileText, X } from 'lucide-react';
import Button from './Button';

interface CvNoticeModalProps {
  isOpen: boolean;
  onClose: () => void;
  note: string;
  ownerName: string;
}

export default function CvNoticeModal({
  isOpen,
  onClose,
  note,
  ownerName,
}: CvNoticeModalProps) {
  useEffect(() => {
    if (!isOpen) return undefined;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="cv-modal-title"
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm"
      onClick={onClose}
    >
      <div
        className="relative w-full max-w-md rounded-2xl border border-white/12 bg-[#111310] p-6 sm:p-7 shadow-2xl"
        onClick={(event) => event.stopPropagation()}
      >
        <button
          type="button"
          onClick={onClose}
          aria-label="Close CV notice dialog"
          className="absolute top-4 right-4 w-9 h-9 rounded-lg border border-white/10 text-[#9BA096] hover:text-white hover:border-[#C8FF24]/50 flex items-center justify-center transition-colors cursor-pointer"
        >
          <X className="w-4 h-4" aria-hidden="true" />
        </button>

        <div className="w-11 h-11 rounded-xl bg-[#C8FF24] text-[#050505] flex items-center justify-center mb-5">
          <FileText className="w-5 h-5" aria-hidden="true" />
        </div>

        <h3
          id="cv-modal-title"
          className="font-display text-xl font-semibold text-white mb-2"
        >
          {ownerName} — Curriculum Vitae
        </h3>
        <p className="text-sm leading-relaxed text-[#9BA096] mb-6">
          A direct PDF resume file has not been linked yet. {note}
        </p>

        <div className="flex flex-wrap items-center gap-3">
          <Button
            href="#contact"
            variant="primary"
            size="sm"
            showArrow
            onClick={onClose}
          >
            Request CV via Contact
          </Button>
          <Button variant="subtle" size="sm" onClick={onClose}>
            Close
          </Button>
        </div>
      </div>
    </div>
  );
}
