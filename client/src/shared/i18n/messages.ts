import 'server-only';
import type { AbstractIntlMessages } from 'next-intl';
import type { Locale } from './types';
type Tree = { [key: string]: string | Tree };
export type MessageScope =
  | 'shell'
  | 'jobs'
  | 'account'
  | 'server'
  | 'pricing'
  | 'contact'
  | 'auth'
  | 'company'
  | 'companies'
  | 'profile'
  | 'applications'
  | 'savedJobs'
  | 'messages'
  | 'admin'
  | 'payment';
const shell = [
  'nav',
  'userMenu',
  'language',
  'common',
  'errors',
  'dashboard.accountSettings',
  'dashboard.myProfile',
];
const selectors: Record<MessageScope, string[]> = {
  shell,
  jobs: [...shell, 'jobs', 'enums', 'locations'],
  pricing: [...shell, 'billing'],
  contact: [...shell, 'pages.contact.form'],
  account: [
    ...shell,
    'dashboard.accountSettingsDescription',
    'dashboard.passwordForm',
    'dashboard.changePassword',
    'dashboard.currentPassword',
    'dashboard.newPassword',
    'dashboard.confirmPassword',
  ],
  auth: [
    ...shell,
    'auth',
    'companies.profileForm',
    'companies.options',
    'locations',
  ],
  companies: [
    ...shell,
    'companies.public',
    'companies.options',
    'locations',
    'jobs.public',
    'enums',
  ],
  company: [
    ...shell,
    'companies',
    'dashboard',
    'jobs',
    'billing',
    'marketAnalytics',
    'enums',
    'locations',
  ],
  profile: [...shell, 'dashboard', 'enums', 'locations', 'jobs.public'],
  applications: [
    ...shell,
    'dashboard.applicationsList',
    'dashboard.applicationStatus',
    'dashboard.myApplications',
    'dashboard.applicationsDescription',
  ],
  savedJobs: [
    ...shell,
    'dashboard.savedJobs',
    'dashboard.savedJobsDescription',
    'dashboard.savedJobsList',
    'jobs.public',
    'enums',
  ],
  messages: [...shell, 'dashboard.messages'],
  admin: [
    ...shell,
    'admin',
    'dashboard',
    'machinery',
    'companies.roles',
    'companies.status',
    'companies.public',
    'jobs',
    'billing',
    'marketAnalytics',
    'enums',
    'locations',
    'companies.options',
  ],
  payment: [...shell, 'billing'],
  server: [
    'common',
    'pages.home',
    'pages.about',
    'pages.faq',
    'pages.privacy',
    'pages.terms',
    'pages.contact',
    'pages.pricing',
    'pages.jobs',
    'pages.companies',
    'footer',
    'enums',
    'companies.public',
    'auth',
    'dashboard.metadata',
    'billing.payment',
  ],
};
const files: Record<string, string> = {
  admin: 'admin',
  auth: 'common',
  language: 'common',
  marketAnalytics: 'common',
  billing: 'common',
  common: 'common',
  enums: 'common',
  locations: 'common',
  errors: 'common',
  companies: 'companies',
  dashboard: 'dashboard',
  jobs: 'jobs',
  machinery: 'machinery',
  nav: 'nav',
  userMenu: 'nav',
  footer: 'nav',
};
function normalize(value: unknown): string | Tree {
  if (typeof value === 'string') return value;
  if (!value || typeof value !== 'object' || Array.isArray(value))
    throw new Error('Messages must use strings or semantic-key objects');
  return Object.fromEntries(
    Object.entries(value).map(([key, child]) => [key, normalize(child)]),
  );
}
function merge(fallback: Tree, active: Tree): Tree {
  const result = { ...fallback };
  for (const [key, value] of Object.entries(active)) {
    const prior = result[key];
    result[key] =
      typeof value === 'string' || typeof prior === 'string' || !prior
        ? value
        : merge(prior, value);
  }
  return result;
}
function at(tree: Tree, key: string): string | Tree | undefined {
  let value: string | Tree | undefined = tree;
  for (const part of key.split('.'))
    value = value && typeof value !== 'string' ? value[part] : undefined;
  return value;
}
function put(tree: Tree, key: string, value: string | Tree) {
  const parts = key.split('.');
  let current = tree;
  for (const part of parts.slice(0, -1)) {
    if (!current[part] || typeof current[part] === 'string') current[part] = {};
    current = current[part] as Tree;
  }
  current[parts[parts.length - 1]] = value;
}
export async function loadMessages(
  locale: Locale,
  scope: MessageScope,
): Promise<AbstractIntlMessages> {
  const paths = [
    ...new Set(
      selectors[scope].map((key) =>
        key.startsWith('pages.')
          ? 'pages/' + key.split('.')[1]
          : files[key.split('.')[0]],
      ),
    ),
  ];
  let dictionary: Tree = {};
  for (const file of paths) {
    if (!file) throw new Error('Unmapped translation namespace');
    const english = normalize(
      (await import('./locales/en/' + file + '.json')).default,
    ) as Tree;
    const active =
      locale === 'en'
        ? english
        : (normalize(
            (await import('./locales/ar/' + file + '.json')).default,
          ) as Tree);
    dictionary = merge(dictionary, merge(english, active));
  }
  const selected: Tree = {};
  for (const key of selectors[scope]) {
    const value = at(dictionary, key);
    if (value !== undefined) put(selected, key, value);
  }
  return selected;
}
