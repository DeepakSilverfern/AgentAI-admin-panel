'use client';

import { useMutation } from '@tanstack/react-query';
import { api } from '@/lib/api/client';
import { unwrap } from '@/lib/api/api-error';
import type { paths } from '@/lib/api/schema';

type CommandOp = paths['/v1/voice/command']['post'];
export type VoiceCommandBody = NonNullable<CommandOp['requestBody']>['content']['application/json'];
export type ScreenContext = NonNullable<VoiceCommandBody['screenContext']>;
export type VoiceResult = CommandOp['responses'][200]['content']['application/json'];
export type VoiceAction = VoiceResult['actions'][number];
export type Transcript = paths['/v1/voice/transcribe']['post']['responses'][200]['content']['application/json'];

/** File name with an extension the backend's transcriber recognises. */
function audioName(blob: Blob): string {
  if (blob.type.includes('mp4')) return 'voice.m4a';
  if (blob.type.includes('ogg')) return 'voice.ogg';
  return 'voice.webm';
}

/** POST /v1/voice/transcribe: English or Arabic, up to 60 s. Empty text when no speech was heard. */
export function useTranscribe() {
  return useMutation({
    mutationFn: async (audio: Blob): Promise<Transcript> =>
      unwrap(
        await api.POST('/v1/voice/transcribe', {
          body: { audio: '' },
          bodySerializer: () => {
            const form = new FormData();
            form.append('audio', audio, audioName(audio));
            return form;
          },
        }),
        'Couldn’t hear that. Try again or type your command.',
      ),
  });
}

/**
 * POST /v1/voice/command for the admin portal. The backend decides what runs, enforces the user's role, asks for
 * a spoken "yes" before approvals and policy changes, and audits every command.
 */
export function useVoiceCommand() {
  return useMutation({
    mutationFn: async ({ text, screenContext }: { text: string; screenContext: ScreenContext }): Promise<VoiceResult> =>
      unwrap(await api.POST('/v1/voice/command', { body: { text, portal: 'admin', screenContext } }), 'Something went wrong running that command.'),
  });
}
