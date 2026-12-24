/**
 * WhatsApp buttons: one in the Contact section and a small floating one.
 * Both stay hidden unless WHATSAPP_NUMBER in config.ts is a valid number.
 * The floating button appears once the visitor scrolls past the hero and steps aside
 * while the Contact section (which has its own button) is on screen.
 */
import { WHATSAPP_MESSAGE, WHATSAPP_NUMBER } from './config';

export function waLink(number: string, message: string): string | null {
  return /^[1-9]\d{7,14}$/.test(number) ? `https://wa.me/${number}?text=${encodeURIComponent(message)}` : null;
}

export function initWhatsApp(number = WHATSAPP_NUMBER, message = WHATSAPP_MESSAGE): void {
  const href = waLink(number, message);
  const contact = document.getElementById('waContact') as HTMLAnchorElement | null;
  const fab = document.getElementById('waFab') as HTMLAnchorElement | null;
  if (!href) return;
  for (const a of [contact, fab]) if (a) { a.href = href; a.hidden = false; }
  if (!fab) return;

  const hero = document.getElementById('top'), contactSec = document.getElementById('contact');
  let pastHero = false, inContact = false;
  const update = () => fab.classList.toggle('is-shown', pastHero && !inContact);
  const io = new IntersectionObserver(entries => {
    for (const e of entries) {
      if (e.target === hero) pastHero = !e.isIntersecting && e.boundingClientRect.top < 0;
      if (e.target === contactSec) inContact = e.isIntersecting;
    }
    update();
  }, { threshold: 0 });
  if (hero) io.observe(hero); else pastHero = true;
  if (contactSec) io.observe(contactSec);
  update();
}
