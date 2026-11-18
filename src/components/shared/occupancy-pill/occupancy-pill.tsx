import { Pill, type PillTone } from '@/components/ui/pill';

/** Unit occupancy (Occupied, Moving in, Vacant) or a person's occupancy status (Current, Upcoming, Ended), as the backend reports it. */
export type OccupancyLabel = 'Occupied' | 'Moving in' | 'Vacant' | 'Current' | 'Upcoming' | 'Ended';

const tones: Record<OccupancyLabel, PillTone> = {
  Occupied: 'success',
  Current: 'success',
  'Moving in': 'info',
  Upcoming: 'info',
  Vacant: 'neutral',
  Ended: 'neutral',
};

export function OccupancyPill({ status }: { status: OccupancyLabel }) {
  return <Pill tone={tones[status]}>{status}</Pill>;
}
