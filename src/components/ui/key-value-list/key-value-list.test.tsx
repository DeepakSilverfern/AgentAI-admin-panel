import { render, screen } from '@testing-library/react';
import { KeyValueList } from './key-value-list';

describe('KeyValueList', () => {
  it('renders each pair as a term and its value, in order', () => {
    render(<KeyValueList label="Details" items={[['Pet', 'Golden retriever, about 30 kg'], ['Rule', 'Dogs up to 25 kg']]} />);
    const list = screen.getByLabelText('Details');
    expect(list.tagName).toBe('DL');
    expect([...list.querySelectorAll('dt')].map((d) => d.textContent)).toEqual(['Pet', 'Rule']);
    expect([...list.querySelectorAll('dd')].map((d) => d.textContent)).toEqual(['Golden retriever, about 30 kg', 'Dogs up to 25 kg']);
  });
  it('renders nothing without items', () => {
    const { container } = render(<KeyValueList items={[]} />);
    expect(container).toBeEmptyDOMElement();
  });
});
