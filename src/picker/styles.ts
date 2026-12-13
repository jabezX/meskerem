// The calendar's look. Every colour, size and font is a --mk-* custom property, so pages can restyle it.
export const css = /* css */ `
:host {
  --mk-font: "Noto Sans Ethiopic", Nyala, Ebrima, Kefa, "Abyssinica SIL", system-ui, sans-serif;
  --mk-radius: 16px;
  --mk-cell-radius: 10px;
  --mk-cell-size: 40px;
  --mk-gap: 3px;
  display: inline-block;
  font-family: var(--mk-font);
  color-scheme: light;
  /* Light */
  --mk-bg: #fbfaf7;
  --mk-surface: #f0eee8;
  --mk-surface-hover: #e7e4dc;
  --mk-text: #17181c;
  --mk-muted: #66676f;
  --mk-faint: #66676f;
  --mk-accent: #f0a43a;
  --mk-on-accent: #15161b;
  --mk-accent-text: #9a5500;
  --mk-border: #e6e3db;
  --mk-shadow: 0 1px 2px rgb(0 0 0 / 0.04), 0 12px 32px rgb(0 0 0 / 0.08);
  --mk-sunday: var(--mk-text);
}

:host([hidden]) { display: none; }

@media (prefers-color-scheme: dark) {
  :host(:not([theme])), :host([theme="auto"]) {
    color-scheme: dark;
    --mk-bg: #15161b; --mk-surface: #1d1e25; --mk-surface-hover: #262731; --mk-text: #ececef; --mk-muted: #9a9ba3;
    --mk-faint: #8a8b93; --mk-accent-text: #f0a43a; --mk-border: #26272f; --mk-shadow: 0 12px 40px rgb(0 0 0 / 0.35);
  }
}

:host([theme="dark"]) {
  color-scheme: dark;
  --mk-bg: #15161b; --mk-surface: #1d1e25; --mk-surface-hover: #262731; --mk-text: #ececef; --mk-muted: #9a9ba3;
  --mk-faint: #8a8b93; --mk-accent-text: #f0a43a; --mk-border: #26272f; --mk-shadow: 0 12px 40px rgb(0 0 0 / 0.35);
}

:host([theme="manuscript"]) {
  --mk-font: "Noto Serif Ethiopic", "Abyssinica SIL", Nyala, Ebrima, Kefa, Georgia, serif;
  --mk-radius: 2px; --mk-cell-radius: 0;
  --mk-bg: #f5ecd9; --mk-surface: transparent; --mk-surface-hover: #ecdfc4; --mk-text: #2a1d12; --mk-muted: #6e5a42;
  --mk-faint: #7a6650; --mk-accent: #8b2a1a; --mk-on-accent: #f5ecd9; --mk-accent-text: #8b2a1a; --mk-border: #c9b48e;
  --mk-shadow: none; --mk-sunday: #8b2a1a;
}

.root {
  box-sizing: border-box;
  width: calc(7 * var(--mk-cell-size) + 6 * var(--mk-gap) + 32px);
  padding: 16px;
  background: var(--mk-bg);
  color: var(--mk-text);
  border-radius: var(--mk-radius);
  border: 1px solid var(--mk-border);
  box-shadow: var(--mk-shadow);
}
:host([theme="manuscript"]) .root { border: 3px double var(--mk-accent); }

.sr { position: absolute; width: 1px; height: 1px; overflow: hidden; clip-path: inset(50%); white-space: nowrap; }

button { font: inherit; color: inherit; background: none; border: 0; padding: 0; margin: 0; cursor: pointer; }
button:focus-visible { outline: 2px solid var(--mk-accent-text); outline-offset: 2px; }

.header {
  display: grid; grid-template-columns: 1fr auto; grid-template-areas: "title controls" "sub sub";
  align-items: center; column-gap: 8px; margin-bottom: 14px;
}
.title { grid-area: title; }
.sub { grid-area: sub; }
.controls { grid-area: controls; }
.title { font-size: 17px; font-weight: 600; line-height: 1.25; letter-spacing: -0.01em; }
.title .year { color: var(--mk-accent-text); }
.sub { font-size: 12px; color: var(--mk-muted); margin-top: 2px; }
.controls { display: flex; align-items: center; gap: 6px; flex-shrink: 0; }
.switch { display: flex; background: var(--mk-surface); border-radius: 8px; padding: 2px; }
.switch button { font-size: 11px; padding: 3px 8px; border-radius: 6px; color: var(--mk-muted); }
.switch button[aria-pressed="true"] { background: var(--mk-bg); color: var(--mk-text); box-shadow: 0 1px 2px rgb(0 0 0 / 0.15); }
.nav { display: flex; }
.nav button { width: 28px; height: 28px; border-radius: 8px; font-size: 18px; line-height: 1; color: var(--mk-muted); }
.nav button:hover { background: var(--mk-surface); color: var(--mk-text); }

:host([theme="manuscript"]) .header { grid-template-columns: 1fr; grid-template-areas: "title" "sub" "controls"; text-align: center; row-gap: 2px; }
:host([theme="manuscript"]) .title { font-size: 22px; font-weight: 400; color: var(--mk-accent); }
:host([theme="manuscript"]) .title .year { color: inherit; }
:host([theme="manuscript"]) .sub { font-style: italic; font-family: Georgia, serif; }
:host([theme="manuscript"]) .controls { justify-content: space-between; margin-top: 8px; }
:host([theme="manuscript"]) .switch { background: none; border: 1px solid var(--mk-border); border-radius: 0; }
:host([theme="manuscript"]) .switch button { border-radius: 0; }
:host([theme="manuscript"]) .switch button[aria-pressed="true"] { background: var(--mk-accent); color: var(--mk-on-accent); box-shadow: none; }

.grid { display: grid; gap: var(--mk-gap); }
.row { display: grid; grid-template-columns: repeat(7, var(--mk-cell-size)); gap: var(--mk-gap); }
.weekdays { font-size: 11px; color: var(--mk-faint); text-align: center; padding-bottom: 2px; }
.weekdays .sunday { color: var(--mk-sunday); }
:host([theme="manuscript"]) .weekdays { border-bottom: 1px solid var(--mk-border); padding-bottom: 6px; margin-bottom: 2px; }

.day {
  position: relative;
  width: var(--mk-cell-size);
  height: var(--mk-cell-size);
  border-radius: var(--mk-cell-radius);
  background: var(--mk-surface);
  display: flex; flex-direction: column; align-items: center; justify-content: center;
  line-height: 1.05;
  transition: background-color 120ms ease;
}
.day .big { font-size: 15px; font-weight: 600; }
.day .small { font-size: 9px; color: var(--mk-faint); font-weight: 400; margin-top: 1px; }
.day:hover { background: var(--mk-surface-hover); }
.day.sunday { color: var(--mk-sunday); }
.day.holiday { box-shadow: inset 0 -2px 0 var(--mk-accent); }
.day.today { background: var(--mk-accent); color: var(--mk-on-accent); }
.day.today .small { color: inherit; opacity: 0.7; }
.day[aria-pressed="true"] { outline: 2px solid var(--mk-text); outline-offset: -2px; }
.day[aria-disabled="true"] { opacity: 0.35; cursor: not-allowed; }
.day[aria-disabled="true"]:hover { background: var(--mk-surface); }

:host([theme="manuscript"]) .day .big { font-weight: 400; font-size: 16px; }
:host([theme="manuscript"]) .day.holiday { box-shadow: none; color: var(--mk-accent); }
:host([theme="manuscript"]) .day.today { background: none; color: var(--mk-accent); box-shadow: inset 0 0 0 1.5px var(--mk-accent); }
:host([theme="manuscript"]) .day.today .small { opacity: 1; color: var(--mk-faint); }

/* Holiday name on hover and keyboard focus */
.day[data-name]:hover::after, .day[data-name]:focus-visible::after {
  content: attr(data-name);
  position: absolute; bottom: calc(100% + 6px); left: 50%; transform: translateX(-50%);
  white-space: nowrap; font-size: 11px; font-weight: 500; padding: 4px 8px; border-radius: 6px;
  background: var(--mk-text); color: var(--mk-bg); pointer-events: none; z-index: 1;
}

.footer {
  display: flex; justify-content: space-between; gap: 8px;
  margin-top: 12px; padding-top: 10px; border-top: 1px solid var(--mk-border);
  font-size: 12px; color: var(--mk-muted);
}
.footer .next { color: var(--mk-accent-text); text-align: end; }
:host([theme="manuscript"]) .footer { justify-content: center; flex-wrap: wrap; text-align: center; }

@media (pointer: coarse) { :host { --mk-cell-size: 44px; } }
@media (prefers-reduced-motion: reduce) { .day { transition: none; } }
`;
