import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { useState } from 'react';
import { Accordion, AccordionItem } from './accordion';

function Demo() {
  const [open, setOpen] = useState(false);
  return (
    <Accordion>
      <AccordionItem title="Parking rules" trailing={<span>Published v1.8</span>} open={open} onToggle={() => setOpen((o) => !o)}>
        <p>Visitors park in P1.</p>
      </AccordionItem>
    </Accordion>
  );
}

it('toggles the body and names the region by its title', async () => {
  render(<Demo />);
  const region = screen.getByRole('region', { name: 'Parking rules' });
  const toggle = screen.getByRole('button', { name: /^Parking rules/ });
  expect(toggle).toHaveAttribute('aria-expanded', 'false');
  expect(region).not.toHaveTextContent('Visitors park in P1.');
  await userEvent.click(toggle);
  expect(toggle).toHaveAttribute('aria-expanded', 'true');
  expect(region).toHaveTextContent('Visitors park in P1.');
});
