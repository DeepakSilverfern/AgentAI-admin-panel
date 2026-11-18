import { Button } from '@/components/ui/button';

export interface MuteToggleProps {
  muted: boolean;
  onToggle: () => void;
  disabled?: boolean;
}

function SpeakerOn() {
  return (
    <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M4 9v6h4l5 4V5L8 9z" />
      <path d="M16 9a4 4 0 010 6M18.5 6.5a7.5 7.5 0 010 11" />
    </svg>
  );
}

function SpeakerOff() {
  return (
    <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M4 9v6h4l5 4V5L8 9z" />
      <path d="M17 9l5 6M22 9l-5 6" />
    </svg>
  );
}

/** Mutes voice replies for this user in every app (the preference lives at the backend). */
export function MuteToggle({ muted, onToggle, disabled }: MuteToggleProps) {
  return (
    <Button
      iconOnly
      pressedTone="danger"
      aria-pressed={muted}
      aria-label={muted ? 'Unmute voice replies' : 'Mute voice replies'}
      title={muted ? 'Voice replies muted. Click to unmute' : 'Mute voice replies'}
      onClick={onToggle}
      disabled={disabled}
    >
      {muted ? <SpeakerOff /> : <SpeakerOn />}
    </Button>
  );
}
