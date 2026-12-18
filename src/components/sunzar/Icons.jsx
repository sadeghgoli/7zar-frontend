import { LOGO_PATH } from "./Logo";

const SYMBOLS = {
  "i-logo": (
    <path fill="currentColor" fillRule="evenodd" d={LOGO_PATH} />
  ),
  "i-bolt": <path d="M13 2L3 14h9l-1 8 10-12h-9l1-8z" />,
  "i-swap": <path d="M7 7h13M16 3l4 4-4 4M17 17H4M8 13l-4 4 4 4" />,
  "i-shield": (
    <>
      <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
      <path d="M9 12l2 2 4-4" />
    </>
  ),
  "i-headset": (
    <path d="M4 13v-1a8 8 0 0116 0v1M4 13h3v5H5a1 1 0 01-1-1v-4zM20 13h-3v5h2a1 1 0 001-1v-4z" />
  ),
  "i-box": <path d="M21 8l-9-5-9 5v8l9 5 9-5V8zM3 8l9 5 9-5M12 13v8" />,
  "i-start": (
    <path d="M14 3h7v7M21 3l-9 9M19 14v5a2 2 0 01-2 2H5a2 2 0 01-2-2V7a2 2 0 012-2h5" />
  ),
  "i-check": <path d="M5 12l5 5 9-10" />,
  "i-down": <path d="M6 9l6 6 6-6" />,
  "i-left": <path d="M15 6l-6 6 6 6" />,
  "i-right": <path d="M9 6l6 6-6 6" />,
  "i-arrow-l": <path d="M19 12H5M11 6l-6 6 6 6" />,
  "i-arrow-r": <path d="M5 12h14M13 6l6 6-6 6" />,
  "i-clock": (
    <>
      <circle cx="12" cy="12" r="9" />
      <path d="M12 7v5l3 2" />
    </>
  ),
  "i-star": <path d="M12 2l3 6.3 6.9.9-5 4.8 1.2 6.9L12 17.6 5.9 20.9 7.1 14 2.1 9.2 9 8.3z" />,
  "i-pin": (
    <>
      <path d="M12 21s7-6.2 7-11a7 7 0 10-14 0c0 4.8 7 11 7 11z" />
      <circle cx="12" cy="10" r="2.5" />
    </>
  ),
  "i-mail": (
    <>
      <rect x="3" y="5" width="18" height="14" rx="2" />
      <path d="M3 7l9 6 9-6" />
    </>
  ),
  "i-phone": (
    <path d="M5 4h4l2 5-2.5 1.5a11 11 0 005 5L15 13l5 2v4a2 2 0 01-2 2A16 16 0 013 6a2 2 0 012-2z" />
  ),
  "i-moon": <path d="M21 12.8A9 9 0 1111.2 3a7 7 0 009.8 9.8z" />,
  "i-sun": (
    <>
      <circle cx="12" cy="12" r="4" />
      <path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4" />
    </>
  ),
  "i-download": <path d="M12 3v12M7 10l5 5 5-5M5 21h14" />,
  "i-device": (
    <>
      <rect x="7" y="2" width="10" height="20" rx="2" />
      <path d="M11 18h2" />
    </>
  ),
  "i-grid": (
    <>
      <rect x="3" y="3" width="7" height="7" rx="1.5" />
      <rect x="14" y="3" width="7" height="7" rx="1.5" />
      <rect x="3" y="14" width="7" height="7" rx="1.5" />
      <rect x="14" y="14" width="7" height="7" rx="1.5" />
    </>
  ),
  "i-user": (
    <>
      <circle cx="12" cy="8" r="4" />
      <path d="M4 21a8 8 0 0116 0" />
    </>
  ),
  "i-bell": <path d="M6 8a6 6 0 0112 0c0 7 3 8 3 8H3s3-1 3-8M10 21h4" />,
  "i-wallet": (
    <path d="M3 7a2 2 0 012-2h13v4M3 7v11a2 2 0 002 2h15V9H5a2 2 0 01-2-2zM16 14h2" />
  ),
  "i-card": (
    <>
      <rect x="2" y="5" width="20" height="14" rx="2" />
      <path d="M2 10h20" />
    </>
  ),
  "i-trend": <path d="M3 17l6-6 4 4 8-8M15 7h6v6" />,
  "i-chat": <path d="M21 12a8 8 0 01-11.5 7.2L3 21l1.8-6A8 8 0 1121 12z" />,
  "i-send": <path d="M21 4L3 11l6 2 2 6 3-4 5 4 2-15z" />,
  "i-nav": <path d="M3 11l18-8-8 18-2-8-8-2z" />,
  "i-gift": (
    <>
      <rect x="3" y="8" width="18" height="4" rx="1" />
      <path d="M5 12v9h14v-9M12 8v13M12 8c-3 0-5-1-4-3s4-1 4 3zm0 0c3 0 5-1 4-3s-4-1-4 3z" />
    </>
  ),
  "i-home": <path d="M3 11l9-8 9 8M5 10v10h14V10" />,
  "i-coin": (
    <>
      <circle cx="12" cy="12" r="9" />
      <path d="M9 12h6M12 9v6" />
    </>
  ),
  "i-menu": <path d="M4 7h16M4 12h16M4 17h16" />,
  "i-close": <path d="M6 6l12 12M18 6L6 18" />,
};

export function IconSprite() {
  return (
    <svg
      width="0"
      height="0"
      style={{ position: "absolute", width: 0, height: 0, overflow: "hidden" }}
      aria-hidden="true"
      focusable="false"
    >
      <defs>
        {Object.entries(SYMBOLS).map(([id, node]) => (
          <symbol key={id} id={id} viewBox={id === "i-logo" ? "0 0 1236 1398" : "0 0 24 24"}>
            {node}
          </symbol>
        ))}
      </defs>
    </svg>
  );
}

export function Icon({ name, className = "", style }) {
  return (
    <svg className={`sz-ic ${className}`.trim()} style={style} aria-hidden="true" focusable="false">
      <use href={`#i-${name}`} />
    </svg>
  );
}

export default Icon;
