import type { PageRoute, UserRole } from '../types';

export function getDashboardRoute(role: UserRole): PageRoute {
  if (role === 'employer') return 'employer-dashboard';
  if (role === 'admin') return 'admin-dashboard';
  return 'candidate-dashboard';
}

export function getRoleLabel(role: UserRole): string {
  if (role === 'employer') return 'Employer';
  if (role === 'admin') return 'Admin';
  return 'Candidate';
}
