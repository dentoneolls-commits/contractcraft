import React, { useEffect, useRef, useState } from 'react';
import { Check, Eraser, PenTool, ShieldCheck, Type as TypeIcon, X } from 'lucide-react';

export interface DigitalSignatureData {
  signerRole: 'partyA' | 'partyB';
  signerName: string;
  signerTitle: string;
  signatureImageDataUrl: string;
  signedAtIso: string;
  signedAtDisplay: string;
  verificationId: string;
}

interface SignatureModalProps {
  isOpen: boolean;
  onClose: () => void;
  partyALabel: string;
  partyAName: string;
  partyBLabel: string;
  partyBName: string;
  existingSignature?: DigitalSignatureData | null;
  onApplySignature: (sig: DigitalSignatureData) => void;
}

const FONT_STYLES = [
  { id: 'script', label: 'Executive Script', fontFamily: '"Dancing Script", cursive' },
  { id: 'classic', label: 'Classic Italic', fontFamily: '"Lora", Georgia, serif' },
  { id: 'modern', label: 'Clean Serif', fontFamily: '"Plus Jakarta Sans", sans-serif' },
];

function generateVerificationId(): string {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  let part1 = '';
  let part2 = '';
  for (let i = 0; i < 4; i++) {
    part1 += chars[Math.floor(Math.random() * chars.length)];
    part2 += chars[Math.floor(Math.random() * chars.length)];
  }
  const stamp = Date.now().toString(36).toUpperCase().slice(-4);
  return `CC-${stamp}-${part1}-${part2}`;
}

