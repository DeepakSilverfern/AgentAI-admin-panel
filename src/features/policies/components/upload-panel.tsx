'use client';

import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { Banner } from '@/components/ui/banner';
import { Button } from '@/components/ui/button';
import { Card, CardGrid } from '@/components/ui/card';
import { FileUpload } from '@/components/ui/file-upload';
import { FormField } from '@/components/ui/form-field';
import { FormSection } from '@/components/ui/form-section';
import { List, ListItem } from '@/components/ui/list';
import { Textarea } from '@/components/ui/textarea';
import { draftPath } from '@/lib/routes';
import { useUploadPolicy } from '../hooks/use-policies';
import { POLICY_SAMPLES } from '../policy-samples';

const ACCEPT = '.txt,.md,.docx,.pdf,text/plain,text/markdown';

/** Path of the review screen for an uploaded document's draft (lives in lib/routes; re-exported for callers here). */
export { draftPath };

/** Step 1 of an upload (mockup uploadPanel): a file, pasted text or a sample, then the policy agent reads it. */
export function UploadPanel() {
  const router = useRouter();
  const upload = useUploadPolicy();
  const [file, setFile] = useState<File | null>(null);
  const [text, setText] = useState('');
  const [name, setName] = useState('Pasted text');

  function read() {
    upload.mutate(file ? { file } : { text, name }, { onSuccess: (r) => router.replace(draftPath(r.draftId)) });
  }

  const status = file ? `${file.name} is ready to read` : text ? `${name} · ${text.length.toLocaleString('en-GB')} characters` : null;
  return (
    <Card
      variant="panel"
      className="mb-4"
      title="Upload a policy document"
      subtitle="AI reads the document and drafts rules, limits, approvals and required documents. Nothing reaches residents until you review and publish it."
      actions={
        <Button size="sm" onClick={() => router.push('/policies')}>
          Close
        </Button>
      }
    >
      <CardGrid>
        <FileUpload
          label="Choose a file (TXT, Markdown, Word or PDF)"
          accept={ACCEPT}
          disabled={upload.isPending}
          onFiles={([f]) => {
            if (!f) return;
            setFile(f);
            setText('');
          }}
          status={status}
        >
          <FormField label="Or paste the text">
            <Textarea
              rows={9}
              value={text}
              placeholder="Paste the policy text here"
              disabled={upload.isPending}
              onChange={(e) => {
                setText(e.target.value);
                setFile(null);
                // An edited sample keeps its file name; anything else is pasted text.
                if (!POLICY_SAMPLES.some((s) => s.name === name)) setName('Pasted text');
              }}
            />
          </FormField>
          {(file || text) && (
            <Button
              size="sm"
              className="mt-2"
              onClick={() => {
                setFile(null);
                setText('');
                setName('Pasted text');
              }}
            >
              Clear
            </Button>
          )}
        </FileUpload>

        <FormSection title="No document handy? Try a sample" className="mt-0">
          <List label="Sample documents">
            {POLICY_SAMPLES.map((s) => (
              <ListItem
                key={s.name}
                title={s.label}
                meta={s.name}
                trailing={
                  <Button
                    size="sm"
                    aria-label={`Use sample: ${s.label}`}
                    disabled={upload.isPending}
                    onClick={() => {
                      setFile(null);
                      setText(s.text);
                      setName(s.name);
                    }}
                  >
                    Use
                  </Button>
                }
              />
            ))}
          </List>
        </FormSection>
      </CardGrid>

      {upload.error && (
        <div className="mt-4">
          <Banner>{upload.error.message}</Banner>
        </div>
      )}
      <Button variant="primary" className="mt-3.5" disabled={upload.isPending || (!file && !text.trim())} onClick={read}>
        {upload.isPending ? 'Sending…' : 'Read with AI and draft configuration'}
      </Button>
    </Card>
  );
}
