import { useEffect, useRef, useState, type FormEvent, type KeyboardEvent } from 'react';
import './leo.css';

const ARCS = [
  'M22.0 41.0 L34.4415 53.4415 C37.527 56.527 42.516 56.5708 45.6551 53.5399 L54.5 45.0',
  'M40.3562 48.2228 L52.2677 35.273 C55.2218 32.0614 55.0573 27.075 51.898 24.065 L42.9965 15.5842',
  'M29.0 22.0 L16.5585 34.4415 C13.473 37.527 13.4292 42.516 16.4601 45.6551 L25.0 54.5',
  'M46.8897 28.9956 L34.1764 16.832 C31.0235 13.8154 26.0348 13.8819 22.9633 16.9814 L14.3093 25.7146',
];

const TAIL = [
  { text: 'Start fresh anytime with ' },
  { text: 'New chat', italic: true },
  { text: ' your past chats stay saved in the menu.' },
];

function reducedMotion() {
  return typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

/** Prism Leo mark: four strokes draw in over 2 seconds, then the center dot appears.
 *  The viewBox is cropped to the artwork so the mark fills the icon slot. */
export function LeoMark({ className = 'size-5' }: { className?: string }) {
  const still = reducedMotion();
  return (
    <svg className={`${className} shrink-0`} viewBox="9.5 10.1 50 50" aria-hidden="true">
      <g>
        {still ? null : (
          <animateTransform
            attributeName="transform"
            type="rotate"
            values="-270 34.5 35.1; 0 34.5 35.1; 0 34.5 35.1"
            keyTimes="0;0.7;1"
            calcMode="spline"
            keySplines="0.2 0.6 0.2 1; 0 0 1 1"
            dur="2s"
            repeatCount="1"
            fill="freeze"
          />
        )}
        {ARCS.map((d) => (
          <path key={d} d={d} fill="none" stroke="currentColor" strokeWidth="4" strokeLinecap="round" strokeDasharray="44.31" strokeDashoffset={still ? '0' : '44.31'}>
            {still ? null : (
              <animate
                attributeName="stroke-dashoffset"
                values="44.31;0;0"
                keyTimes="0;0.7;1"
                calcMode="spline"
                keySplines="0.2 0.6 0.2 1; 0 0 1 1"
                dur="2s"
                repeatCount="1"
                fill="freeze"
              />
            )}
          </path>
        ))}
      </g>
      {still ? (
        <circle cx="34.5" cy="35.1" r="4" fill="currentColor" />
      ) : (
        <circle cx="34.5" cy="35.1" r="0" fill="currentColor">
          <animate attributeName="r" values="0;0;4;4" keyTimes="0;0.55;0.7;1" calcMode="spline" keySplines="0 0 1 1;0.2 0.6 0.2 1;0 0 1 1" dur="2s" repeatCount="1" fill="freeze" />
        </circle>
      )}
    </svg>
  );
}

export function LeoBlobs({ thinking = false }: { thinking?: boolean }) {
  return (
    <div className="leo-ai-blob-layer" aria-hidden="true">
      <div className={`leo-ai-blob-root${thinking ? ' leo-ai-blob-thinking' : ''}`}>
        <div className="leo-ai-blob-frame leo-ai-blob-spread">
          <div className="leo-ai-blob leo-ai-blob-1 leo-ai-blob-1--animate" />
          <div className="leo-ai-blob leo-ai-blob-2 leo-ai-blob-2--animate" />
          <div className="leo-ai-blob leo-ai-blob-3 leo-ai-blob-3--animate" />
        </div>
      </div>
    </div>
  );
}

function typedHtml(count: number, typing: boolean) {
  let left = count;
  const parts: { key: string; text: string; italic: boolean }[] = [];
  TAIL.forEach((part, index) => {
    if (left <= 0) return;
    const text = part.text.slice(0, left);
    left -= part.text.length;
    if (text) parts.push({ key: `${index}-${text.length}`, text, italic: Boolean(part.italic) });
  });
  return { parts, typing: typing && count < TAIL.reduce((sum, part) => sum + part.text.length, 0) };
}

/** Welcome surface from the Prism Leo tab: glow, drawing mark, and the 26ms greeting. */
export function LeoWelcome({
  name = 'Sarah',
  theme = 'light',
  size = 'page',
  items = ['Email template setup', 'Campus address review'],
}: {
  name?: string;
  theme?: 'light' | 'dark';
  size?: 'window' | 'panel' | 'page';
  items?: string[];
}) {
  const full = TAIL.map((part) => part.text).join('');
  const [count, setCount] = useState(() => (reducedMotion() ? full.length : 0));
  const [typing, setTyping] = useState(() => !reducedMotion());

  useEffect(() => {
    if (reducedMotion()) return;
    let i = 0;
    const timer = window.setInterval(() => {
      i += 1;
      setCount(i);
      if (i >= full.length) {
        setTyping(false);
        window.clearInterval(timer);
      }
    }, 26);
    return () => window.clearInterval(timer);
  }, [full.length]);

  const typed = typedHtml(count, typing);
  const page = size === 'page';

  return (
    <article className={`leo-screen leo-screen--${size} ${page ? 'leo-ai-shell--page' : ''} ${theme === 'dark' ? 'theme-leo-dark' : 'theme-leo-light'}`}>
      {size === 'page' ? null : (
        <header className="leo-header">
          <span className="leo-header-title">New chat</span>
        </header>
      )}
      <div className="leo-pane">
        <LeoBlobs />
        <div className="leo-screen-body" style={{ padding: size === 'page' ? '104px 88px 0' : '92px 28px 0' }}>
          <div className="leo-column">
            <LeoMark className="leo-mark" />
            <h2 className="leo-hero">
              <span>Hello, {name}! </span>
              <span>
                {typed.parts.map((part) => (part.italic ? <em key={part.key}>{part.text}</em> : <span key={part.key}>{part.text}</span>))}
                {typed.typing ? <span className="leo-caret" aria-hidden="true" /> : null}
              </span>
            </h2>
            <div className="leo-newchat">
              <ul>
                {items.map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ul>
              <div className="leo-next-row">
                <span className="leo-next">
                  Next
                  <svg viewBox="0 0 12 12" aria-hidden="true">
                    <path d="M4 2.2 8 6 4 9.8" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" />
                  </svg>
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </article>
  );
}

function SendIcon() {
  return (
    <svg viewBox="0 0 16 16" aria-hidden="true">
      <path d="M8 12.5V3.5M4.5 7 8 3.5 11.5 7" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

function StopIcon() {
  return (
    <svg viewBox="0 0 16 16" aria-hidden="true">
      <rect x="4.5" y="4.5" width="7" height="7" rx="1" fill="currentColor" />
    </svg>
  );
}

/** Ask Leo field. Enter sends. Shift+Enter is a newline. Escape or Stop ends the analyzing wash. */
export function LeoComposer({
  theme = 'light',
  onSend,
}: {
  theme?: 'light' | 'dark';
  onSend?: (text: string) => void | Promise<void>;
}) {
  const [value, setValue] = useState('');
  const [analyzing, setAnalyzing] = useState(false);
  const fieldRef = useRef<HTMLTextAreaElement>(null);
  const run = useRef(0);

  function stop() {
    run.current += 1;
    setAnalyzing(false);
    fieldRef.current?.focus();
  }

  async function send() {
    const text = value.trim();
    if (analyzing || !text) return;
    const id = run.current + 1;
    run.current = id;
    setAnalyzing(true);
    try {
      await onSend?.(text);
    } finally {
      if (run.current === id) {
        setValue('');
        setAnalyzing(false);
        fieldRef.current?.focus();
      }
    }
  }

  function onSubmit(event: FormEvent) {
    event.preventDefault();
    if (analyzing) stop();
    else void send();
  }

  function onKeyDown(event: KeyboardEvent<HTMLTextAreaElement>) {
    if (event.key === 'Enter' && !event.shiftKey) {
      event.preventDefault();
      void send();
    }
    if (event.key === 'Escape' && analyzing) {
      event.preventDefault();
      stop();
    }
  }

  return (
    <form className={`leo-composer ${theme === 'dark' ? 'theme-leo-dark' : 'theme-leo-light'}`} onSubmit={onSubmit}>
      <div className={`leo-composer-shell ${analyzing ? 'ai-composer-analyzing' : 'ai-composer-idle'}`}>
        <textarea
          ref={fieldRef}
          rows={1}
          value={value}
          placeholder="Ask Leo"
          aria-label="Ask Leo"
          disabled={analyzing}
          onChange={(event) => setValue(event.target.value)}
          onKeyDown={onKeyDown}
        />
        <button type="submit" className="leo-composer-send" aria-label={analyzing ? 'Stop generating' : 'Send message'} disabled={!analyzing && !value.trim()}>
          {analyzing ? <StopIcon /> : <SendIcon />}
        </button>
      </div>
    </form>
  );
}
