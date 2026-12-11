export const HEALTH_EVENT_TYPES = [
  'vaccination',
  'treatment',
  'observation',
  'visit',
  'disinfection',
] as const;

export const ADMINISTRATION_ROUTES = [
  'oral',
  'injection_im',
  'injection_sc',
  'injection_iv',
  'cutaneous',
  'ocular',
  'nasal',
  'autre',
] as const;

export type HealthEventType = (typeof HEALTH_EVENT_TYPES)[number];
export type AdministrationRoute = (typeof ADMINISTRATION_ROUTES)[number];