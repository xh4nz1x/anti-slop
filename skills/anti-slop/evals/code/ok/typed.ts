type Fn = (...args: any[]) => unknown;
const ROLES = ['admin', 'member'] as const;
type Role = (typeof ROLES)[number];

export function isRole(value: unknown): value is Role {
  return typeof value === 'string' && (ROLES as readonly string[]).includes(value);
}
export const anyway: Fn = () => 'company: any size';
