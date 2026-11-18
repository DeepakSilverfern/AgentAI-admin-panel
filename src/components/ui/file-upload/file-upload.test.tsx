import { fireEvent, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { FileUpload } from './file-upload';

const label = 'Choose a file (TXT, Markdown, Word or PDF)';

describe('FileUpload', () => {
  it('reports chosen files', async () => {
    const onFiles = vi.fn();
    render(<FileUpload label={label} accept=".txt,.pdf" onFiles={onFiles} />);
    const file = new File(['rules'], 'Pool_Rules.txt', { type: 'text/plain' });
    await userEvent.upload(screen.getByLabelText(label), file);
    expect(onFiles).toHaveBeenCalledWith([file]);
  });

  it('accepts dropped files that match accept and ignores others', () => {
    const onFiles = vi.fn();
    const { container } = render(<FileUpload label={label} accept=".pdf" onFiles={onFiles} />);
    const pdf = new File(['x'], 'policy.pdf', { type: 'application/pdf' });
    const png = new File(['x'], 'photo.png', { type: 'image/png' });
    fireEvent.drop(container.firstElementChild!, { dataTransfer: { files: [png, pdf] } });
    expect(onFiles).toHaveBeenCalledWith([pdf]);
  });

  it('shows status text', () => {
    render(<FileUpload label={label} onFiles={() => {}} status="Opening Pool_Rules.txt…" />);
    expect(screen.getByText('Opening Pool_Rules.txt…')).toBeInTheDocument();
  });
});
