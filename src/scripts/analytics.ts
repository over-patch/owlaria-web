import { SITE_ORIGIN } from '../i18n/config';

const consentKey = 'owlaria-web-analytics-v1';
const cookiePrefix = 'owlaria';
type Fields = Record<string, string>;
type Send = (name: string, fields?: Fields) => void;

// Keep the tag's document free of incoming URLs, form contents and history changes.
// Only events occurring after measurement starts may wait for the local frame to load.
function startTag(id: string, page: Fields) {
  const frame = document.createElement('iframe');
  frame.hidden = true;
  frame.referrerPolicy = 'no-referrer';
  frame.src = '/analytics-frame.html';
  const pending: [string, Fields?][] = [];
  let send: Send = (name, fields) => pending.push([name, fields]);
  frame.onload = () => {
    const target = frame.contentWindow;
    if (!target || target.location.pathname !== '/analytics-frame.html') return;
    const gtag = (
      target as Window & { queueAnalytics?: (...args: unknown[]) => void }
    ).queueAnalytics;
    if (!gtag) return;
    gtag('consent', 'default', {
      analytics_storage: 'granted',
      ad_storage: 'denied',
      ad_user_data: 'denied',
      ad_personalization: 'denied',
    });
    // The tag reads these defaults when processing 'js', including the
    // automatic page view toggle. This frame has exactly one destination.
    gtag('set', {
      ...page,
      send_page_view: false,
      cookie_prefix: cookiePrefix,
      cookie_domain: location.hostname,
      cookie_expires: 31536000,
      allow_google_signals: false,
      allow_ad_personalization_signals: false,
    });
    gtag('js', new Date());
    send = (name, fields) => gtag('event', name, { ...page, ...fields });
    send('page_view');
    for (const [name, fields] of pending) send(name, fields);
    pending.length = 0;
    const script = target.document.createElement('script');
    script.referrerPolicy = 'no-referrer';
    script.src = 'https://www.googletagmanager.com/gtag/js?id=' + id;
    target.document.head.append(script);
  };
  document.body.append(frame);
  return {
    record(name: string, fields: Fields) {
      send(name, fields);
    },
    stop() {
      frame.onload = null;
      if (frame.contentWindow)
        Object.assign(frame.contentWindow, { ['ga-disable-' + id]: true });
      frame.remove();
    },
  };
}

function clearCookies() {
  for (const pair of document.cookie.split(';')) {
    const name = pair.trim().split('=')[0];
    if (!/^owlaria_+ga(?:_|$)/.test(name)) continue;
    const clear = name + '=; Max-Age=0; Path=/; Secure';
    document.cookie = clear;
    document.cookie = clear + '; Domain=' + location.hostname;
  }
}

// Only an exact JP response enables the regional default. Never persist it.
async function isJapan(controller: AbortController): Promise<boolean> {
  const timer = window.setTimeout(() => controller.abort(), 2000);
  try {
    const response = await fetch('https://api.country.is/', {
      signal: controller.signal,
      credentials: 'omit',
      referrerPolicy: 'no-referrer',
      cache: 'no-store',
      redirect: 'error',
    });
    if (!response.ok) return false;
    const result: unknown = await response.json();
    return (
      !controller.signal.aborted &&
      typeof result === 'object' &&
      result !== null &&
      'country' in result &&
      result.country === 'JP'
    );
  } catch {
    return false;
  } finally {
    clearTimeout(timer);
  }
}

export function initAnalytics() {
  const settings = document.querySelector<HTMLButtonElement>(
    '#analytics-settings',
  );
  const panel = document.getElementById('analytics-choice');
  const controls = document.getElementById('analytics-controls');
  const id = settings?.dataset.measurement;
  const canonical = document.querySelector<HTMLLinkElement>(
    'link[rel=canonical]',
  );
  if (
    !import.meta.env.PROD ||
    location.origin !== SITE_ORIGIN ||
    document.documentElement.dataset.localeRedirect ||
    !settings ||
    !controls ||
    !panel ||
    !id ||
    !/^G-[A-Z0-9]{10}$/.test(id) ||
    !canonical ||
    new URL(canonical.href).origin !== SITE_ORIGIN
  )
    return;

  const page = {
    page_location: SITE_ORIGIN + new URL(canonical.href).pathname,
    page_referrer: '',
    page_title: document.title,
    site_language: document.documentElement.lang,
  };
  let tag: ReturnType<typeof startTag> | undefined;
  const buttons = panel.querySelectorAll('button');
  let lookup: AbortController | undefined;
  const cancelLookup = () => {
    lookup?.abort();
    lookup = undefined;
  };
  const stop = () => {
    tag?.stop();
    tag = undefined;
  };
  const apply = (choice: 'yes' | 'no' | 'japan' | 'ask') => {
    cancelLookup();
    panel.toggleAttribute('data-japan', choice === 'japan');
    for (const button of buttons) {
      if (button.dataset.choice !== 'keep') {
        button.setAttribute(
          'aria-pressed',
          String(button.dataset.choice === choice),
        );
      }
    }
    panel.hidden = choice !== 'ask';
    if (choice === 'yes' || choice === 'japan') {
      tag ??= startTag(id, page);
    } else {
      stop();
      clearCookies();
    }
  };

  const sync = async () => {
    cancelLookup();
    let saved;
    try {
      saved = localStorage.getItem(consentKey);
    } catch {
      // We cannot rule out an earlier refusal if storage is inaccessible.
      apply('ask');
      return;
    }
    if (saved !== null) {
      apply(saved === 'yes' || saved === 'no' ? saved : 'ask');
      return;
    }
    stop();
    panel.hidden = true;
    const request = new AbortController();
    lookup = request;
    const japan = await isJapan(request);
    // Ignore stale results after an explicit decision, tab sync or navigation.
    if (lookup === request) apply(japan ? 'japan' : 'ask');
  };
  controls.hidden = false;
  settings.onclick = () => {
    if (lookup) apply('ask');
    panel.hidden = false;
    panel.querySelector('button')?.focus();
  };
  for (const button of buttons) {
    button.onclick = () => {
      if (button.dataset.choice === 'keep') {
        panel.hidden = true;
      } else {
        const choice = button.dataset.choice === 'yes' ? 'yes' : 'no';
        try {
          localStorage.setItem(consentKey, choice);
        } catch {
          /* This page only. */
        }
        apply(choice);
      }
      if (settings.getBoundingClientRect().top < innerHeight)
        settings.focus({ preventScroll: true });
    };
  }
  window.addEventListener('storage', (event) => {
    if (!event.key || event.key === consentKey) sync();
  });
  window.addEventListener('pagehide', (event) => {
    cancelLookup();
    if (event.persisted) stop();
  });
  window.addEventListener('pageshow', (event) => {
    if (event.persisted) sync();
  });

  function record(event: MouseEvent) {
    if (!tag || event.defaultPrevented || !(event.target instanceof Element))
      return;
    const link = event.target.closest('a');
    if (!(link instanceof HTMLAnchorElement)) return;
    const { get, store } = link.dataset;
    if (get && link.getAttribute('href') === '#get') {
      tag.record('web_get_click', { placement: get });
    }
    if (
      store &&
      link.origin === 'https://apps.apple.com' &&
      link.pathname.endsWith('/id6789928563')
    ) {
      tag.record('web_store_click', {
        placement: store,
        store_platform:
          new URL(link.href).searchParams.get('platform') === 'mac'
            ? 'macos'
            : 'ios',
      });
    }
  }
  document.addEventListener('click', record);
  document.addEventListener('auxclick', (event) => {
    if (event.button === 1) record(event);
  });
  sync();
}
