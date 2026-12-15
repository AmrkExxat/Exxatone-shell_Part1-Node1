const ALLOWED = new Set(['P', 'BR', 'STRONG', 'EM', 'U', 'S', 'H1', 'H2', 'H3', 'UL', 'OL', 'LI', 'A', 'BLOCKQUOTE', 'LABEL', 'INPUT', 'SPAN', 'DIV']);

/** Keep the formatting the overview editor can produce. Drop everything else. */
export function sanitizeOverviewHtml(html: string) {
  if (typeof DOMParser === 'undefined') return '';
  const doc = new DOMParser().parseFromString(html, 'text/html');

  const walk = (node: Node) => {
    [...node.childNodes].forEach((child) => {
      if (child.nodeType !== Node.ELEMENT_NODE) return;
      const el = child as HTMLElement;
      if (!ALLOWED.has(el.tagName)) {
        el.replaceWith(doc.createTextNode(el.textContent ?? ''));
        return;
      }
      if (el.tagName === 'INPUT' && el.getAttribute('type') !== 'checkbox') {
        el.remove();
        return;
      }
      const keep = new Set<string>();
      if (el.tagName === 'A') keep.add('href');
      if (el.tagName === 'UL' || el.tagName === 'LI') keep.add('data-type');
      if (el.tagName === 'LI') keep.add('data-checked');
      if (el.tagName === 'INPUT') {
        keep.add('type');
        if (el.hasAttribute('checked')) keep.add('checked');
      }
      [...el.attributes].forEach((attr) => {
        if (!keep.has(attr.name)) el.removeAttribute(attr.name);
      });
      if (el.tagName === 'A') {
        const href = el.getAttribute('href') ?? '';
        const safe = /^https?:\/\//i.test(href) || /^mailto:/i.test(href);
        if (!safe) el.removeAttribute('href');
        else {
          el.setAttribute('rel', 'noreferrer');
          el.setAttribute('target', '_blank');
        }
      }
      if (el.tagName === 'INPUT') el.setAttribute('disabled', '');
      walk(el);
    });
  };

  walk(doc.body);
  return doc.body.innerHTML;
}

export const overviewRichClass =
  'text-[#364153] [&_a]:text-[#3f51b5] [&_a]:underline [&_h1]:mb-2 [&_h1]:text-[20px] [&_h1]:font-semibold [&_h2]:mb-2 [&_h2]:text-[18px] [&_h2]:font-semibold [&_h3]:mb-2 [&_h3]:font-semibold [&_ol]:list-decimal [&_ol]:pl-5 [&_s]:line-through [&_u]:underline [&_ul]:list-disc [&_ul]:pl-5 [&_ul[data-type=taskList]]:list-none [&_ul[data-type=taskList]]:pl-0';