export function SignatureModal({
  isOpen,
  onClose,
  partyALabel,
  partyAName,
  partyBLabel,
  partyBName,
  existingSignature,
  onApplySignature,
}: SignatureModalProps) {
  const [mode, setMode] = useState<'draw' | 'type'>('draw');
  const [signerRole, setSignerRole] = useState<'partyA' | 'partyB'>(
    existingSignature?.signerRole || 'partyB'
  );
  const [signerName, setSignerName] = useState<string>(
    existingSignature?.signerName || partyBName || ''
  );
  const [signerTitle, setSignerTitle] = useState<string>(
    existingSignature?.signerTitle || 'Authorized Signatory'
  );
  const [selectedFontIdx, setSelectedFontIdx] = useState(0);
  const [hasDrawn, setHasDrawn] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  const canvasRef = useRef<HTMLCanvasElement>(null);
  const isDrawingRef = useRef(false);

  useEffect(() => {
    if (!isOpen) return;
    setErrorMsg('');
    if (!existingSignature) {
      setSignerName(signerRole === 'partyA' ? partyAName : partyBName);
    }
  }, [isOpen]);

  useEffect(() => {
    if (!isOpen) return;
    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    document.addEventListener('keydown', handleEsc);
    return () => document.removeEventListener('keydown', handleEsc);
  }, [isOpen, onClose]);

  const handleRoleSwitch = (role: 'partyA' | 'partyB') => {
    setSignerRole(role);
    setSignerName(role === 'partyA' ? partyAName : partyBName);
  };

  const getCoords = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    if (!canvas) return { x: 0, y: 0 };
    const rect = canvas.getBoundingClientRect();
    const scaleX = canvas.width / rect.width;
    const scaleY = canvas.height / rect.height;
    return {
      x: (e.clientX - rect.left) * scaleX,
      y: (e.clientY - rect.top) * scaleY,
    };
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext('2d');
    if (!canvas || !ctx) return;
    canvas.setPointerCapture(e.pointerId);
    const { x, y } = getCoords(e);
    ctx.strokeStyle = '#0F172A';
    ctx.lineWidth = 3;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.beginPath();
    ctx.moveTo(x, y);
    isDrawingRef.current = true;
    setHasDrawn(true);
    setErrorMsg('');
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (!isDrawingRef.current) return;
    const ctx = canvasRef.current?.getContext('2d');
    if (!ctx) return;
    const { x, y } = getCoords(e);
    ctx.lineTo(x, y);
    ctx.stroke();
  };

  const handlePointerUp = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (!isDrawingRef.current) return;
    isDrawingRef.current = false;
    canvasRef.current?.releasePointerCapture(e.pointerId);
  };

  const clearCanvas = () => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext('2d');
    if (!canvas || !ctx) return;
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    setHasDrawn(false);
  };

  const renderTypedSignatureDataUrl = (name: string, fontFamily: string): string => {
    const offscreen = document.createElement('canvas');
    offscreen.width = 560;
    offscreen.height = 160;
    const ctx = offscreen.getContext('2d');
    if (!ctx) return '';
    ctx.clearRect(0, 0, offscreen.width, offscreen.height);
    ctx.fillStyle = '#0F172A';
    const isScript = fontFamily.includes('Dancing Script');
    ctx.font = `${isScript ? '700 58px' : 'italic 600 44px'} ${fontFamily}`;
    ctx.textBaseline = 'middle';
    ctx.fillText(name.trim(), 20, 82, 520);
    return offscreen.toDataURL('image/png');
  };

  const handleConfirm = (e: React.FormEvent) => {
    e.preventDefault();
    if (!signerName.trim()) {
      setErrorMsg('Please enter the full name of the signer.');
      return;
    }

    let dataUrl = '';
    if (mode === 'draw') {
      if (!hasDrawn || !canvasRef.current) {
        setErrorMsg('Please draw your signature on the pad above, or switch to Type Signature.');
        return;
      }
      dataUrl = canvasRef.current.toDataURL('image/png');
    } else {
      const style = FONT_STYLES[selectedFontIdx] || FONT_STYLES[0];
      dataUrl = renderTypedSignatureDataUrl(signerName, style.fontFamily);
    }

    const now = new Date();
    const signedAtIso = now.toISOString();
    const signedAtDisplay = now.toLocaleString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
      timeZoneName: 'short',
    });

    onApplySignature({
      signerRole,
      signerName: signerName.trim(),
      signerTitle: signerTitle.trim() || 'Authorized Signatory',
      signatureImageDataUrl: dataUrl,
      signedAtIso,
      signedAtDisplay,
      verificationId: generateVerificationId(),
    });
    onClose();
  };

  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#0F172A]/70 backdrop-blur-sm overflow-y-auto"
      role="dialog"
      aria-modal="true"
      aria-labelledby="sign-modal-title"
    >
      <div className="w-full max-w-lg rounded-2xl bg-white border border-slate-200 shadow-2xl overflow-hidden my-auto">
        <div className="px-6 py-4 bg-[#0F172A] text-white flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <PenTool className="w-4 h-4 text-[#10B981]" />
            <div>
              <h2 id="sign-modal-title" className="font-display text-base font-bold">
                Digital E-Signature &amp; Certificate
              </h2>
              <p className="text-[11px] text-slate-300">
                Stamps your signature &amp; verification ID directly onto the PDF
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close signature modal"
            className="w-8 h-8 rounded-lg bg-white/10 hover:bg-white/20 flex items-center justify-center text-white cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <form onSubmit={handleConfirm} className="p-6 space-y-4">
          {/* Signing As Toggle */}
          <div>
            <label className="block text-xs font-semibold text-[#0F172A] mb-1.5">
              Signing Party
            </label>
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => handleRoleSwitch('partyA')}
                className={`p-2.5 rounded-xl border text-left text-xs transition-colors cursor-pointer ${
                  signerRole === 'partyA'
                    ? 'border-[#10B981] bg-emerald-50/70 font-semibold text-[#0F172A]'
                    : 'border-slate-200 text-slate-600 hover:bg-slate-50'
                }`}
              >
                <div className="text-[11px] text-slate-500">{partyALabel}</div>
                <div className="truncate mt-0.5">{partyAName}</div>
              </button>
              <button
                type="button"
                onClick={() => handleRoleSwitch('partyB')}
                className={`p-2.5 rounded-xl border text-left text-xs transition-colors cursor-pointer ${
                  signerRole === 'partyB'
                    ? 'border-[#10B981] bg-emerald-50/70 font-semibold text-[#0F172A]'
                    : 'border-slate-200 text-slate-600 hover:bg-slate-50'
                }`}
              >
                <div className="text-[11px] text-slate-500">{partyBLabel}</div>
                <div className="truncate mt-0.5">{partyBName}</div>
              </button>
            </div>
          </div>

          {/* Name & Title */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-[#0F172A] mb-1">
                Signer Full Name
              </label>
              <input
                type="text"
                value={signerName}
                onChange={(e) => setSignerName(e.target.value)}
                placeholder="Full legal name"
                className="w-full h-10 px-3 rounded-lg border border-slate-300 text-sm text-[#0F172A] focus:outline-none focus:border-[#10B981]"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#0F172A] mb-1">
                Title / Role
              </label>
              <input
                type="text"
                value={signerTitle}
                onChange={(e) => setSignerTitle(e.target.value)}
                placeholder="e.g. Managing Director"
                className="w-full h-10 px-3 rounded-lg border border-slate-300 text-sm text-[#0F172A] focus:outline-none focus:border-[#10B981]"
              />
            </div>
          </div>

          {/* Mode Tabs */}
          <div className="grid grid-cols-2 gap-1 p-1 bg-slate-100 rounded-xl">
            <button
              type="button"
              onClick={() => setMode('draw')}
              className={`flex items-center justify-center gap-1.5 py-2 rounded-lg text-xs font-semibold cursor-pointer ${
                mode === 'draw' ? 'bg-white text-[#0F172A] shadow-sm' : 'text-slate-600'
              }`}
            >
              <PenTool className="w-3.5 h-3.5" />
              <span>Draw Signature</span>
            </button>
            <button
              type="button"
              onClick={() => setMode('type')}
              className={`flex items-center justify-center gap-1.5 py-2 rounded-lg text-xs font-semibold cursor-pointer ${
                mode === 'type' ? 'bg-white text-[#0F172A] shadow-sm' : 'text-slate-600'
              }`}
            >
              <TypeIcon className="w-3.5 h-3.5" />
              <span>Executive Cursive Font</span>
            </button>
          </div>

          {/* Signature Pad or Typed Preview */}
          {mode === 'draw' ? (
            <div className="space-y-2">
              <div className="flex items-center justify-between text-xs text-slate-500">
                <span>Sign with mouse, trackpad, or finger</span>
                <button
                  type="button"
                  onClick={clearCanvas}
                  className="inline-flex items-center gap-1 text-slate-600 hover:text-[#0F172A] font-medium cursor-pointer"
                >
                  <Eraser className="w-3.5 h-3.5" />
                  <span>Clear</span>
                </button>
              </div>
              <div className="rounded-xl border-2 border-dashed border-slate-300 bg-slate-50 overflow-hidden">
                <canvas
                  ref={canvasRef}
                  width={560}
                  height={160}
                  onPointerDown={handlePointerDown}
                  onPointerMove={handlePointerMove}
                  onPointerUp={handlePointerUp}
                  onPointerCancel={handlePointerUp}
                  className="w-full h-36 touch-none cursor-crosshair block"
                />
              </div>
            </div>
          ) : (
            <div className="space-y-2.5">
              <div className="text-xs text-slate-500">Choose signature typography:</div>
              <div className="space-y-2">
                {FONT_STYLES.map((style, idx) => (
                  <button
                    key={style.id}
                    type="button"
                    onClick={() => setSelectedFontIdx(idx)}
                    className={`w-full px-4 py-3 rounded-xl border text-left flex items-center justify-between gap-3 transition-colors cursor-pointer ${
                      selectedFontIdx === idx
                        ? 'border-[#10B981] bg-emerald-50/50 ring-1 ring-[#10B981]'
                        : 'border-slate-200 hover:bg-slate-50'
                    }`}
                  >
                    <span
                      className="text-2xl text-[#0F172A] truncate"
                      style={{
                        fontFamily: style.fontFamily,
                        fontStyle: style.id === 'classic' ? 'italic' : 'normal',
                      }}
                    >
                      {signerName || 'Your Signature'}
                    </span>
                    <span className="text-[11px] font-medium text-slate-500 shrink-0 flex items-center gap-1">
                      {selectedFontIdx === idx && <Check className="w-3.5 h-3.5 text-[#10B981]" />}
                      {style.label}
                    </span>
                  </button>
                ))}
              </div>
            </div>
          )}

          {errorMsg && <p className="text-xs text-red-600 font-medium">{errorMsg}</p>}

          <div className="rounded-xl bg-slate-50 border border-slate-200 p-3 flex items-center gap-2.5 text-xs text-slate-600">
            <ShieldCheck className="w-4 h-4 text-[#059669] shrink-0" />
            <span>
              Generates a timestamped Digital Signature Verification Certificate on your document &amp; PDF export.
            </span>
          </div>

          <button
            type="submit"
            className="w-full py-3 px-4 rounded-xl bg-[#10B981] hover:bg-[#059669] text-[#0F172A] hover:text-white font-semibold text-sm transition-colors cursor-pointer"
          >
            Stamp Signature &amp; Certificate
          </button>
        </form>
      </div>
    </div>
  );
}
