// モック共通スクリプト: アイコンスプライト注入と影ON/OFF切替（?shadow=off）
// アイコンは Phosphor の regular 相当を簡略化した線画（本番は @phosphor-icons/react/ssr を使う）
(() => {
  const icons = {
    search: '<circle cx="11" cy="11" r="7"/><path d="m20 20-4-4"/>',
    funnel: '<path d="M4 5h16l-6 7.5V19l-4-2v-4.5Z"/>',
    users:
      '<circle cx="9" cy="8.5" r="3.5"/><path d="M2.5 19c.9-3 3.4-5 6.5-5s5.6 2 6.5 5"/><path d="M15.5 5.3a3.5 3.5 0 0 1 0 6.4M17.8 14.3c1.7.7 3 2.4 3.7 4.7"/>',
    clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3.5 2"/>',
    star: '<path d="m12 3.5 2.6 5.4 5.9.8-4.3 4.1 1 5.8L12 16.8l-5.2 2.8 1-5.8-4.3-4.1 5.9-.8Z"/>',
    file: '<path d="M14 3H6v18h12V7Z"/><path d="M14 3v4h4M9 12h6M9 16h6"/>',
    caretDown: '<path d="m6 9 6 6 6-6"/>',
    caretLeft: '<path d="m15 6-6 6 6 6"/>',
    caretRight: '<path d="m9 6 6 6-6 6"/>',
    x: '<path d="M6 6l12 12M18 6 6 18"/>',
    house: '<path d="M4 10.5 12 4l8 6.5V20h-5v-6H9v6H4Z"/>',
    book: '<path d="M12 6.5C10 5 7 4.5 3.5 5v13.5C7 18 10 18.5 12 20c2-1.5 5-2 8.5-1.5V5C17 4.5 14 5 12 6.5Z"/><path d="M12 6.5V20"/>',
    calendar:
      '<rect x="3.5" y="5" width="17" height="15" rx="1.5"/><path d="M3.5 9.5h17M8 3v4M16 3v4"/>',
    calendarCheck:
      '<rect x="3.5" y="5" width="17" height="15" rx="1.5"/><path d="M3.5 9.5h17M8 3v4M16 3v4M9 14.5l2 2 4-4"/>',
    userCircle:
      '<circle cx="12" cy="12" r="9"/><circle cx="12" cy="10" r="3"/><path d="M6.2 18.4c1.3-2 3.4-3.2 5.8-3.2s4.5 1.2 5.8 3.2"/>',
    rows: '<path d="M4 6h16M4 12h16M4 18h16"/>',
    grid: '<rect x="4" y="4" width="7" height="7" rx="1"/><rect x="13" y="4" width="7" height="7" rx="1"/><rect x="4" y="13" width="7" height="7" rx="1"/><rect x="13" y="13" width="7" height="7" rx="1"/>',
    plus: '<path d="M12 5v14M5 12h14"/>',
    play: '<path d="M8 5.5v13l10.5-6.5Z"/>',
    chat: '<path d="M4 5h16v11H9l-5 4Z"/>',
    external: '<path d="M14 4h6v6M20 4l-9 9M18 14v6H4V6h6"/>',
    image:
      '<rect x="3.5" y="4.5" width="17" height="15" rx="1.5"/><circle cx="9" cy="10" r="1.8"/><path d="m4 17 5-4.5 4 3.5 3-2.5 4 3.5"/>',
    check: '<path d="m5 12.5 4.5 4.5L19 7.5"/>',
    sort: '<path d="M7 4v16M3.5 16.5 7 20l3.5-3.5M17 20V4M13.5 7.5 17 4l3.5 3.5"/>',
    eyeSlash:
      '<path d="M4 4l16 16M10 6.2c.6-.1 1.3-.2 2-.2 5 0 8.5 6 8.5 6a15 15 0 0 1-2.6 3.3M6.4 7.5C4.3 9.1 3.5 12 3.5 12s3.5 6 8.5 6c1.6 0 3-.4 4.2-1.1"/>',
    dot: '<circle cx="12" cy="12" r="4"/>',
    hourglass:
      '<path d="M6 3.5h12M6 20.5h12M7.5 3.5c0 4.5 9 6 9 8.5s-9 4-9 8.5M16.5 3.5c0 4.5-9 6-9 8.5s9 4 9 8.5"/>',
    lock: '<rect x="5" y="10.5" width="14" height="10" rx="1.5"/><path d="M8.5 10.5V7.5a3.5 3.5 0 0 1 7 0v3"/>',
    pencil: '<path d="M4 20h4L19 9l-4-4L4 16Z"/><path d="m13 7 4 4"/>',
  };
  const symbols = Object.entries(icons)
    .map(([id, d]) => `<symbol id="i-${id}" viewBox="0 0 24 24">${d}</symbol>`)
    .join('');
  document.body.insertAdjacentHTML(
    'afterbegin',
    `<svg width="0" height="0" style="position:absolute" aria-hidden="true">${symbols}</svg>`,
  );

  const params = new URLSearchParams(location.search);
  if (params.get('shadow') === 'off') {
    document.documentElement.dataset.toneShadow = 'off';
  }
})();
