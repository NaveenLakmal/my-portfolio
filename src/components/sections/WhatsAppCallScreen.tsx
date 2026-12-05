import { useState } from 'react';
import {
  AlertCircle,
  ArrowLeft,
  Check,
  Lock,
  Mic,
  MicOff,
  Phone,
  PhoneOff,
  RotateCw,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { motion, useReducedMotion } from 'motion/react';
import type { AudioOutputDevice } from '../../audio/voiceCallAudioEngine';
import { formatCallDuration } from '../../audio/pcmWorkletUtils';
import type { WhatsAppCallState } from '../../hooks/useWhatsAppCall';
import FallbackImage from '../common/FallbackImage';

const FIXED_DISPLAY_NUMBER = '+94 78 941 8306';

interface WhatsAppCallScreenProps {
  recipientName: string;
  portraitImage: string;
  shortName: string;
  callState: WhatsAppCallState;
  isMuted: boolean;
  isSpeakerMuted: boolean;
  durationSeconds: number;
  error: string | null;
  endReason: string | null;
  micLevel: number;
  remoteLevel: number;
  supportsSinkSelection: boolean;
  outputDevices: AudioOutputDevice[];
  selectedOutputDeviceId: string;
  onToggleMute: () => void;
  onToggleSpeaker: () => void;
  onSelectOutputDevice: (deviceId: string) => void;
  onHangup: () => void;
  onRetry: () => void;
  onClose: () => void;
}

function getStatusLabel(
  state: WhatsAppCallState,
  durationSeconds: number,
  endReason: string | null,
): string {
  switch (state) {
    case 'requesting_mic':
      return 'Requesting microphone...';
    case 'initializing':
      return 'Initializing...';
    case 'calling':
      return 'Calling...';
    case 'ringing':
      return 'Ringing';
    case 'connecting':
      return 'Connecting...';
    case 'connected':
      return formatCallDuration(durationSeconds);
    case 'reconnecting':
      return 'Reconnecting...';
    case 'ending':
      return 'Ending call...';
    case 'ended':
      if (endReason === 'rejected') return 'Call declined';
      if (endReason === 'timeout') return 'No answer';
      return 'Call ended';
    case 'failed':
      return 'Call failed';
    default:
      return '';
  }
}

export default function WhatsAppCallScreen({
  recipientName,
  portraitImage,
  shortName,
  callState,
  isMuted,
  isSpeakerMuted,
  durationSeconds,
  error,
  endReason,
  micLevel,
  remoteLevel,
  supportsSinkSelection,
  outputDevices,
  selectedOutputDeviceId,
  onToggleMute,
  onToggleSpeaker,
  onSelectOutputDevice,
  onHangup,
  onRetry,
  onClose,
}: WhatsAppCallScreenProps) {
  const shouldReduceMotion = useReducedMotion();
  const [deviceMenuOpen, setDeviceMenuOpen] = useState(false);

  const isTerminal = callState === 'ended' || callState === 'failed';
  const isRingingOrCalling =
    callState === 'requesting_mic' ||
    callState === 'initializing' ||
    callState === 'calling' ||
    callState === 'ringing' ||
    callState === 'connecting' ||
    callState === 'reconnecting';
  const isConnected = callState === 'connected';
  const statusText = getStatusLabel(callState, durationSeconds, endReason);

  // Combine remote and mic levels subtly for live voice ring feedback when connected
  const activeVoiceScale = isConnected
    ? 1 + Math.min(0.14, Math.max(remoteLevel, isMuted ? 0 : micLevel * 0.65) * 0.14)
    : 1;

  return (
    <motion.div
      data-testid="whatsapp-call-screen"
      initial={shouldReduceMotion ? { opacity: 1 } : { opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      exit={shouldReduceMotion ? { opacity: 0 } : { opacity: 0, y: 12 }}
      transition={{ duration: 0.22, ease: 'easeOut' }}
      className="relative flex-1 min-h-0 flex flex-col justify-between bg-[#0B141A] text-[#E9EDEF] overflow-hidden select-none"
    >
      {/* Subtle WhatsApp dark voice call ambient gradient + faint doodle texture */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 whatsapp-doodle-bg opacity-45"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            'radial-gradient(ellipse 90% 55% at 50% 24%, rgba(16, 68, 52, 0.36) 0%, rgba(11, 20, 26, 0.9) 62%, #0B141A 100%)',
        }}
      />

      {/* Top WhatsApp Call Bar */}
      <div className="relative z-10 px-3 pt-3.5 pb-2 flex items-center justify-between">
        <button
          type="button"
          onClick={isTerminal ? onClose : onHangup}
          aria-label={isTerminal ? 'Return to chat' : 'End call and return to chat'}
          className="w-9 h-9 rounded-full flex items-center justify-center text-[#E9EDEF]/85 hover:bg-white/10 transition-colors cursor-pointer"
        >
          <ArrowLeft className="w-5 h-5" aria-hidden="true" />
        </button>

        <div className="inline-flex items-center gap-1.5 text-[11px] font-medium text-[#8696A0]">
          <Lock className="w-3 h-3 text-[#8696A0]" aria-hidden="true" />
          <span>End-to-end encrypted</span>
        </div>

        <div className="w-9 h-9" aria-hidden="true" />
      </div>

      {/* Center Caller Identity + Large Circular Avatar */}
      <div className="relative z-10 flex-1 flex flex-col items-center justify-center px-5 pb-4 text-center">
        <div className="mb-6">
          <h3 className="text-[22px] sm:text-[24px] font-medium tracking-[-0.015em] text-[#E9EDEF] leading-tight">
            {recipientName}
          </h3>
          <p className="mt-1 text-[13px] text-[#8696A0] tracking-wide font-normal">
            {FIXED_DISPLAY_NUMBER}
          </p>
          <p
            aria-live="polite"
            data-testid="whatsapp-call-status"
            className={`mt-2.5 text-[14px] font-medium tabular-nums inline-flex items-center justify-center gap-2 ${
              callState === 'failed'
                ? 'text-red-300'
                : isConnected
                  ? 'text-[#25D366]'
                  : 'text-[#D1D7DB]'
            }`}
          >
            {isConnected && (
              <span
                aria-hidden="true"
                className="w-2 h-2 rounded-full bg-[#25D366] animate-pulse"
              />
            )}
            <span>{statusText}</span>
          </p>
        </div>

        {/* Large Circular Profile Picture with Calling/Voice Pulse */}
        <div className="relative flex items-center justify-center my-2">
          {isRingingOrCalling && !shouldReduceMotion && (
            <>
              <span
                aria-hidden="true"
                className="absolute w-36 h-36 sm:w-40 sm:h-40 rounded-full border border-[#25D366]/35 animate-ping [animation-duration:2.2s]"
              />
              <span
                aria-hidden="true"
                className="absolute w-44 h-44 sm:w-48 sm:h-48 rounded-full border border-[#25D366]/15 animate-ping [animation-duration:2.8s]"
              />
            </>
          )}

          {isConnected && (
            <span
              aria-hidden="true"
              style={{ transform: `scale(${activeVoiceScale})` }}
              className="absolute w-32 h-32 sm:w-36 sm:h-36 rounded-full bg-[#25D366]/20 transition-transform duration-100"
            />
          )}

          <div
            className={`relative w-28 h-28 sm:w-32 sm:h-32 rounded-full overflow-hidden bg-[#1F2C34] shadow-[0_12px_36px_rgba(0,0,0,0.6)] ring-2 ${
              callState === 'failed'
                ? 'ring-red-400/50'
                : isConnected
                  ? 'ring-[#25D366]/70'
                  : 'ring-white/15'
            }`}
          >
            <FallbackImage
              src={portraitImage}
              alt={recipientName}
              fallbackTitle={shortName}
              className="w-full h-full object-cover object-top"
            />
          </div>
        </div>

        {/* Error / Status Pill */}
        {error && (
          <div
            role="alert"
            className="mt-5 max-w-[300px] rounded-2xl bg-red-950/80 border border-red-400/35 px-3.5 py-2.5 text-[12px] leading-snug text-red-200 flex items-start gap-2 text-left"
          >
            <AlertCircle
              className="w-4 h-4 text-red-300 shrink-0 mt-0.5"
              aria-hidden="true"
            />
            <span>{error}</span>
          </div>
        )}

        {isConnected && isMuted && (
          <div className="mt-4 inline-flex items-center gap-1.5 rounded-full bg-white/10 px-3 py-1 text-[11.5px] text-[#D1D7DB]">
            <MicOff className="w-3.5 h-3.5 text-amber-300" aria-hidden="true" />
            <span>Your microphone is muted</span>
          </div>
        )}
      </div>

      {/* Bottom WhatsApp Calling Action Dock */}
      <div className="relative z-20 px-4 pb-5 pt-2">
        {deviceMenuOpen && supportsSinkSelection && outputDevices.length > 1 && (
          <div
            role="menu"
            aria-label="Select audio output device"
            className="mb-2.5 mx-auto max-w-[280px] rounded-2xl bg-[#1F2C34] border border-white/10 shadow-[0_12px_32px_rgba(0,0,0,0.6)] py-1.5"
          >
            {outputDevices.map((device) => {
              const selected = device.deviceId === selectedOutputDeviceId;
              return (
                <button
                  key={device.deviceId}
                  type="button"
                  role="menuitemradio"
                  aria-checked={selected}
                  onClick={() => {
                    onSelectOutputDevice(device.deviceId);
                    setDeviceMenuOpen(false);
                  }}
                  className="w-full px-3.5 py-2 text-left text-[12px] text-[#E9EDEF] hover:bg-white/8 flex items-center justify-between gap-2 cursor-pointer"
                >
                  <span className="truncate">{device.label}</span>
                  {selected && (
                    <Check
                      className="w-3.5 h-3.5 text-[#25D366] shrink-0"
                      aria-hidden="true"
                    />
                  )}
                </button>
              );
            })}
          </div>
        )}

        {isTerminal ? (
          <div className="mx-auto max-w-[320px] rounded-[28px] bg-[#1F2C34]/95 border border-white/8 px-5 py-3.5 shadow-[0_12px_34px_rgba(0,0,0,0.5)] flex items-center justify-center gap-5">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2.5 rounded-full bg-white/10 hover:bg-white/16 text-[13px] font-medium text-[#E9EDEF] transition-colors cursor-pointer"
            >
              Back to chat
            </button>

            <button
              type="button"
              onClick={onRetry}
              aria-label="Call again"
              className="w-12 h-12 rounded-full bg-[#25D366] hover:bg-[#2be06f] text-[#0B141A] flex items-center justify-center shadow-[0_4px_16px_rgba(37,211,102,0.35)] transition-transform active:scale-95 cursor-pointer"
            >
              {callState === 'failed' ? (
                <RotateCw className="w-5 h-5" aria-hidden="true" />
              ) : (
                <Phone className="w-5 h-5" aria-hidden="true" />
              )}
            </button>
          </div>
        ) : (
          <div className="mx-auto max-w-[320px] rounded-[28px] bg-[#1F2C34]/95 border border-white/8 px-5 py-3.5 shadow-[0_12px_34px_rgba(0,0,0,0.5)] flex items-center justify-around">
            {/* Speaker / Output Control */}
            <div className="flex flex-col items-center gap-1">
              <button
                type="button"
                aria-label={isSpeakerMuted ? 'Unmute speaker' : 'Mute speaker'}
                aria-pressed={isSpeakerMuted}
                onClick={onToggleSpeaker}
                onContextMenu={(e) => {
                  if (supportsSinkSelection && outputDevices.length > 1) {
                    e.preventDefault();
                    setDeviceMenuOpen((prev) => !prev);
                  }
                }}
                className={`w-12 h-12 rounded-full flex items-center justify-center transition-colors cursor-pointer ${
                  isSpeakerMuted
                    ? 'bg-white text-[#0B141A]'
                    : 'bg-white/12 text-[#E9EDEF] hover:bg-white/20'
                }`}
              >
                {isSpeakerMuted ? (
                  <VolumeX className="w-5 h-5" aria-hidden="true" />
                ) : (
                  <Volume2 className="w-5 h-5" aria-hidden="true" />
                )}
              </button>
              {supportsSinkSelection && outputDevices.length > 1 && (
                <button
                  type="button"
                  onClick={() => setDeviceMenuOpen((prev) => !prev)}
                  className="text-[10px] text-[#8696A0] hover:text-[#E9EDEF] cursor-pointer"
                >
                  Audio output
                </button>
              )}
            </div>

            {/* Microphone Mute/Unmute */}
            <button
              type="button"
              aria-label={isMuted ? 'Unmute microphone' : 'Mute microphone'}
              aria-pressed={isMuted}
              onClick={onToggleMute}
              className={`w-12 h-12 rounded-full flex items-center justify-center transition-colors cursor-pointer ${
                isMuted
                  ? 'bg-white text-[#0B141A]'
                  : 'bg-white/12 text-[#E9EDEF] hover:bg-white/20'
              }`}
            >
              {isMuted ? (
                <MicOff className="w-5 h-5" aria-hidden="true" />
              ) : (
                <Mic className="w-5 h-5" aria-hidden="true" />
              )}
            </button>

            {/* Prominent Red End-Call Button */}
            <button
              type="button"
              aria-label="End call"
              onClick={onHangup}
              className="w-12 h-12 rounded-full bg-[#EA0038] hover:bg-[#ff194d] text-white flex items-center justify-center shadow-[0_6px_18px_rgba(234,0,56,0.4)] transition-transform active:scale-95 cursor-pointer"
            >
              <PhoneOff className="w-5 h-5" aria-hidden="true" />
            </button>
          </div>
        )}
      </div>
    </motion.div>
  );
}
