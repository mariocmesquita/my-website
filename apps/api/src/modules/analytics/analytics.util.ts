import { createHash } from 'crypto';

const BOT_PATTERN =
  /bot|crawl|spider|slurp|preview|facebookexternalhit|slack|whatsapp|telegram|discord|curl|wget|python|node-fetch|axios|go-http|headless|lighthouse|pingdom|uptime/i;

const PREFETCH_PATTERN = /prefetch|preview|prerender/i;

const OWN_HOSTS = ['mariocmesquita.com', 'localhost'];

/** Hash diário e anônimo do visitante; IP e user agent nunca são gravados. */
export const visitorHash = (
  ip: string | undefined,
  userAgent: string | undefined,
  date: Date,
  secret: string,
): string => {
  const day = date.toISOString().slice(0, 10);
  return createHash('sha256')
    .update(`${ip ?? ''}|${userAgent ?? ''}|${day}|${secret}`)
    .digest('hex');
};

export const isBotUserAgent = (userAgent: string | undefined): boolean =>
  !userAgent || !userAgent.trim() || BOT_PATTERN.test(userAgent);

type HeaderBag = Record<string, string | string[] | undefined>;

export const isPrefetch = (headers: HeaderBag): boolean => {
  const has = (name: string) => headers[name] !== undefined;
  const text = (name: string) => {
    const value = headers[name];
    return Array.isArray(value) ? value.join(',') : (value ?? '');
  };
  return (
    ['sec-purpose', 'purpose', 'x-purpose', 'x-moz'].some((name) =>
      PREFETCH_PATTERN.test(text(name)),
    ) ||
    has('next-router-prefetch') ||
    has('rsc')
  );
};

export const referrerHost = (
  referrer: string | undefined,
  ownHosts: string[] = OWN_HOSTS,
): string | null => {
  if (!referrer) return null;
  try {
    const host = new URL(referrer).hostname.toLowerCase().replace(/^www\./, '');
    if (!host) return null;
    const isOwn = ownHosts.some((own) => host === own || host.endsWith(`.${own}`));
    return isOwn ? null : host.slice(0, 100);
  } catch {
    return null;
  }
};

export const normalizeSource = (source: unknown): string =>
  typeof source === 'string' && /^[a-z0-9-]{1,20}$/.test(source) ? source : 'unknown';
