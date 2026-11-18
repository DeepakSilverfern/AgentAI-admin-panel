import { Banner } from '@/components/ui/banner';
import type { DashboardWorkOrder } from '../types';

/** "Emergency WO-1043: Water leak, A-1204. Hassan Ali on the way, due in 40 min." (mockup aDash). */
export function emergencyText(w: DashboardWorkOrder): string {
  const where = w.unitCode ?? w.location;
  const who = w.technicianName ? `${w.technicianName} ${w.status === 'En route' ? 'on the way' : w.status.toLowerCase()}` : `No technician yet, ${w.status.toLowerCase()}`;
  const due = w.slaText ? `, ${w.slaText.toLowerCase()}` : '';
  return `Emergency ${w.reference}: ${w.title}${where ? `, ${where}` : ''}. ${who}${due}.`;
}

/** One danger banner per active P1 work order, as the backend lists them. */
export function EmergencyBanners({ urgent }: { urgent: DashboardWorkOrder[] }) {
  return (
    <>
      {urgent.map((w) => (
        <Banner key={w.id}>{emergencyText(w)}</Banner>
      ))}
    </>
  );
}
