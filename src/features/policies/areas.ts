import type { PolicyArea } from './hooks/use-policies';

/** Area choices in the policy form, in the mockup's order and wording (AREAS). */
export const POLICY_AREAS: Array<{ value: PolicyArea; label: string }> = [
  { value: 'pet', label: 'Pets' },
  { value: 'movein', label: 'Move-in and move-out' },
  { value: 'visitor', label: 'Visitors and access' },
  { value: 'parking', label: 'Parking' },
  { value: 'renovation', label: 'Renovation' },
  { value: 'noise', label: 'Noise and conduct' },
  { value: 'emergency', label: 'Emergencies' },
  { value: 'facility', label: 'Facilities and amenities' },
  { value: 'other', label: 'Other' },
];
