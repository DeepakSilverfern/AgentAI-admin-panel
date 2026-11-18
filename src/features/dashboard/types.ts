import type { paths } from '@/lib/api/schema';

export type DashboardData = paths['/v1/dashboard']['get']['responses'][200]['content']['application/json'];
export type DashboardCounts = DashboardData['counts'];
export type DashboardWorkOrder = DashboardData['urgent'][number];
