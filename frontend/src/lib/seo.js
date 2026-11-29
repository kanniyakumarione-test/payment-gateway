import { parseEventDescription } from './eventMeta';

const SITE_URL = 'https://invitation.kanniyakumarione.com';
const DEFAULT_TITLE = 'KKDesign Studio | Digital Invitations & RSVP Atelier';
const DEFAULT_DESCRIPTION =
  'Create bespoke digital invitations for weddings, birthdays, and celebrations with interactive maps, live countdowns, printable QR codes, and real-time guest RSVPs.';

const upsertMetaByName = (name, content) => {
  let element = document.querySelector(`meta[name="${name}"]`);
  if (!element) {
    element = document.createElement('meta');
    element.setAttribute('name', name);
    document.head.appendChild(element);
  }
  element.setAttribute('content', content);
};

const upsertMetaByProperty = (property, content) => {
  let element = document.querySelector(`meta[property="${property}"]`);
  if (!element) {
    element = document.createElement('meta');
    element.setAttribute('property', property);
    document.head.appendChild(element);
  }
  element.setAttribute('content', content);
};

const upsertCanonical = (href) => {
  let canonical = document.querySelector('link[rel="canonical"]');
  if (!canonical) {
    canonical = document.createElement('link');
    canonical.setAttribute('rel', 'canonical');
    document.head.appendChild(canonical);
  }
  canonical.setAttribute('href', href);
};

export const applyPageSeo = ({
  title = DEFAULT_TITLE,
  description = DEFAULT_DESCRIPTION,
  path = '/',
  noindex = false
} = {}) => {
  const origin = window.location.origin || SITE_URL;
  const url = `${origin}${path}`;
  const image = `${origin}/favicon.svg`;

  document.title = title;
  upsertCanonical(url);
  upsertMetaByName('description', description);
  upsertMetaByName('robots', noindex ? 'noindex, nofollow' : 'index, follow');
  upsertMetaByProperty('og:type', 'website');
  upsertMetaByProperty('og:site_name', 'KKDesign Studio');
  upsertMetaByProperty('og:title', title);
  upsertMetaByProperty('og:description', description);
  upsertMetaByProperty('og:url', url);
  upsertMetaByProperty('og:image', image);
  upsertMetaByName('twitter:card', 'summary_large_image');
  upsertMetaByName('twitter:title', title);
  upsertMetaByName('twitter:description', description);
  upsertMetaByName('twitter:image', image);
};

export const applyInviteSeo = (event, inviteId) => {
  const { description: cleanDescription } = parseEventDescription(event.description || '');
  const title = `${event.title} | KKDesign Invitation`;
  const description =
    cleanDescription || `You're invited to ${event.title}. View details and RSVP on KKDesign Studio.`;
  const origin = window.location.origin || SITE_URL;
  const url = `${origin}/invite/${inviteId}`;
  const image = event.image_url || `${origin}/favicon.svg`;

  document.title = title;
  upsertCanonical(url);
  upsertMetaByName('description', description);
  upsertMetaByName('robots', event.password ? 'noindex, nofollow' : 'index, follow');
  upsertMetaByProperty('og:type', 'website');
  upsertMetaByProperty('og:site_name', 'KKDesign Studio');
  upsertMetaByProperty('og:title', title);
  upsertMetaByProperty('og:description', description);
  upsertMetaByProperty('og:url', url);
  upsertMetaByProperty('og:image', image);
  upsertMetaByName('twitter:card', 'summary_large_image');
  upsertMetaByName('twitter:title', title);
  upsertMetaByName('twitter:description', description);
  upsertMetaByName('twitter:image', image);
};
