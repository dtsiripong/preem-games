'use strict';
const icon = (() => {
  const marks = {
    sound:'<path d="M3 9h4l5-4v14l-5-4H3z"/><path d="M16 9q3 3 0 6m3-9q6 6 0 12"/>',
    mute:'<path d="M3 9h4l5-4v14l-5-4H3z"/><path d="m16 9 5 6m0-6-5 6"/>',
    help:'<circle cx="12" cy="12" r="9"/><path d="M9.5 9a2.5 2.5 0 1 1 4.6 1.4l-2 2v1m-.1 3h.1"/>',
    close:'<path d="m6 6 12 12M18 6 6 18"/>',
    bowl:'<path d="M3 12h18q-.6 7.5-8 8H11q-7-.5-8-8Zm5 9h8M5 9q-1-2 1-3m4 3q-1-3 1-5m5 6 4-7"/>',
    sun:'<circle cx="12" cy="12" r="4.7" fill="#fbc766"/><path d="M12 1v2m0 18v2M1 12h2m18 0h2M4 4l1.5 1.5m13 13L20 20M20 4l-1.5 1.5m-13 13L4 20"/>',
    book:'<path d="M3 5c4-1.2 6.6-.6 9 1.3C14.4 4.4 17 3.8 21 5v14c-4-1-6.6-.7-9 1.2-2.4-1.9-5-2.2-9-1.2Zm9 1.3v14"/>',
    bow:'<path d="M10 10C7 7 3.4 5 2.6 6.6c-.8 2-.8 9.6.4 10.6 1 1 4.8-1.6 7.1-3.3m3.8-4.1C17 7 20.6 5 21.4 6.6c.8 2 .8 9.6-.4 10.6-1 1-4.8-1.6-7.1-3.3" fill="currentColor" stroke-width="1.2"/><rect x="9.5" y="9" width="5" height="6" rx="1.8" fill="currentColor" stroke-width="1"/>',
    check:'<path d="m4.5 12 5 5 10-11"/>',
    heart:'<path d="M12 20C5 15 1.5 11.7 4 6.9c1.7-3.3 5.7-3.6 8-.7 2.5-2.9 6.2-2.6 8 .7C22.5 11.7 19 15 12 20Z"/>',
    flag:'<path d="M5 21V3m0 1c5-3 8 3 14 0v9c-6 3-9-3-14 0"/>',
    ruler:'<path d="M7 2h10v20H7zM7 6h4m-4 4h6m-6 4h4m-4 4h6"/>',
    repeat:'<path d="M4 10a8 8 0 1 1 1 7M4 4v6h6"/>',
    star:'<path d="m12 2 3.1 6.2 7 .9-5.1 5 1.2 7-6.2-3.3-6.2 3.3 1.2-7-5.1-5 7-.9Z"/>'
  };
  return name => '<svg aria-hidden="true" focusable="false" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">'+(marks[name]||'')+'</svg>';
})();
