import {LiveCentre} from './live-centre.jsx';
import {ordered} from '../assets/js/home-order.js';
import {Ticker,MatchDesk,FormBook,Spotlight,Awards} from './extras.jsx';
import {S,DEVELOPER,developer,setPref,clubFooter} from '../assets/js/core.js';
import React from 'react';
import ReactDOM from 'react-dom/client';
import {loadPortal, watchPortal, submitEntry} from './data.js';
    const { useState, useEffect } = React;

    /* ============================================================================
       0. CENTRALIZED LUCIDE & CRICKET-SPECIFIC ICON SYSTEM
       ============================================================================ */
    const LUCIDE_PATHS = {
      dashboard: (
        <>
          <rect width="7" height="9" x="3" y="3" rx="1" />
          <rect width="7" height="5" x="14" y="3" rx="1" />
          <rect width="7" height="9" x="14" y="12" rx="1" />
          <rect width="7" height="5" x="3" y="16" rx="1" />
        </>
      ),
      home: (
        <>
          <path d="M15 21v-8a1 1 0 0 0-1-1h-4a1 1 0 0 0-1 1v8" />
          <path d="M3 10a2 2 0 0 1 .709-1.528l7-5.999a2 2 0 0 1 2.582 0l7 5.999A2 2 0 0 1 21 10v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z" />
        </>
      ),
      search: (
        <>
          <circle cx="11" cy="11" r="8" />
          <path d="m21 21-4.3-4.3" />
        </>
      ),
      notifications: (
        <>
          <path d="M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9" />
          <path d="M10.3 21a1.94 1.94 0 0 0 3.4 0" />
        </>
      ),
      settings: (
        <>
          <path d="M12.22 2h-.44a2 2 0 0 0-2 2v.18a2 2 0 0 1-1 1.73l-.43.25a2 2 0 0 1-2 0l-.15-.08a2 2 0 0 0-2.73.73l-.22.38a2 2 0 0 0 .73 2.73l.15.1a2 2 0 0 1 1 1.72v.51a2 2 0 0 1-1 1.74l-.15.09a2 2 0 0 0-.73 2.73l.22.38a2 2 0 0 0 2.73.73l.15-.08a2 2 0 0 1 2 0l.43.25a2 2 0 0 1 1 1.73V20a2 2 0 0 0 2 2h.44a2 2 0 0 0 2-2v-.18a2 2 0 0 1 1-1.73l.43-.25a2 2 0 0 1 2 0l.15.08a2 2 0 0 0 2.73-.73l.22-.39a2 2 0 0 0-.73-2.73l-.15-.08a2 2 0 0 1-1-1.74v-.5a2 2 0 0 1 1-1.74l.15-.09a2 2 0 0 0 .73-2.73l-.22-.38a2 2 0 0 0-2.73-.73l-.15.08a2 2 0 0 1-2 0l-.43-.25a2 2 0 0 1-1-1.73V4a2 2 0 0 0-2-2z" />
          <circle cx="12" cy="12" r="3" />
        </>
      ),
      profile: (
        <>
          <path d="M19 21v-2a4 4 0 0 0-4-4H9a4 4 0 0 0-4 4v2" />
          <circle cx="12" cy="7" r="4" />
        </>
      ),
      players: (
        <>
          <path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" />
          <circle cx="9" cy="7" r="4" />
          <path d="M22 21v-2a4 4 0 0 0-3-3.87" />
          <path d="M16 3.13a4 4 0 0 1 0 7.75" />
        </>
      ),
      add: (
        <>
          <path d="M5 12h14" />
          <path d="M12 5v14" />
        </>
      ),
      edit: (
        <>
          <path d="M21.174 6.812a1 1 0 0 0-3.986-3.987L3.842 16.174a2 2 0 0 0-.5.83l-1.321 4.352a.5.5 0 0 0 .623.622l4.353-1.32a2 2 0 0 0 .83-.497z" />
          <path d="m15 5 4 4" />
        </>
      ),
      delete: (
        <>
          <path d="M3 6h18" />
          <path d="M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6" />
          <path d="M8 6V4c0-1 1-2 2-2h4c1 0 2 1 2 2v2" />
        </>
      ),
      save: (
        <>
          <path d="M15.2 3a2 2 0 0 1 1.4.6l3.8 3.8a2 2 0 0 1 .6 1.4V19a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2z" />
          <path d="M17 21v-7a1 1 0 0 0-1-1H8a1 1 0 0 0-1 1v7" />
          <path d="M7 3v4a1 1 0 0 0 1 1h7" />
        </>
      ),
      upload: (
        <>
          <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
          <polyline points="17 8 12 3 7 8" />
          <line x1="12" x2="12" y1="3" y2="15" />
        </>
      ),
      download: (
        <>
          <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
          <polyline points="7 10 12 15 17 10" />
          <line x1="12" x2="12" y1="15" y2="3" />
        </>
      ),
      share: (
        <>
          <circle cx="18" cy="5" r="3" />
          <circle cx="6" cy="12" r="3" />
          <circle cx="18" cy="19" r="3" />
          <line x1="8.59" x2="15.42" y1="13.51" y2="17.49" />
          <line x1="15.41" x2="8.59" y1="6.51" y2="10.49" />
        </>
      ),
      filter: <polygon points="22 3 2 3 10 12.46 10 19 14 21 14 12.46 22 3" />,
      calendar: (
        <>
          <path d="M8 2v4" />
          <path d="M16 2v4" />
          <rect width="18" height="18" x="3" y="4" rx="2" />
          <path d="M3 10h18" />
        </>
      ),
      date: (
        <>
          <path d="M8 2v4" />
          <path d="M16 2v4" />
          <rect width="18" height="18" x="3" y="4" rx="2" />
          <path d="M3 10h18" />
          <path d="M8 14h.01" />
          <path d="M12 14h.01" />
          <path d="M16 14h.01" />
          <path d="M8 18h.01" />
          <path d="M12 18h.01" />
          <path d="M16 18h.01" />
        </>
      ),
      time: (
        <>
          <circle cx="12" cy="12" r="10" />
          <polyline points="12 6 12 12 16 14" />
        </>
      ),
      location: (
        <>
          <path d="M20 10c0 4.993-5.539 10.193-7.399 11.799a1 1 0 0 1-1.202 0C9.539 20.193 4 14.993 4 10a8 8 0 0 1 16 0" />
          <circle cx="12" cy="10" r="3" />
        </>
      ),
      statistics: (
        <>
          <path d="M3 3v16a2 2 0 0 0 2 2h16" />
          <path d="M18 17V9" />
          <path d="M13 17V5" />
          <path d="M8 17v-3" />
        </>
      ),
      analytics: (
        <>
          <polyline points="22 7 13.5 15.5 8.5 10.5 2 17" />
          <polyline points="16 7 22 7 22 13" />
        </>
      ),
      history: (
        <>
          <path d="M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8" />
          <path d="M3 3v5h5" />
          <path d="M12 7v5l4 2" />
        </>
      ),
      help: (
        <>
          <circle cx="12" cy="12" r="10" />
          <path d="M9.09 9a3 3 0 0 1 5.83 1c0 2-3 3-3 3" />
          <path d="M12 17h.01" />
        </>
      ),
      info: (
        <>
          <circle cx="12" cy="12" r="10" />
          <path d="M12 16v-4" />
          <path d="M12 8h.01" />
        </>
      ),
      success: (
        <>
          <circle cx="12" cy="12" r="10" />
          <path d="m9 12 2 2 4-4" />
        </>
      ),
      warning: (
        <>
          <path d="m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3" />
          <path d="M12 9v4" />
          <path d="M12 17h.01" />
        </>
      ),
      error: (
        <>
          <circle cx="12" cy="12" r="10" />
          <line x1="12" x2="12" y1="8" y2="12" />
          <line x1="12" x2="12.01" y1="16" y2="16" />
        </>
      ),
      close: (
        <>
          <path d="M18 6 6 18" />
          <path d="m6 6 12 12" />
        </>
      ),
      back: (
        <>
          <path d="m12 19-7-7 7-7" />
          <path d="M19 12H5" />
        </>
      ),
      next: (
        <>
          <path d="M5 12h14" />
          <path d="m12 5 7 7-7 7" />
        </>
      ),
      menu: (
        <>
          <line x1="4" x2="20" y1="12" y2="12" />
          <line x1="4" x2="20" y1="6" y2="6" />
          <line x1="4" x2="20" y1="18" y2="18" />
        </>
      ),
      expand: (
        <>
          <polyline points="15 3 21 3 21 9" />
          <polyline points="9 21 3 21 3 15" />
          <line x1="21" x2="14" y1="3" y2="10" />
          <line x1="3" x2="10" y1="21" y2="14" />
        </>
      ),
      collapse: (
        <>
          <polyline points="4 14 10 14 10 20" />
          <polyline points="20 10 14 10 14 4" />
          <line x1="14" x2="21" y1="10" y2="3" />
          <line x1="3" x2="10" y1="21" y2="14" />
        </>
      ),
      arrowUp: (
        <>
          <path d="m18 15-6-6-6 6" />
        </>
      ),
      arrowDown: (
        <>
          <path d="m6 9 6 6 6-6" />
        </>
      ),
      chevronDown: <path d="m6 9 6 6 6-6" />,
      chevronLeft: <path d="m15 18-6-6 6-6" />,
      chevronRight: <path d="m9 18 6-6-6-6" />,
      sun: (
        <>
          <circle cx="12" cy="12" r="4" />
          <path d="M12 2v2" />
          <path d="M12 20v2" />
          <path d="m4.93 4.93 1.41 1.41" />
          <path d="m17.66 17.66 1.41 1.41" />
          <path d="M2 12h2" />
          <path d="M20 12h2" />
          <path d="m6.34 17.66-1.41 1.41" />
          <path d="m19.07 4.93-1.41 1.41" />
        </>
      ),
      moon: <path d="M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9Z" />,
      news: (
        <>
          <path d="M4 22h16a2 2 0 0 0 2-2V4a2 2 0 0 0-2-2H8a2 2 0 0 0-2 2v16a2 2 0 0 1-2 2Zm0 0a2 2 0 0 1-2-2v-9c0-1.1.9-2 2-2h2" />
          <path d="M18 14h-8" />
          <path d="M15 18h-5" />
          <path d="M10 6h8v4h-8V6Z" />
        </>
      ),
      gallery: (
        <>
          <rect width="18" height="18" x="3" y="3" rx="2" ry="2" />
          <circle cx="9" cy="9" r="2" />
          <path d="m21 15-3.086-3.086a2 2 0 0 0-2.828 0L6 21" />
        </>
      ),
      polls: (
        <>
          <path d="m9 12 2 2 4-4" />
          <path d="M5 7c0-1.1.9-2 2-2h10a2 2 0 0 1 2 2v12H5V7Z" />
          <path d="M22 19H2" />
        </>
      ),
      sponsors: (
        <>
          <path d="m11 17 2 2a1 1 0 1 0 3-3" />
          <path d="m14 14 2.5 2.5a1 1 0 1 0 3-3l-3.88-3.88a3 3 0 0 0-4.24 0l-.88.88a1 1 0 1 1-3-3l2.81-2.81a5.79 5.79 0 0 1 7.06-.87l.47.28a2 2 0 0 0 1.42.25L21 4" />
          <path d="m21 3 1 11h-2" />
          <path d="M3 3 2 14l6.5 6.5a1 1 0 1 0 3-3" />
          <path d="M3 4h8" />
        </>
      ),
      phone: <path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z" />,
      mail: (
        <>
          <rect width="20" height="16" x="2" y="4" rx="2" />
          <path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7" />
        </>
      ),
      message: <path d="M7.9 20A9 9 0 1 0 4 16.1L2 22Z" />,
      copy: (
        <>
          <rect width="14" height="14" x="8" y="8" rx="2" ry="2" />
          <path d="M4 16c-1.1 0-2-.9-2-2V4c0-1.1.9-2 2-2h10c1.1 0 2 .9 2 2" />
        </>
      ),
      link: (
        <>
          <path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71" />
          <path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71" />
        </>
      ),
      lock: (
        <>
          <rect width="18" height="11" x="3" y="11" rx="2" ry="2" />
          <path d="M7 11V7a5 5 0 0 1 10 0v4" />
        </>
      ),
      unlock: (
        <>
          <rect width="18" height="11" x="3" y="11" rx="2" ry="2" />
          <path d="M7 11V7a5 5 0 0 1 9.9-1" />
        </>
      ),
      shield: <path d="M20 13c0 5-3.5 7.5-7.66 8.95a1 1 0 0 1-.67-.01C7.5 20.5 4 18 4 13V6a1 1 0 0 1 1-1c2 0 4.5-1.2 6.24-2.72a1.17 1.17 0 0 1 1.52 0C14.51 3.81 17 5 19 5a1 1 0 0 1 1 1z" />,
      wallet: (
        <>
          <path d="M19 7V4a1 1 0 0 0-1-1H5a2 2 0 0 0 0 4h15a1 1 0 0 1 1 1v4h-3a2 2 0 0 0 0 4h3a1 1 0 0 0 1-1v-2a1 1 0 0 0-1-1" />
          <path d="M3 5v14a2 2 0 0 0 2 2h15a1 1 0 0 0 1-1v-4" />
        </>
      ),
      crown: (
        <>
          <path d="M11.562 3.266a.5.5 0 0 1 .876 0L15.39 8.87a1 1 0 0 0 1.516.294L21.183 5.5a.5.5 0 0 1 .798.519l-2.834 10.246a1 1 0 0 1-.956.734H5.81a1 1 0 0 1-.957-.734L2.02 6.02a.5.5 0 0 1 .798-.519l4.276 3.664a1 1 0 0 0 1.516-.294z" />
          <path d="M5 21h14" />
        </>
      ),
      star: <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2" />,
      award: (
        <>
          <path d="m15.477 12.89 1.515 8.526a.5.5 0 0 1-.81.47l-3.58-2.687a1 1 0 0 0-1.197 0l-3.586 2.686a.5.5 0 0 1-.81-.469l1.514-8.526" />
          <circle cx="12" cy="8" r="6" />
        </>
      ),
      video: (
        <>
          <path d="m16 13 5.223 3.482a.5.5 0 0 0 .777-.416V7.87a.5.5 0 0 0-.752-.432L16 10.5" />
          <rect x="2" y="6" width="14" height="12" rx="2" />
        </>
      ),
      radio: (
        <>
          <path d="M4.9 19.1C1 15.2 1 8.8 4.9 4.9" />
          <path d="M7.8 16.2c-2.3-2.3-2.3-6.1 0-8.5" />
          <circle cx="12" cy="12" r="2" />
          <path d="M16.2 7.8c2.3 2.3 2.3 6.1 0 8.5" />
          <path d="M19.1 4.9C23 8.8 23 15.1 19.1 19" />
        </>
      ),
      flame: <path d="M8.5 14.5A2.5 2.5 0 0 0 11 12c0-1.38-.5-2-1-3-1.072-2.143-.224-4.054 2-6 .5 2.5 2 4.9 4 6.5 2 1.6 3 3.5 3 5.5a7 7 0 1 1-14 0c0-1.153.433-2.294 1-3a2.5 2.5 0 0 0 2.5 2.5z" />,
      zap: <path d="M4 14a1 1 0 0 1-.78-1.63l9.9-10.2a.5.5 0 0 1 .86.46l-1.92 6.02A1 1 0 0 0 13 10h7a1 1 0 0 1 .78 1.63l-9.9 10.2a.5.5 0 0 1-.86-.46l1.92-6.02A1 1 0 0 0 11 14z" />,
      undo: (
        <>
          <path d="M9 14 4 9l5-5" />
          <path d="M4 9h10.5a5.5 5.5 0 0 1 5.5 5.5a5.5 5.5 0 0 1-5.5 5.5H11" />
        </>
      ),
      swap: (
        <>
          <path d="M8 3 4 7l4 4" />
          <path d="M4 7h16" />
          <path d="m16 21 4-4-4-4" />
          <path d="M20 17H4" />
        </>
      ),
      rotateCcw: (
        <>
          <path d="M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8" />
          <path d="M3 3v5h5" />
        </>
      ),
      play: <polygon points="6 3 20 12 6 21 6 3" />,
      pause: (
        <>
          <rect x="14" y="4" width="4" height="16" rx="1" />
          <rect x="6" y="4" width="4" height="16" rx="1" />
        </>
      ),
      check: <path d="M20 6 9 17l-5-5" />,
      eye: (
        <>
          <path d="M2.062 12.348a1 1 0 0 1 0-.696 10.75 10.75 0 0 1 19.876 0 1 1 0 0 1 0 .696 10.75 10.75 0 0 1-19.876 0" />
          <circle cx="12" cy="12" r="3" />
        </>
      ),
      externalLink: (
        <>
          <path d="M15 3h6v6" />
          <path d="M10 14 21 3" />
          <path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6" />
        </>
      ),
      cloudRain: (
        <>
          <path d="M4 14.899A7 7 0 1 1 15.71 8h1.79a4.5 4.5 0 0 1 2.5 8.242" />
          <path d="M16 14v6" />
          <path d="M8 14v6" />
          <path d="M12 16v6" />
        </>
      ),
      idCard: (
        <>
          <path d="M16 10h2" />
          <path d="M16 14h2" />
          <path d="M6.17 15a3 3 0 0 1 5.66 0" />
          <circle cx="9" cy="11" r="2" />
          <rect x="2" y="5" width="20" height="14" rx="2" />
        </>
      ),
    };

    function Icon({ name, size = 16, className = '', title = '' }) {
      const content = LUCIDE_PATHS[name] || LUCIDE_PATHS.info;
      return (
        <svg
          width={size}
          height={size}
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
          className={`inline-block shrink-0 ${className}`}
          aria-label={title || name}
          role="img"
        >
          {title && <title>{title}</title>}
          {content}
        </svg>
      );
    }

    function CricketIcon({ name, size = 16, className = '', title = '' }) {
      const uid = React.useId();
      const s = Number(size) || 16;

      switch (name) {
        case 'batting':
          /* STRICT REQUIREMENT: Custom SVG showing ONLY a flat-bladed willow cricket bat (no ball, not a baseball bat) */
          return (
            <svg width={s} height={s} viewBox="0 0 64 64" fill="none" className={`inline-block shrink-0 ${className}`} aria-label={title || 'Batting'} role="img">
              {title && <title>{title}</title>}
              <g transform="rotate(42 32 32)">
                <rect x="29" y="4" width="6" height="16" rx="1.5" fill="currentColor" />
                <line x1="29" y1="8.5" x2="35" y2="8.5" stroke="rgba(0,0,0,0.35)" strokeWidth="1.4" />
                <line x1="29" y1="13" x2="35" y2="13" stroke="rgba(0,0,0,0.35)" strokeWidth="1.4" />
                <path d="M29 20 L22 25.5 V56.5 C22 58.6 24 60 26.5 60 H37.5 C40 60 42 58.6 42 56.5 V25.5 L35 20 H29 Z" fill="currentColor" />
                <line x1="32" y1="22.5" x2="32" y2="57.5" stroke="rgba(0,0,0,0.28)" strokeWidth="1.8" strokeLinecap="round" />
              </g>
            </svg>
          );

        case 'bowling':
          return (
            <svg width={s} height={s} viewBox="0 0 64 64" fill="none" className={`inline-block shrink-0 ${className}`} aria-label={title || 'Bowling'} role="img">
              {title && <title>{title}</title>}
              <defs>
                <mask id={`${uid}-ball`}>
                  <circle cx="32" cy="32" r="27" fill="white" />
                  <path d="M43 6 C25 18 19 37 23 59" stroke="black" strokeWidth="2.8" fill="none" />
                  <path d="M39.2 5 C21.2 17 15.2 36 19.2 58" stroke="black" strokeWidth="1.6" strokeDasharray="3 2.6" fill="none" />
                  <path d="M46.8 7 C28.8 19 22.8 38 26.8 60" stroke="black" strokeWidth="1.6" strokeDasharray="3 2.6" fill="none" />
                </mask>
              </defs>
              <circle cx="32" cy="32" r="27" fill="currentColor" mask={`url(#${uid}-ball)`} />
            </svg>
          );

        case 'allrounder':
          return (
            <svg width={s} height={s} viewBox="0 0 64 64" fill="none" className={`inline-block shrink-0 ${className}`} aria-label={title || 'All-Rounder'} role="img">
              {title && <title>{title}</title>}
              <defs>
                <mask id={`${uid}-ar`}>
                  <g transform="rotate(42 30 30)">
                    <rect x="27" y="3" width="6" height="15" rx="1.4" fill="white" />
                    <path d="M27 18 L21 23 V53 C21 55 22.8 56.5 25 56.5 H35 C37.2 56.5 39 55 39 53 V23 L33 18 H27 Z" fill="white" />
                  </g>
                  <circle cx="45" cy="45" r="15.5" fill="black" />
                  <circle cx="45" cy="45" r="13" fill="white" />
                  <line x1="35" y1="53" x2="53" y2="35" stroke="black" strokeWidth="1.8" />
                  <line x1="37" y1="55" x2="55" y2="37" stroke="black" strokeWidth="1.8" />
                </mask>
              </defs>
              <rect x="0" y="0" width="64" height="64" fill="currentColor" mask={`url(#${uid}-ar)`} />
            </svg>
          );

        case 'wicketkeeper': {
          const GloveSide = () => (
            <>
              <path d="M6 23 V13 C6 9.5 10.5 9.5 10.5 12 V11 C10.5 7.8 15 7.8 15 11 V11.5 C15 8.5 19.5 8.5 19.5 11.5 V13.5 C19.5 10.8 23.5 10.8 23.5 13.8 V24.5 L25.5 21.5 C27.2 19.2 30.5 20.5 29.8 23.5 L27.5 34 L26 42 V52 C26 55.5 22 57.5 16.5 57.5 C11 57.5 7.5 55.5 7.5 52 V42 L6 31 Z" fill="white" />
              <line x1="10.5" y1="10" x2="10.5" y2="22" stroke="black" strokeWidth="1.3" />
              <line x1="15" y1="9" x2="15" y2="21.5" stroke="black" strokeWidth="1.3" />
              <line x1="19.5" y1="10" x2="19.5" y2="22" stroke="black" strokeWidth="1.3" />
              <path d="M6.5 23.5 Q15 21 23.5 23.5" stroke="black" strokeWidth="1.4" fill="none" />
              <path d="M7.5 40.5 Q15 37.5 22.5 40.5" stroke="black" strokeWidth="1.4" fill="none" />
            </>
          );
          return (
            <svg width={s} height={s} viewBox="0 0 64 64" fill="none" className={`inline-block shrink-0 ${className}`} aria-label={title || 'Wicketkeeper'} role="img">
              {title && <title>{title}</title>}
              <defs>
                <mask id={`${uid}-wk`}>
                  <GloveSide />
                  <g transform="translate(64, 0) scale(-1, 1)">
                    <GloveSide />
                  </g>
                </mask>
              </defs>
              <rect x="0" y="0" width="64" height="64" fill="currentColor" mask={`url(#${uid}-wk)`} />
            </svg>
          );
        }

        case 'wicket':
          return (
            <svg width={s} height={s} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={`inline-block shrink-0 ${className}`} aria-label={title || 'Wicket Stumps'} role="img">
              {title && <title>{title}</title>}
              <line x1="6" y1="6" x2="6" y2="21" />
              <line x1="12" y1="6" x2="12" y2="21" />
              <line x1="18" y1="6" x2="18" y2="21" />
              <line x1="4.5" y1="5" x2="11" y2="5" />
              <line x1="13" y1="4" x2="19.5" y2="6" />
            </svg>
          );

        case 'runs':
          return (
            <svg width={s} height={s} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={`inline-block shrink-0 ${className}`} aria-label={title || 'Runs'} role="img">
              {title && <title>{title}</title>}
              <rect x="3" y="4" width="18" height="16" rx="3" />
              <path d="M7 9h4" />
              <path d="M7 14h10" />
              <circle cx="16" cy="9" r="1.5" fill="currentColor" />
            </svg>
          );

        case 'four':
          return (
            <svg width={s} height={s} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={`inline-block shrink-0 ${className}`} aria-label={title || 'Boundary Four'} role="img">
              {title && <title>{title}</title>}
              <rect x="3" y="3" width="18" height="18" rx="4" />
              <path d="M13.5 7v10M13.5 7 9 13.5h6.5" />
            </svg>
          );

        case 'six':
          return (
            <svg width={s} height={s} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={`inline-block shrink-0 ${className}`} aria-label={title || 'Six Runs'} role="img">
              {title && <title>{title}</title>}
              <path d="M3 17C5 8 13 4 21 7" strokeDasharray="2.5 2" />
              <circle cx="15" cy="15" r="5" />
              <path d="M16.5 11.5A4 4 0 0 0 12 15" />
            </svg>
          );

        case 'extras':
          return (
            <svg width={s} height={s} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={`inline-block shrink-0 ${className}`} aria-label={title || 'Extras'} role="img">
              {title && <title>{title}</title>}
              <circle cx="12" cy="12" r="9" />
              <path d="M12 8v8M8 12h8" />
            </svg>
          );

        case 'wide':
          return (
            <svg width={s} height={s} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={`inline-block shrink-0 ${className}`} aria-label={title || 'Wide Ball'} role="img">
              {title && <title>{title}</title>}
              <circle cx="12" cy="5.5" r="2" />
              <path d="M3 10.5h18" />
              <path d="M12 10.5v6.5" />
              <path d="M9.5 21 12 17l2.5 4" />
            </svg>
          );

        case 'noball':
          return (
            <svg width={s} height={s} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={`inline-block shrink-0 ${className}`} aria-label={title || 'No Ball'} role="img">
              {title && <title>{title}</title>}
              <circle cx="11" cy="5.5" r="2" />
              <path d="M11 10.5h9" />
              <path d="M11 10.5v6.5" />
              <line x1="4" y1="20" x2="20" y2="20" />
            </svg>
          );

        case 'bye':
          return (
            <svg width={s} height={s} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={`inline-block shrink-0 ${className}`} aria-label={title || 'Bye'} role="img">
              {title && <title>{title}</title>}
              <rect x="3" y="3" width="18" height="18" rx="4" />
              <path d="M9 7h4a2.5 2.5 0 0 1 0 5H9V7Zm0 5h4.5a2.5 2.5 0 0 1 0 5H9v-5Z" />
            </svg>
          );

        case 'legbye':
          return (
            <svg width={s} height={s} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={`inline-block shrink-0 ${className}`} aria-label={title || 'Leg Bye'} role="img">
              {title && <title>{title}</title>}
              <path d="M7 6v12h4" />
              <path d="M14 6h3a2 2 0 0 1 0 4h-3V6Zm0 4h3.5a2 2 0 0 1 0 4H14v-4Z" />
            </svg>
          );

        case 'catch':
          return (
            <svg width={s} height={s} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={`inline-block shrink-0 ${className}`} aria-label={title || 'Catch / Fielding'} role="img">
              {title && <title>{title}</title>}
              <circle cx="12" cy="7" r="3" />
              <path d="M5 13c1.5 4 4.2 6 7 6s5.5-2 7-6" />
              <path d="M4 11c1 1.5 2.2 2.2 3.5 2.2" />
              <path d="M20 11c-1 1.5-2.2 2.2-3.5 2.2" />
            </svg>
          );

        case 'runout':
          return (
            <svg width={s} height={s} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={`inline-block shrink-0 ${className}`} aria-label={title || 'Run Out'} role="img">
              {title && <title>{title}</title>}
              <line x1="13" y1="6" x2="13" y2="21" />
              <line x1="18" y1="6" x2="18" y2="21" />
              <path d="m12 4 6 2" />
              <circle cx="6" cy="11" r="2.5" fill="currentColor" />
              <path d="M8.5 11H12" />
            </svg>
          );

        case 'stumping':
          return (
            <svg width={s} height={s} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={`inline-block shrink-0 ${className}`} aria-label={title || 'Stumping'} role="img">
              {title && <title>{title}</title>}
              <line x1="8" y1="7" x2="8" y2="21" />
              <line x1="13" y1="7" x2="13" y2="21" />
              <path d="m7 5 7-2" />
              <rect x="16" y="8" width="5" height="7" rx="2.5" />
            </svg>
          );

        case 'lbw':
          return (
            <svg width={s} height={s} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={`inline-block shrink-0 ${className}`} aria-label={title || 'LBW'} role="img">
              {title && <title>{title}</title>}
              <line x1="15" y1="5" x2="15" y2="21" />
              <line x1="19" y1="5" x2="19" y2="21" />
              <rect x="7" y="8" width="5" height="12" rx="2" />
              <circle cx="4" cy="14" r="1.8" fill="currentColor" />
            </svg>
          );

        case 'maiden':
          return (
            <svg width={s} height={s} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={`inline-block shrink-0 ${className}`} aria-label={title || 'Maiden Over'} role="img">
              {title && <title>{title}</title>}
              <circle cx="12" cy="12" r="9" />
              <path d="M8 16V8l4 5 4-5v8" />
            </svg>
          );

        case 'powerplay':
          return (
            <svg width={s} height={s} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={`inline-block shrink-0 ${className}`} aria-label={title || 'Powerplay'} role="img">
              {title && <title>{title}</title>}
              <circle cx="12" cy="12" r="9" strokeDasharray="3 2" />
              <path d="M10 16V8h3a2.5 2.5 0 0 1 0 5h-3" />
            </svg>
          );

        case 'over':
          return (
            <svg width={s} height={s} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={`inline-block shrink-0 ${className}`} aria-label={title || 'Over'} role="img">
              {title && <title>{title}</title>}
              <circle cx="6" cy="8" r="2" fill="currentColor" />
              <circle cx="12" cy="8" r="2" fill="currentColor" />
              <circle cx="18" cy="8" r="2" fill="currentColor" />
              <circle cx="6" cy="16" r="2" fill="currentColor" />
              <circle cx="12" cy="16" r="2" fill="currentColor" />
              <circle cx="18" cy="16" r="2" fill="currentColor" />
            </svg>
          );

        case 'innings':
          return (
            <svg width={s} height={s} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={`inline-block shrink-0 ${className}`} aria-label={title || 'Innings'} role="img">
              {title && <title>{title}</title>}
              <path d="M4 7h12l-3-3" />
              <path d="M20 17H8l3 3" />
            </svg>
          );

        case 'target':
          return (
            <svg width={s} height={s} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={`inline-block shrink-0 ${className}`} aria-label={title || 'Target'} role="img">
              {title && <title>{title}</title>}
              <circle cx="12" cy="12" r="9" />
              <circle cx="12" cy="12" r="5" />
              <circle cx="12" cy="12" r="1.5" fill="currentColor" />
            </svg>
          );

        case 'toss':
          return (
            <svg width={s} height={s} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={`inline-block shrink-0 ${className}`} aria-label={title || 'Toss Coin'} role="img">
              {title && <title>{title}</title>}
              <circle cx="12" cy="12" r="8" />
              <path d="M12 8v8M9.5 10.5h5" />
            </svg>
          );

        case 'umpire':
          return (
            <svg width={s} height={s} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={`inline-block shrink-0 ${className}`} aria-label={title || 'Umpire'} role="img">
              {title && <title>{title}</title>}
              <path d="M4 10h16" />
              <path d="M7 10a5 5 0 0 1 10 0" />
              <path d="M8 14a4 4 0 0 0 8 0" />
              <path d="M6 21v-1a6 6 0 0 1 12 0v1" />
            </svg>
          );

        case 'scorecard':
          return (
            <svg width={s} height={s} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={`inline-block shrink-0 ${className}`} aria-label={title || 'Scorecard'} role="img">
              {title && <title>{title}</title>}
              <rect x="4" y="3" width="16" height="18" rx="2" />
              <path d="M8 8h8M8 12h8M8 16h5" />
            </svg>
          );

        case 'live':
          return (
            <span className={`inline-flex items-center justify-center shrink-0 ${className}`} aria-label={title || 'Live Match'}>
              <span className="w-2.5 h-2.5 rounded-full bg-red-500 live-dot ring-2 ring-red-500/35" />
            </span>
          );

        case 'trophy':
        case 'tournament':
        case 'result':
          return (
            <svg width={s} height={s} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={`inline-block shrink-0 ${className}`} aria-label={title || 'Trophy'} role="img">
              {title && <title>{title}</title>}
              <path d="M6 9H4.5a2.5 2.5 0 0 1 0-5H6" />
              <path d="M18 9h1.5a2.5 2.5 0 0 0 0-5H18" />
              <path d="M4 22h16" />
              <path d="M10 14.66V17c0 .55-.47.98-.97 1.21C7.85 18.75 7 20.24 7 22" />
              <path d="M14 14.66V17c0 .55.47.98.97 1.21C16.15 18.75 17 20.24 17 22" />
              <path d="M18 2H6v7a6 6 0 0 0 12 0V2Z" />
            </svg>
          );

        case 'player':
          return <Icon name="profile" size={s} className={className} title={title || 'Player'} />;

        case 'team':
          return <Icon name="players" size={s} className={className} title={title || 'Team'} />;

        case 'rankings':
          return (
            <svg width={s} height={s} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={`inline-block shrink-0 ${className}`} aria-label={title || 'Rankings'} role="img">
              {title && <title>{title}</title>}
              <path d="M8 21v-6H4v6h4Z" />
              <path d="M14 21V9h-4v12h4Z" />
              <path d="M20 21v-9h-4v9h4Z" />
            </svg>
          );

        case 'statistics':
          return <Icon name="statistics" size={s} className={className} title={title || 'Statistics'} />;

        case 'history':
          return <Icon name="history" size={s} className={className} title={title || 'Match History'} />;

        default:
          return <Icon name="info" size={s} className={className} title={title} />;
      }
    }

    function RoleIcon({ role, size = 16, className = '' }) {
      const iconKey =
        role === 'Bowler' ? 'bowling'
          : role === 'All-Rounder' ? 'allrounder'
          : role === 'Wicketkeeper' ? 'wicketkeeper'
          : 'batting';
      return <CricketIcon name={iconKey} size={size} className={className} title={role} />;
    }

    /* ============================================================================
       1. IMMUTABLE DEVELOPER OWNER, RBAC ROLES, THEMES & BILINGUAL DICTIONARY
       ============================================================================ */
    const DEVELOPER_OWNER = {
      name: 'Rana Asad Arshad',
      brand: 'Ajtech.dev',
      website: 'ranaasad-dev',
      websiteHref: 'https://ranaasad-dev.vercel.app',
      github: 'ajtech-dev17',
      githubHref: 'https://github.com/ajtech-dev17',
    };

    const ROLE_DEFINITIONS = {
      developer_owner: {
        label: 'Developer Owner',
        badge: 'bg-purple-600 text-white font-black',
        canManageSystem: true,
        canManageClub: true,
        canEditContent: true,
        canScore: true,
      },
      super_admin: {
        label: 'Super Admin',
        badge: 'bg-amber-400 text-stone-950 font-black',
        canManageSystem: false,
        canManageClub: true,
        canEditContent: true,
        canScore: true,
      },
      admin: {
        label: 'Club Admin',
        badge: 'bg-emerald-600 text-white font-black',
        canManageSystem: false,
        canManageClub: true,
        canEditContent: true,
        canScore: true,
      },
      editor: {
        label: 'Content Editor',
        badge: 'bg-sky-600 text-white font-black',
        canManageSystem: false,
        canManageClub: false,
        canEditContent: true,
        canScore: false,
      },
      scorekeeper: {
        label: 'Official Scorekeeper',
        badge: 'bg-rose-600 text-white font-black',
        canManageSystem: false,
        canManageClub: false,
        canEditContent: false,
        canScore: true,
      },
    };

    const THEME_PRESETS = [
      { id: 'haveli_espresso', name: 'Haveli Royal Espresso', primary: '#2C1208', secondary: '#EAB308', accent: '#9A3412' },
      { id: 'emerald_stadium', name: 'Floodlit Stadium Emerald', primary: '#064E3B', secondary: '#FACC15', accent: '#047857' },
      { id: 'royal_navy', name: 'Champions Midnight Navy', primary: '#0F172A', secondary: '#F59E0B', accent: '#1D4ED8' },
      { id: 'crimson_heritage', name: 'Multan Heritage Crimson', primary: '#450A0A', secondary: '#FBBF24', accent: '#991B1B' },
    ];

    const I18N = {
      en: {
        home: 'Home',
        team: 'Playing XI',
        roster: 'Full Squad',
        matches: 'Matches',
        live_score: 'Live Score',
        statistics: 'Statistics',
        records: 'Records',
        tournaments: 'Tournaments',
        news: 'News',
        gallery: 'Gallery',
        polls: 'Polls',
        sponsors: 'Sponsors',
        join: 'Join Club',
        contact: 'Contact',
        about: 'About',
        more: 'More',
        privacy: 'Privacy Policy',
        terms: 'Terms & Conditions',
        developedBy: 'Engineered by',
        congratsBadge: 'Official Match Result',
        congratsTitle: 'Congratulations!',
        congratsSubtitle: 'What a thrilling contest at Haveli Mitters Cricket Club!',
        playerOfMatchLabel: 'Player of the Match',
        shareResultBtn: 'Share Scorecard',
        closePopupBtn: 'Close Window',
        officialPortalBadge: 'Official Single-Club Portal • Est.',
        liveMatchCenterBtn: 'Live Match Center',
        playingXIBtn: 'Playing XI',
        allPlayersBtn: 'All Players',
        openDedicatedLive: 'Open Full Live Scoreboard',
        shareBtn: 'Share',
        registeredSquad: 'Registered Squad',
        playersUnit: 'Players',
        clubCareerRuns: 'Club Career Runs',
        clubCareerWickets: 'Club Career Wickets',
        winRate2026: 'Club Win Rate',
        upcoming: 'Upcoming Fixtures',
        allFixturesLink: 'All Fixtures',
        noUpcoming: 'No upcoming fixtures scheduled right now.',
        matchInfoBtn: 'Match Info',
        recentResults: 'Recent Results',
        allResultsLink: 'All Results',
        scorecardBtn: 'Scorecard',
        topPerformers: 'Club Top Performers',
        fullLeaderboard: 'Full Leaderboard',
        leadingRunScorers: 'Leading Career Run-Scorers',
        runsLabel: 'Runs',
        leadingWicketTakers: 'Leading Career Wicket-Takers',
        wicketsLabel: 'Wickets',
        latestClubNews: 'Latest Club News',
        allArticles: 'All Articles',
        readFullStory: 'Read Full Story',
        officialSponsorsTitle: 'Official Club Sponsors & Partners',
        viewAllLink: 'View All',
        joinCtaTitle: 'Want to Represent Haveli Mitters Cricket Club?',
        joinCtaDesc: 'Submit your official player trial registration online with your preferred unique jersey number and playing role.',
        applyTrialsBtn: 'Apply for Player Trials',
        officialMatchdayLineup: 'Official Matchday Lineup',
        captainBadge: 'Captain',
        permanentClubSquad: 'Permanent Club Squad',
        fullRosterTitle: 'Full Squad Roster',
        backToPlayingXI: 'Playing XI Board',
        searchPlaceholder: 'Search by name, jersey #, or city...',
        allRoles: 'All Playing Roles',
        roleBatsman: 'Batsman',
        roleBowler: 'Bowler',
        roleAllRounder: 'All-Rounder',
        roleWicketkeeper: 'Wicketkeeper',
        allLabel: 'All Squad',
        reserveLabel: 'Reserve Squad',
        viewProfile: 'View Full Profile',
        backToSquad: 'Back to Full Squad',
        clubCaptainBadge: 'Club Captain',
        overview: 'Overview',
        batting: 'Batting',
        bowling: 'Bowling',
        fielding: 'Fielding',
        matchHistory: 'Match History',
        playerBioTitle: 'Player Biography & Honours',
        homeClubLabel: 'Home Club',
        opponentXILabel: 'Visiting XI',
        matchesFixturesTitle: 'Matches & Fixtures',
        statusAll: 'All',
        statusLive: 'Live',
        statusUpcoming: 'Upcoming',
        statusCompleted: 'Completed',
        matchCenterBtn: 'Live Center',
        fullScorecardBtn: 'Full Scorecard',
        backToMatches: 'Back to All Matches',
        autoStatsBadge: 'Verified Club Career Metrics',
        clubCareerStatsTitle: 'Club Career Statistics Leaderboard',
        sortByRuns: 'Sort: Runs',
        sortByWickets: 'Sort: Wickets',
        sortByMatches: 'Sort: Matches',
        sortByCatches: 'Sort: Catches',
        top6RunScorers: 'Top 6 All-Time Run-Scorers Comparison',
        allTimeRecordsTitle: 'All-Time Club Records & Milestones',
        tournamentsTitle: 'Tournaments & Standings',
        viewStandingsBtn: 'View Points Table',
        newsTitle: 'Club News & Match Reports',
        galleryTitle: 'Stadium & Matchday Media Gallery',
        pollsTitle: 'Community Fan Polls',
        votingOpen: 'Voting Open',
        closedLabel: 'Poll Closed',
        sponsorsTitle: 'Official Sponsors & Partners',
        joinSubBadge: 'Official Player Trial Registration',
        joinTitlePrefix: 'Join',
        fullNameLabel: 'Player Full Name *',
        fatherNameLabel: "Father's / Guardian Name *",
        phoneInputLabel: 'Phone / WhatsApp Number *',
        emailInputLabel: 'Email Address',
        ageLabel: 'Age (Years) *',
        cityLabel: 'City / Area *',
        playingRoleLabel: 'Primary Playing Role *',
        preferredJerseyLabel: 'Preferred Unique Jersey # *',
        battingStyleLabel: 'Batting Style',
        bowlingStyleLabel: 'Bowling Style',
        prevClubLabel: 'Previous Club / Cricket Experience',
        shortBioLabel: 'Short Cricket Bio',
        submitAppBtn: 'Submit Official Trial Application',
        contactTitle: 'Contact Club Management',
        contactDesc: 'Send match challenges, tournament invitations, sponsorship inquiries, or general questions directly to club officials.',
        yourNameLabel: 'Your Full Name *',
        inquiryCategoryLabel: 'Inquiry Category',
        orgNameLabel: 'Club / Organization Name',
        subjectLabel: 'Subject *',
        messageLabel: 'Detailed Message *',
        sendMsgBtn: 'Send Official Inquiry',
      },
      ur: {
        home: 'ہوم',
        team: 'پلیئنگ الیون',
        roster: 'مکمل اسکواڈ',
        matches: 'میچز',
        live_score: 'لائیو اسکور',
        statistics: 'اعداد و شمار',
        records: 'ریکارڈز',
        tournaments: 'ٹورنامنٹس',
        news: 'خبریں',
        gallery: 'گیلری',
        polls: 'پولز',
        sponsors: 'اسپانسرز',
        join: 'کلب جوائن کریں',
        contact: 'رابطہ کریں',
        about: 'تعارف',
        more: 'مزید',
        privacy: 'پرائیویسی پالیسی',
        terms: 'شرائط و ضوابط',
        developedBy: 'تیار کردہ',
        congratsBadge: 'آفیشل میچ نتیجہ',
        congratsTitle: 'مبارکباد!',
        congratsSubtitle: 'حویلی مٹرز کرکٹ کلب کا ایک شاندار مقابلہ!',
        playerOfMatchLabel: 'مین آف دی میچ',
        shareResultBtn: 'اسکور کارڈ شیئر کریں',
        closePopupBtn: 'بند کریں',
        officialPortalBadge: 'آفیشل کرکٹ کلب پورٹل • قیام',
        liveMatchCenterBtn: 'لائیو میچ سینٹر',
        playingXIBtn: 'پلیئنگ الیون',
        allPlayersBtn: 'تمام کھلاڑی',
        openDedicatedLive: 'مکمل لائیو اسکور بورڈ دیکھیں',
        shareBtn: 'شیئر',
        registeredSquad: 'رجسٹرڈ اسکواڈ',
        playersUnit: 'کھلاڑی',
        clubCareerRuns: 'کلب کیریئر رنز',
        clubCareerWickets: 'کلب کیریئر وکٹیں',
        winRate2026: 'جیت کا تناسب',
        upcoming: 'آنے والے میچز',
        allFixturesLink: 'تمام میچز',
        noUpcoming: 'فی الحال کوئی آنے والا میچ شیڈول نہیں ہے۔',
        matchInfoBtn: 'میچ تفصیل',
        recentResults: 'حالیہ نتائج',
        allResultsLink: 'تمام نتائج',
        scorecardBtn: 'اسکور کارڈ',
        topPerformers: 'نمایاں کھلاڑی',
        fullLeaderboard: 'مکمل لیڈر بورڈ',
        leadingRunScorers: 'سب سے زیادہ رنز بنانے والے',
        runsLabel: 'رنز',
        leadingWicketTakers: 'سب سے زیادہ وکٹیں لینے والے',
        wicketsLabel: 'وکٹیں',
        latestClubNews: 'تازہ ترین کلب خبریں',
        allArticles: 'تمام خبریں',
        readFullStory: 'مکمل خبر پڑھیں',
        officialSponsorsTitle: 'آفیشل کلب اسپانسرز',
        viewAllLink: 'سب دیکھیں',
        joinCtaTitle: 'حویلی مٹرز کرکٹ کلب کی نمائندگی کرنا چاہتے ہیں؟',
        joinCtaDesc: 'اپنے منفرد جرسی نمبر اور کھیلنے کے کردار کے ساتھ آن لائن ٹرائلز کی درخواست جمع کروائیں۔',
        applyTrialsBtn: 'ٹرائلز کے لیے درخواست دیں',
        officialMatchdayLineup: 'آفیشل میچ ڈے لائن اپ',
        captainBadge: 'کپتان',
        permanentClubSquad: 'مستقل کلب اسکواڈ',
        fullRosterTitle: 'مکمل اسکواڈ فہرست',
        backToPlayingXI: 'پلیئنگ الیون بورڈ',
        searchPlaceholder: 'نام، جرسی نمبر یا شہر سے تلاش کریں...',
        allRoles: 'تمام کردار',
        roleBatsman: 'بلے باز',
        roleBowler: 'گیند باز',
        roleAllRounder: 'آل راؤنڈر',
        roleWicketkeeper: 'وکٹ کیپر',
        allLabel: 'مکمل اسکواڈ',
        reserveLabel: 'ریزرو اسکواڈ',
        viewProfile: 'مکمل پروفائل دیکھیں',
        backToSquad: 'مکمل اسکواڈ پر واپس',
        clubCaptainBadge: 'کلب کپتان',
        overview: 'جائزہ',
        batting: 'بیٹنگ',
        bowling: 'بولنگ',
        fielding: 'فیلڈنگ',
        matchHistory: 'میچ ہسٹری',
        playerBioTitle: 'کھلاڑی کا تعارف اور اعزازات',
        homeClubLabel: 'ہوم کلب',
        opponentXILabel: 'مہمان ٹیم',
        matchesFixturesTitle: 'میچز اور شیڈول',
        statusAll: 'تمام',
        statusLive: 'لائیو',
        statusUpcoming: 'آنے والے',
        statusCompleted: 'مکمل',
        matchCenterBtn: 'لائیو سینٹر',
        fullScorecardBtn: 'مکمل اسکور کارڈ',
        backToMatches: 'تمام میچز پر واپس',
        autoStatsBadge: 'مصدقہ کیریئر اعداد و شمار',
        clubCareerStatsTitle: 'کلب کیریئر اعداد و شمار',
        sortByRuns: 'ترتیب: رنز',
        sortByWickets: 'ترتیب: وکٹیں',
        sortByMatches: 'ترتیب: میچز',
        sortByCatches: 'ترتیب: کیچز',
        top6RunScorers: 'ٹاپ 6 رنز بنانے والے کھلاڑی',
        allTimeRecordsTitle: 'آل ٹائم کلب ریکارڈز',
        tournamentsTitle: 'ٹورنامنٹس اور پوائنٹس ٹیبل',
        viewStandingsBtn: 'پوائنٹس ٹیبل دیکھیں',
        newsTitle: 'کلب خبریں اور میچ رپورٹس',
        galleryTitle: 'اسٹیڈیم اور میچ ڈے گیلری',
        pollsTitle: 'فین پولز',
        votingOpen: 'ووٹنگ جاری ہے',
        closedLabel: 'پول بند',
        sponsorsTitle: 'آفیشل اسپانسرز',
        joinSubBadge: 'آفیشل پلیئر ٹرائل رجسٹریشن',
        joinTitlePrefix: 'شامل ہوں:',
        fullNameLabel: 'کھلاڑی کا مکمل نام *',
        fatherNameLabel: 'والد کا نام *',
        phoneInputLabel: 'فون / واٹس ایپ نمبر *',
        emailInputLabel: 'ای میل ایڈریس',
        ageLabel: 'عمر (سال) *',
        cityLabel: 'شہر / علاقہ *',
        playingRoleLabel: 'کھیلنے کا کردار *',
        preferredJerseyLabel: 'پسندیدہ منفرد جرسی نمبر *',
        battingStyleLabel: 'بیٹنگ انداز',
        bowlingStyleLabel: 'بولنگ انداز',
        prevClubLabel: 'سابقہ کلب / تجربہ',
        shortBioLabel: 'مختصر کرکٹ تعارف',
        submitAppBtn: 'ٹرائل درخواست جمع کروائیں',
        contactTitle: 'کلب انتظامیہ سے رابطہ کریں',
        contactDesc: 'دوستانہ میچ چیلنج، ٹورنامنٹ دعوت نامہ یا اسپانسرشپ کے لیے پیغام بھیجیں۔',
        yourNameLabel: 'آپ کا مکمل نام *',
        inquiryCategoryLabel: 'پیغام کی قسم',
        orgNameLabel: 'کلب / ادارے کا نام',
        subjectLabel: 'موضوع *',
        messageLabel: 'تفصیلی پیغام *',
        sendMsgBtn: 'پیغام بھیجیں',
      },
    };

    function legalBallsToOvers(balls) {
      const b = Math.max(0, Number(balls) || 0);
      return `${Math.floor(b / 6)}.${b % 6}`;
    }

    function translateStatus(lang, status) {
      if (lang !== 'ur') return status;
      if (status === 'Live') return 'براہ راست';
      if (status === 'Upcoming') return 'آنے والا میچ';
      if (status === 'Completed') return 'مکمل';
      return status;
    }

    function translateRole(lang, role) {
      if (lang !== 'ur') return role;
      if (role === 'Batsman') return 'بلے باز';
      if (role === 'Bowler') return 'گیند باز';
      if (role === 'All-Rounder') return 'آل راؤنڈر';
      if (role === 'Wicketkeeper') return 'وکٹ کیپر';
      return role;
    }

    /* ============================================================================
       2. CENTRAL AUTHORITATIVE CRICKET MATCH ENGINE (MCC LAWS & ICC CONDITIONS)
       ============================================================================ */
    const FORMAT_PRESETS = {
      T20: {
        key: 'T20', label: 'T20 (20 Overs)', defaultOvers: 20, totalInnings: 2, playersPerSide: 11,
        powerplayOvers: 6, maxOversPerBowler: 4, freeHitOnNoBall: true, superOverEnabled: true,
        allowDeclaration: false, allowFollowOn: false, followOnMargin: 0, maxDays: 1,
        ruleSource: 'ICC T20I Playing Conditions / MCC Laws of Cricket',
      },
      T10: {
        key: 'T10', label: 'T10 (10 Overs)', defaultOvers: 10, totalInnings: 2, playersPerSide: 11,
        powerplayOvers: 2, maxOversPerBowler: 2, freeHitOnNoBall: true, superOverEnabled: true,
        allowDeclaration: false, allowFollowOn: false, followOnMargin: 0, maxDays: 1,
        ruleSource: 'T10 Competition Playing Conditions / MCC Laws',
      },
      ODI: {
        key: 'ODI', label: 'ODI (50 Overs)', defaultOvers: 50, totalInnings: 2, playersPerSide: 11,
        powerplayOvers: 10, maxOversPerBowler: 10, freeHitOnNoBall: true, superOverEnabled: true,
        allowDeclaration: false, allowFollowOn: false, followOnMargin: 0, maxDays: 1,
        ruleSource: 'ICC ODI Playing Conditions / MCC Laws of Cricket',
      },
      TEST: {
        key: 'TEST', label: 'Test Match (4 Innings / 5 Days)', defaultOvers: 90, totalInnings: 4, playersPerSide: 11,
        powerplayOvers: 0, maxOversPerBowler: 0, freeHitOnNoBall: false, superOverEnabled: false,
        allowDeclaration: true, allowFollowOn: true, followOnMargin: 200, maxDays: 5,
        ruleSource: 'ICC Test Match Playing Conditions / MCC Laws of Cricket',
      },
      FIRST_CLASS: {
        key: 'FIRST_CLASS', label: 'First-Class / Multi-Day (3-4 Days)', defaultOvers: 90, totalInnings: 4, playersPerSide: 11,
        powerplayOvers: 0, maxOversPerBowler: 0, freeHitOnNoBall: false, superOverEnabled: false,
        allowDeclaration: true, allowFollowOn: true, followOnMargin: 150, maxDays: 4,
        ruleSource: 'MCC Laws of Cricket (Multi-Day Competition)',
      },
      CUSTOM: {
        key: 'CUSTOM', label: 'Custom Local Format (5–50+ Ov)', defaultOvers: 20, totalInnings: 2, playersPerSide: 11,
        powerplayOvers: 4, maxOversPerBowler: 4, freeHitOnNoBall: true, superOverEnabled: true,
        allowDeclaration: false, allowFollowOn: false, followOnMargin: 0, maxDays: 1,
        ruleSource: 'Haveli Mitters Local Tournament Rules / MCC Laws',
      },
    };

    const DISMISSAL_TYPES = [
      { value: 'Caught', label: 'Caught', bowlerCredit: true },
      { value: 'Bowled', label: 'Bowled', bowlerCredit: true },
      { value: 'LBW', label: 'LBW', bowlerCredit: true },
      { value: 'Caught & Bowled', label: 'Caught & Bowled', bowlerCredit: true },
      { value: 'Stumped', label: 'Stumped', bowlerCredit: true },
      { value: 'Hit Wicket', label: 'Hit Wicket', bowlerCredit: true },
      { value: 'Run Out', label: 'Run Out', bowlerCredit: false },
      { value: 'Obstructing the Field', label: 'Obstructing the Field', bowlerCredit: false },
      { value: 'Hit Ball Twice', label: 'Hit the Ball Twice', bowlerCredit: false },
      { value: 'Timed Out', label: 'Timed Out', bowlerCredit: false },
      { value: 'Retired Out', label: 'Retired Out', bowlerCredit: false },
    ];

    function getMatchRulesConfig(match) {
      const preset = FORMAT_PRESETS[match?.format] || FORMAT_PRESETS.T20;
      const isMultiDay = match?.format === 'TEST' || match?.format === 'FIRST_CLASS';
      const maxOvers = isMultiDay
        ? (Number(match?.maxOvers) || 450)
        : Math.max(1, Number(match?.maxOvers) || preset.defaultOvers);
      const playersPerSide = Math.max(2, Math.min(11, Number(match?.playersPerSide) || preset.playersPerSide));
      const totalInnings = isMultiDay ? (Number(match?.totalInnings) || 4) : 2;
      const maxWickets = playersPerSide - 1;
      const maxLegalBalls = isMultiDay ? 999999 : maxOvers * 6;
      const powerplayOvers = match?.powerplayOvers !== undefined ? Number(match.powerplayOvers) : preset.powerplayOvers;
      const maxOversPerBowler = isMultiDay
        ? 0
        : (match?.maxOversPerBowler !== undefined && Number(match.maxOversPerBowler) >= 0
            ? Number(match.maxOversPerBowler)
            : Math.max(1, Math.ceil(maxOvers / 5)));
      const freeHitOnNoBall = match?.freeHitOnNoBall !== undefined ? Boolean(match.freeHitOnNoBall) : preset.freeHitOnNoBall;
      const superOverEnabled = match?.superOverEnabled !== undefined ? Boolean(match.superOverEnabled) : preset.superOverEnabled;
      const allowDeclaration = isMultiDay || Boolean(match?.allowDeclaration);
      const allowFollowOn = isMultiDay || Boolean(match?.allowFollowOn);
      const followOnMargin = Number(match?.followOnMargin) || preset.followOnMargin || 200;
      const ruleSource = match?.ruleSource || preset.ruleSource;

      return {
        preset, isMultiDay, maxOvers, playersPerSide, totalInnings, maxWickets,
        maxLegalBalls, powerplayOvers, maxOversPerBowler, freeHitOnNoBall,
        superOverEnabled, allowDeclaration, allowFollowOn, followOnMargin, ruleSource,
      };
    }

    function createEmptyInnings(inningsNumber, battingTeam) {
      return {
        inningsNumber,
        battingTeam,
        runs: 0,
        wickets: 0,
        legalBalls: 0,
        declared: false,
        forfeited: false,
        completed: false,
        extras: { wides: 0, noBalls: 0, byes: 0, legByes: 0, penalty: 0 },
        batting: [],
        bowling: [],
        fallOfWickets: [],
      };
    }

    function ensureMatchStructuredInnings(match) {
      if (!Array.isArray(match.allInnings) || match.allInnings.length === 0) {
        const inn1Team = match.currentInnings === 1
          ? match.battingTeam
          : (match.battingTeam === 'club' ? 'opponent' : 'club');
        const inn2Team = inn1Team === 'club' ? 'opponent' : 'club';
        const inn1Source = inn1Team === 'club' ? match.clubInnings : match.opponentInnings;
        const inn2Source = inn2Team === 'club' ? match.clubInnings : match.opponentInnings;

        match.allInnings = [
          {
            ...createEmptyInnings(1, inn1Team),
            ...inn1Source,
            inningsNumber: 1,
            battingTeam: inn1Team,
            extras: { penalty: 0, ...(inn1Source?.extras || {}) },
            fallOfWickets: inn1Source?.fallOfWickets || [],
            completed: match.currentInnings > 1 || match.status === 'Completed',
          },
        ];
        if (match.currentInnings >= 2 || (inn2Source && (inn2Source.runs > 0 || inn2Source.legalBalls > 0 || inn2Source.wickets > 0))) {
          match.allInnings.push({
            ...createEmptyInnings(2, inn2Team),
            ...inn2Source,
            inningsNumber: 2,
            battingTeam: inn2Team,
            extras: { penalty: 0, ...(inn2Source?.extras || {}) },
            fallOfWickets: inn2Source?.fallOfWickets || [],
            completed: match.status === 'Completed',
          });
        }
      }
      return match.allInnings;
    }

    function syncLegacyInningsFromAll(match) {
      const all = ensureMatchStructuredInnings(match);
      const clubInns = all.filter((i) => i.battingTeam === 'club');
      const oppInns = all.filter((i) => i.battingTeam === 'opponent');

      const latestClub = clubInns[clubInns.length - 1] || match.clubInnings || createEmptyInnings(1, 'club');
      const latestOpp = oppInns[oppInns.length - 1] || match.opponentInnings || createEmptyInnings(2, 'opponent');

      const totalClubRuns = clubInns.reduce((s, i) => s + (Number(i.runs) || 0), 0);
      const totalOppRuns = oppInns.reduce((s, i) => s + (Number(i.runs) || 0), 0);

      match.clubInnings = {
        ...latestClub,
        runs: latestClub.runs,
        totalMatchRuns: totalClubRuns,
      };
      match.opponentInnings = {
        ...latestOpp,
        runs: latestOpp.runs,
        totalMatchRuns: totalOppRuns,
      };
    }

    function getPowerplayStatus(match, legalBalls) {
      const rules = getMatchRulesConfig(match);
      if (rules.isMultiDay || !rules.powerplayOvers || rules.powerplayOvers <= 0) {
        return { active: false, label: 'Standard Fielding' };
      }
      const currentOverNum = Math.floor((Number(legalBalls) || 0) / 6) + 1;
      if (currentOverNum <= rules.powerplayOvers) {
        return { active: true, label: `P1 Powerplay (Ov 1–${rules.powerplayOvers} • Max 2 Outside)` };
      }
      return { active: false, label: `Post-Powerplay (Max 4–5 Outside)` };
    }

    function getCurrentPartnership(inn) {
      if (!inn) return { runs: 0, balls: 0 };
      const fow = inn.fallOfWickets || [];
      const lastWicketRuns = fow.length > 0 ? fow[fow.length - 1].runs : 0;
      const lastWicketBalls = fow.length > 0 ? (fow[fow.length - 1].legalBalls || 0) : 0;
      return {
        runs: Math.max(0, (Number(inn.runs) || 0) - lastWicketRuns),
        balls: Math.max(0, (Number(inn.legalBalls) || 0) - lastWicketBalls),
      };
    }

    function findJerseyOwner(players, jerseyNumber, excludePlayerId = null) {
      const num = Number(jerseyNumber);
      if (!num || num <= 0) return null;
      return (players || []).find(
        (p) => Number(p.jerseyNumber) === num && (!excludePlayerId || p.id !== excludePlayerId)
      ) || null;
    }

    function getNextAvailableJersey(players) {
      const used = new Set((players || []).map((p) => Number(p.jerseyNumber)));
      for (let i = 1; i <= 999; i += 1) {
        if (!used.has(i)) return i;
      }
      return 99;
    }

    function handleImageUpload(file, callback, maxDim = 480) {
      if (!file) return;
      const reader = new FileReader();
      reader.onload = (ev) => {
        const img = new Image();
        img.onload = () => {
          const scale = Math.min(1, maxDim / Math.max(img.width, img.height));
          const canvas = document.createElement('canvas');
          canvas.width = Math.round(img.width * scale);
          canvas.height = Math.round(img.height * scale);
          const ctx = canvas.getContext('2d');
          ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
          callback(canvas.toDataURL('image/webp', 0.85));
        };
        img.src = ev.target.result;
      };
      reader.readAsDataURL(file);
    }

    function computePlayerRates(st) {
      const s = st || {};
      const dismissals = Math.max(0, (Number(s.innings) || 0) - (Number(s.notOuts) || 0));
      const batAvg = dismissals ? ((Number(s.runs) || 0) / dismissals).toFixed(2) : '—';
      const batSr = Number(s.ballsFaced) > 0 ? (((Number(s.runs) || 0) / Number(s.ballsFaced)) * 100).toFixed(1) : '0.0';
      const oversNum = Number(s.oversBowled) || 0;
      const wholeOvers = Math.floor(oversNum);
      const remBalls = Math.round((oversNum - wholeOvers) * 10);
      const totalOversFloat = wholeOvers + remBalls / 6;
      const bowlEcon = totalOversFloat > 0 ? ((Number(s.runsConceded) || 0) / totalOversFloat).toFixed(2) : '0.00';
      const bowlAvg = Number(s.wickets) > 0 ? ((Number(s.runsConceded) || 0) / Number(s.wickets)).toFixed(2) : '—';
      const bestBowling = Number(s.bestWickets) > 0 ? `${s.bestWickets}/${s.bestRuns}` : '—';
      return { batAvg, batSr, bowlEcon, bowlAvg, bestBowling };
    }

    function getPlayerPotmMatches(player, matches) {
      if (!player) return [];
      return (matches || []).filter((m) => m.status === 'Completed' && m.playerOfMatchId === player.id);
    }

    function extractYouTubeEmbedUrl(rawUrl) {
      if (!rawUrl || !rawUrl.trim()) return '';
      const regExp = /(?:youtube\.com\/(?:watch\?v=|embed\/|live\/|shorts\/)|youtu\.be\/)([a-zA-Z0-9_-]{11})/;
      const match = rawUrl.trim().match(regExp);
      return match && match[1] ? `https://www.youtube.com/embed/${match[1]}` : '';
    }

    /* ============================================================================
       4. SHARED VISUAL & GRAPHICS COMPONENTS (CREST, AVATARS, MODALS)
       ============================================================================ */
    function ClubLogo({ logoUrl, size = 48, className = '' }) {
      if (logoUrl) {
        return (
          <img
            src={logoUrl}
            alt="Haveli Mitters Crest"
            style={{ width: size, height: size }}
            className={`hm-emblem shrink-0 ${className}`}
          />
        );
      }
      return null;
    }

    function PlayerAvatar({ player, size = 'md' }) {
      const initials = (player?.fullName || 'HM').split(' ').slice(0, 2).map((w) => w[0]).join('').toUpperCase();
      const dimClass =
        size === 'xs' ? 'w-8 h-8 text-xs rounded-xl'
          : size === 'sm' ? 'w-11 h-11 text-sm rounded-2xl'
          : size === 'lg' ? 'w-20 h-20 text-2xl rounded-3xl'
          : 'w-14 h-14 text-base rounded-2xl';
      if (player?.photoUrl) {
        return <img src={player.photoUrl} alt={player.fullName} className={`${dimClass} object-cover border-2 border-[var(--hm-secondary)]/60 shadow-md shrink-0`} />;
      }
      return (
        <div style={{ backgroundColor: 'var(--hm-primary)' }} className={`${dimClass} text-amber-200 font-black flex items-center justify-center border border-[var(--hm-secondary)]/45 shadow-sm shrink-0`}>
          {initials}
        </div>
      );
    }

    function AdminModal({ open, title, subtitle, onClose, children, maxWidth = 'max-w-2xl' }) {
      useEffect(() => {
        if (!open) return;
        const prev = document.body.style.overflow;
        document.body.style.overflow = 'hidden';
        const onKey = (e) => { if (e.key === 'Escape') onClose(); };
        window.addEventListener('keydown', onKey);
        return () => {
          document.body.style.overflow = prev;
          window.removeEventListener('keydown', onKey);
        };
      }, [open, onClose]);

      if (!open) return null;
      return (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-5 bg-black/75 backdrop-blur-sm">
          <div className={`w-full ${maxWidth} max-h-[90vh] flex flex-col rounded-3xl bg-white dark:bg-[#19110C] border border-stone-200 dark:border-amber-500/30 shadow-2xl overflow-hidden`}>
            <div className="sticky top-0 z-10 px-5 py-4 border-b border-stone-200 dark:border-stone-800 flex items-center justify-between gap-3 bg-[#FAF6F0] dark:bg-[#120B07]">
              <div className="min-w-0">
                <h3 className="font-black text-base sm:text-lg text-[#18110C] dark:text-[#F8F4EF] truncate">{title}</h3>
                {subtitle && <p className="text-xs text-stone-500 truncate">{subtitle}</p>}
              </div>
              <button
                type="button"
                onClick={onClose}
                aria-label="Close"
                className="w-9 h-9 rounded-xl bg-stone-200/80 dark:bg-stone-800 text-stone-700 dark:text-stone-200 flex items-center justify-center hover:bg-red-600 hover:text-white transition shrink-0"
              >
                <Icon name="close" size={18} />
              </button>
            </div>
            <div className="p-5 overflow-y-auto space-y-4">{children}</div>
          </div>
        </div>
      );
    }

    function EdgeDockScrollControls({ hidden = false }) {
      const [docked, setDocked] = useState(() => window.innerWidth < 768);
      if (hidden) return null;
      return (
        <div className="fixed right-3 bottom-16 sm:bottom-4 z-40 flex items-center gap-1 rounded-full bg-[#1C0B04]/90 backdrop-blur-md text-amber-200 border border-amber-400/35 p-1 shadow-xl">
          {!docked && (
            <>
              <button
                type="button"
                onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
                title="Scroll to Top"
                aria-label="Scroll to Top"
                className="w-8 h-8 rounded-full hover:bg-white/15 flex items-center justify-center"
              >
                <Icon name="arrowUp" size={16} />
              </button>
              <button
                type="button"
                onClick={() => window.scrollTo({ top: document.documentElement.scrollHeight, behavior: 'smooth' })}
                title="Scroll to Bottom"
                aria-label="Scroll to Bottom"
                className="w-8 h-8 rounded-full hover:bg-white/15 flex items-center justify-center"
              >
                <Icon name="arrowDown" size={16} />
              </button>
            </>
          )}
          <button
            type="button"
            onClick={() => setDocked((d) => !d)}
            title={docked ? 'Expand Scroll Controls' : 'Collapse Scroll Controls'}
            aria-label={docked ? 'Expand Scroll Controls' : 'Collapse Scroll Controls'}
            className="w-7 h-7 rounded-full bg-amber-400/20 hover:bg-amber-400/35 flex items-center justify-center"
          >
            <Icon name={docked ? 'chevronLeft' : 'chevronRight'} size={14} />
          </button>
        </div>
      );
    }

    function MatchCelebrationModal({ match, state, lang = 'en', onClose, onShare }) {
      if (!match) return null;
      const potm = state.players.find((p) => p.id === match.playerOfMatchId) || state.players[0];
      return (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm">
          <div className="celebration-pop w-full max-w-md rounded-3xl stadium-grid pitch-stripes text-white border-2 border-amber-400 p-6 sm:p-7 text-center shadow-2xl space-y-4">
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-amber-400 text-stone-950 font-black text-[10px] uppercase tracking-wider">
              <CricketIcon name="trophy" size={13} />
              <span>{I18N[lang].congratsBadge}</span>
            </div>
            <div className="w-16 h-16 mx-auto rounded-2xl bg-amber-400/20 border-2 border-amber-400/60 text-amber-300 flex items-center justify-center shadow-lg">
              <CricketIcon name="trophy" size={34} />
            </div>
            <h2 className="text-2xl sm:text-3xl font-black text-amber-300">{I18N[lang].congratsTitle}</h2>
            <p className="text-xs text-amber-100/90">{I18N[lang].congratsSubtitle}</p>
            <div className="p-4 rounded-2xl bg-black/35 border border-amber-400/35 space-y-2">
              <div className="text-xs font-bold text-amber-200">{match.title}</div>
              <div className="text-sm font-black">
                {state.clubSettings.shortName} ({match.clubInnings.runs}/{match.clubInnings.wickets}) vs {match.opponentName} ({match.opponentInnings.runs}/{match.opponentInnings.wickets})
              </div>
              <div className="text-sm font-black text-emerald-300 pt-1">{match.resultSummary}</div>
            </div>
            {potm && (
              <div className="p-3 rounded-2xl bg-white/10 flex items-center justify-center gap-3 text-left">
                <PlayerAvatar player={potm} size="sm" />
                <div>
                  <div className="text-[10px] font-black uppercase text-amber-300 inline-flex items-center gap-1">
                    <Icon name="star" size={11} />
                    <span>{I18N[lang].playerOfMatchLabel}</span>
                  </div>
                  <div className="font-black text-sm">{lang === 'ur' ? potm.fullNameUr : potm.fullName}</div>
                </div>
              </div>
            )}
            <div className="flex flex-col sm:flex-row gap-2 pt-2">
              <button
                type="button"
                onClick={() => { onClose(); onShare(match); }}
                style={{ backgroundColor: 'var(--hm-secondary)' }}
                className="flex-1 py-3 rounded-2xl text-stone-950 font-black text-xs shadow inline-flex items-center justify-center gap-1.5"
              >
                <Icon name="share" size={15} />
                <span>{I18N[lang].shareResultBtn}</span>
              </button>
              <button type="button" onClick={onClose} className="flex-1 py-3 rounded-2xl bg-white/15 hover:bg-white/25 text-white font-black text-xs border border-white/25">
                {I18N[lang].closePopupBtn}
              </button>
            </div>
          </div>
        </div>
      );
    }

    function ScorecardShareModal({ match, state, onClose, onToast }) {
      if (!match) return null;
      const summaryText = `${state.clubSettings.clubName}\n${match.title}\n• ${state.clubSettings.shortName}: ${match.clubInnings.runs}/${match.clubInnings.wickets} (${legalBallsToOvers(match.clubInnings.legalBalls)} ov)\n• ${match.opponentName}: ${match.opponentInnings.runs}/${match.opponentInnings.wickets} (${legalBallsToOvers(match.opponentInnings.legalBalls)} ov)\nResult: ${match.resultSummary}`;

      const copyText = (txt, label) => {
        const ta = document.createElement('textarea');
        ta.value = txt;
        document.body.appendChild(ta);
        ta.select();
        document.execCommand('copy');
        document.body.removeChild(ta);
        onToast(`${label} copied to clipboard!`);
      };

      const downloadPng = () => {
        const canvas = document.createElement('canvas');
        canvas.width = 960;
        canvas.height = 540;
        const ctx = canvas.getContext('2d');
        const grad = ctx.createLinearGradient(0, 0, 960, 540);
        grad.addColorStop(0, '#170803');
        grad.addColorStop(0.5, '#2C1208');
        grad.addColorStop(1, '#170803');
        ctx.fillStyle = grad;
        ctx.fillRect(0, 0, 960, 540);
        ctx.strokeStyle = '#EAB308';
        ctx.lineWidth = 6;
        ctx.strokeRect(24, 24, 912, 492);
        ctx.fillStyle = '#EAB308';
        ctx.font = 'bold 22px Inter, sans-serif';
        ctx.fillText(state.clubSettings.clubName.toUpperCase(), 54, 78);
        ctx.fillStyle = '#FFFFFF';
        ctx.font = '900 32px Inter, sans-serif';
        ctx.fillText(match.title, 54, 128);
        ctx.fillStyle = '#FDE68A';
        ctx.font = 'bold 26px Inter, sans-serif';
        ctx.fillText(`${state.clubSettings.shortName}: ${match.clubInnings.runs}/${match.clubInnings.wickets} (${legalBallsToOvers(match.clubInnings.legalBalls)} ov)`, 54, 215);
        ctx.fillText(`${match.opponentName}: ${match.opponentInnings.runs}/${match.opponentInnings.wickets} (${legalBallsToOvers(match.opponentInnings.legalBalls)} ov)`, 54, 275);
        ctx.fillStyle = '#34D399';
        ctx.font = '900 28px Inter, sans-serif';
        ctx.fillText(match.resultSummary || match.status, 54, 365);
        ctx.fillStyle = '#D6D3D1';
        ctx.font = '600 18px Inter, sans-serif';
        ctx.fillText(`${match.venue} • ${match.date}`, 54, 465);
        const link = document.createElement('a');
        link.download = `Haveli-Mitters-${match.id}-Scorecard.png`;
        link.href = canvas.toDataURL('image/png');
        link.click();
        onToast('Scorecard PNG image downloaded!');
      };

      return (
        <AdminModal open={Boolean(match)} title="Share Match Scorecard" subtitle={match.title} onClose={onClose} maxWidth="max-w-lg">
          <div className="p-4 rounded-2xl stadium-grid text-white border border-amber-400/40 space-y-2 text-xs">
            <div className="font-black text-amber-300">{state.clubSettings.clubName}</div>
            <div className="font-black text-base">{state.clubSettings.shortName} ({match.clubInnings.runs}/{match.clubInnings.wickets}) vs {match.opponentName} ({match.opponentInnings.runs}/{match.opponentInnings.wickets})</div>
            <div className="text-emerald-300 font-bold">{match.resultSummary}</div>
          </div>
          <div className="grid grid-cols-2 gap-2.5 text-xs font-black">
            <a href={`https://wa.me/?text=${encodeURIComponent(summaryText)}`} target="_blank" rel="noreferrer" className="py-3 px-4 rounded-2xl bg-emerald-600 text-white text-center shadow hover:opacity-95 inline-flex items-center justify-center gap-1.5">
              <Icon name="message" size={15} />
              <span>Share on WhatsApp</span>
            </a>
            <button type="button" onClick={downloadPng} style={{ backgroundColor: 'var(--hm-secondary)' }} className="py-3 px-4 rounded-2xl text-stone-950 shadow inline-flex items-center justify-center gap-1.5">
              <Icon name="download" size={15} />
              <span>Download PNG Card</span>
            </button>
            <button type="button" onClick={() => copyText(summaryText, 'Match scorecard summary')} className="py-3 px-4 rounded-2xl bg-stone-200 dark:bg-stone-800 inline-flex items-center justify-center gap-1.5">
              <Icon name="copy" size={15} />
              <span>Copy Scorecard Text</span>
            </button>
            <button type="button" onClick={() => copyText(window.location.href, 'Direct match link')} className="py-3 px-4 rounded-2xl bg-stone-200 dark:bg-stone-800 inline-flex items-center justify-center gap-1.5">
              <Icon name="link" size={15} />
              <span>Copy Direct Link</span>
            </button>
          </div>
        </AdminModal>
      );
    }

    function PlayerIdCardModal({ player, state, onClose, onToast }) {
      if (!player) return null;
      const clubIdCode = `HMCC-${player.joinedYear || '2026'}-${String(player.jerseyNumber).padStart(3, '0')}`;
      const potmMatches = getPlayerPotmMatches(player, state.matches);
      const totalPotm = Math.max(Number(player.historicalBaseStats?.potm) || 0, potmMatches.length);

      const downloadPlayerCardPng = () => {
        const canvas = document.createElement('canvas');
        canvas.width = 640;
        canvas.height = 920;
        const ctx = canvas.getContext('2d');
        const grad = ctx.createLinearGradient(0, 0, 640, 920);
        grad.addColorStop(0, '#170803');
        grad.addColorStop(0.5, '#2C1208');
        grad.addColorStop(1, '#170803');
        ctx.fillStyle = grad;
        ctx.fillRect(0, 0, 640, 920);
        ctx.strokeStyle = '#EAB308';
        ctx.lineWidth = 8;
        ctx.strokeRect(24, 24, 592, 872);
        ctx.fillStyle = '#EAB308';
        ctx.font = '900 24px Inter, sans-serif';
        ctx.fillText(state.clubSettings.clubName.toUpperCase(), 52, 84);
        ctx.font = 'bold 16px Inter, sans-serif';
        ctx.fillStyle = '#FDE68A';
        ctx.fillText(`OFFICIAL REGISTERED PLAYER ID: ${clubIdCode}`, 52, 114);
        ctx.fillStyle = '#EAB308';
        ctx.font = '900 68px Inter, sans-serif';
        ctx.fillText(`#${player.jerseyNumber}`, 52, 210);
        ctx.fillStyle = '#FFFFFF';
        ctx.font = '900 36px Inter, sans-serif';
        ctx.fillText(player.fullName, 52, 275);
        ctx.fillStyle = '#FBBF24';
        ctx.font = 'bold 22px Inter, sans-serif';
        ctx.fillText(`${player.role.toUpperCase()}${player.isCaptain ? ' • CLUB CAPTAIN' : ''}`, 52, 315);
        ctx.fillStyle = '#E7E5E4';
        ctx.font = '600 20px Inter, sans-serif';
        ctx.fillText(`Batting: ${player.battingStyle}`, 52, 390);
        ctx.fillText(`Bowling: ${player.bowlingStyle || '—'}`, 52, 430);
        ctx.fillText(`Home City: ${player.city || 'Kot Radha Kishan'}`, 52, 470);
        ctx.fillText(`Squad Status: ${player.isPlayingXI ? 'Official Playing XI' : 'Registered Squad'}`, 52, 510);
        ctx.fillStyle = 'rgba(0,0,0,0.4)';
        ctx.fillRect(52, 560, 536, 150);
        ctx.fillStyle = '#FBBF24';
        ctx.font = '900 26px Inter, sans-serif';
        ctx.fillText(`Matches: ${player.historicalBaseStats.matches}   |   Runs: ${player.historicalBaseStats.runs}`, 76, 618);
        ctx.fillText(`Wickets: ${player.historicalBaseStats.wickets}   |   POTM Awards: ${totalPotm}`, 76, 672);
        ctx.fillStyle = '#A8A29E';
        ctx.font = '600 16px Inter, sans-serif';
        ctx.fillText(`Verified by ${state.clubSettings.shortName} Selection Committee`, 52, 830);
        ctx.fillText(`Home Ground: ${state.clubSettings.homeGround}`, 52, 858);
        const link = document.createElement('a');
        link.download = `${player.fullName.replace(/\s+/g, '-')}-Player-ID.png`;
        link.href = canvas.toDataURL('image/png');
        link.click();
        onToast('Official Player ID Card PNG downloaded!');
      };

      return (
        <AdminModal open={Boolean(player)} title="Official Club Player ID Card" subtitle={clubIdCode} onClose={onClose} maxWidth="max-w-md">
          <div className="rounded-3xl stadium-grid pitch-stripes text-white p-6 border-2 border-amber-400 shadow-2xl space-y-4">
            <div className="flex items-center justify-between border-b border-white/15 pb-3">
              <div className="flex items-center gap-2.5">
                <ClubLogo logoUrl={state.clubSettings.logoUrl} size={40} />
                <div>
                  <div className="font-black text-xs text-amber-300 uppercase">{state.clubSettings.shortName}</div>
                  <div className="text-[10px] text-amber-100/80 font-bold">{clubIdCode}</div>
                </div>
              </div>
              <span className="px-3 py-1 rounded-xl bg-amber-400 text-stone-950 font-black text-sm">#{player.jerseyNumber}</span>
            </div>
            <div className="flex items-center gap-4">
              <PlayerAvatar player={player} size="lg" />
              <div className="min-w-0">
                <h3 className="text-xl font-black truncate">{player.fullName}</h3>
                <div className="text-xs font-bold text-amber-300 inline-flex items-center gap-1.5 mt-0.5">
                  <RoleIcon role={player.role} size={14} /> {player.role} {player.isCaptain ? '• Captain' : ''}
                </div>
                <div className="text-[11px] text-amber-100/80 mt-1">{player.city} • Joined {player.joinedYear}</div>
              </div>
            </div>
            <div className="grid grid-cols-2 gap-2 p-3 rounded-2xl bg-black/35 border border-white/15 text-[11px]">
              <div><span className="text-amber-200/75">Batting:</span> <strong>{player.battingStyle}</strong></div>
              <div><span className="text-amber-200/75">Bowling:</span> <strong>{player.bowlingStyle || '—'}</strong></div>
              <div><span className="text-amber-200/75">Career Runs:</span> <strong>{player.historicalBaseStats.runs}</strong></div>
              <div className="inline-flex items-center gap-1"><span className="text-amber-200/75">POTM Awards:</span> <Icon name="star" size={12} className="text-amber-300" /> <strong>{totalPotm}</strong></div>
            </div>
          </div>
          <button
            type="button"
            onClick={downloadPlayerCardPng}
            style={{ backgroundColor: 'var(--hm-secondary)' }}
            className="w-full py-3 rounded-2xl text-stone-950 font-black text-xs shadow inline-flex items-center justify-center gap-1.5"
          >
            <Icon name="download" size={15} />
            <span>Download Official Player ID Card (PNG)</span>
          </button>
        </AdminModal>
      );
    }

    function MatchdayPlayingXISheetModal({ open, match, state, onClose, onToast }) {
      if (!open) return null;
      const playingXI = state.players.filter((p) => p.isPlayingXI).sort((a,b)=>Number(b.isCaptain)-Number(a.isCaptain)).slice(0, 11);
      const targetMatch = match || state.matches[0];

      const downloadMatchdaySheetPng = () => {
        const canvas = document.createElement('canvas');
        canvas.width = 900;
        canvas.height = 1120;
        const ctx = canvas.getContext('2d');
        const grad = ctx.createLinearGradient(0, 0, 900, 1120);
        grad.addColorStop(0, '#170803');
        grad.addColorStop(0.5, '#2C1208');
        grad.addColorStop(1, '#170803');
        ctx.fillStyle = grad;
        ctx.fillRect(0, 0, 900, 1120);
        ctx.strokeStyle = '#EAB308';
        ctx.lineWidth = 8;
        ctx.strokeRect(28, 28, 844, 1064);
        ctx.fillStyle = '#EAB308';
        ctx.font = '900 28px Inter, sans-serif';
        ctx.fillText(state.clubSettings.clubName.toUpperCase(), 64, 92);
        ctx.fillStyle = '#FFFFFF';
        ctx.font = '900 38px Inter, sans-serif';
        ctx.fillText('OFFICIAL MATCHDAY PLAYING XI', 64, 146);
        ctx.fillStyle = '#FDE68A';
        ctx.font = 'bold 20px Inter, sans-serif';
        ctx.fillText(targetMatch ? `${targetMatch.title} • vs ${targetMatch.opponentName} (${targetMatch.date})` : 'Official Club Squad Lineup', 64, 186);

        playingXI.forEach((p, idx) => {
          const y = 248 + idx * 70;
          ctx.fillStyle = idx % 2 === 0 ? 'rgba(255,255,255,0.08)' : 'rgba(0,0,0,0.28)';
          ctx.fillRect(64, y - 34, 772, 54);
          ctx.fillStyle = '#EAB308';
          ctx.font = '900 22px Inter, sans-serif';
          ctx.fillText(`#${p.jerseyNumber}`, 84, y);
          ctx.fillStyle = '#FFFFFF';
          ctx.font = '800 22px Inter, sans-serif';
          ctx.fillText(`${p.fullName}${p.isCaptain ? ' (C)' : p.isViceCaptain ? ' (VC)' : ''}`, 165, y);
          ctx.fillStyle = '#FDE68A';
          ctx.font = 'bold 18px Inter, sans-serif';
          ctx.fillText(p.role, 660, y);
        });

        ctx.fillStyle = '#D6D3D1';
        ctx.font = '600 16px Inter, sans-serif';
        ctx.fillText(`Home Ground: ${state.clubSettings.homeGround} • Engineered by ${DEVELOPER_OWNER.brand}`, 64, 1052);
        const link = document.createElement('a');
        link.download = `Haveli-Mitters-Playing-XI-Sheet.png`;
        link.href = canvas.toDataURL('image/png');
        link.click();
        onToast('Matchday Playing XI Poster PNG downloaded!');
      };

      return (
        <AdminModal open={open} title="Matchday Playing XI Poster Sheet" subtitle={targetMatch ? targetMatch.title : state.clubSettings.clubName} onClose={onClose} maxWidth="max-w-xl">
          <div className="rounded-3xl stadium-grid pitch-stripes text-white p-5 border-2 border-amber-400 space-y-3">
            <div className="flex items-center justify-between border-b border-white/15 pb-3">
              <div>
                <div className="text-[11px] font-black text-amber-300 uppercase">{state.clubSettings.clubName}</div>
                <div className="text-lg font-black">Official Playing XI ({playingXI.length})</div>
              </div>
              <ClubLogo logoUrl={state.clubSettings.logoUrl} size={42} />
            </div>
            <div className="space-y-1.5">
              {playingXI.map((p, i) => (
                <div key={p.id} className="flex items-center justify-between px-3 py-2 rounded-xl bg-black/30 text-xs">
                  <div className="flex items-center gap-2 min-w-0">
                    <span className="font-black text-amber-300 w-8 shrink-0">#{p.jerseyNumber}</span>
                    <span className="font-bold truncate">{i + 1}. {p.fullName} {p.isCaptain ? '(C)' : p.isViceCaptain ? '(VC)' : ''}</span>
                  </div>
                  <span className="text-[11px] text-amber-200 inline-flex items-center gap-1 shrink-0"><RoleIcon role={p.role} size={13} /> {p.role}</span>
                </div>
              ))}
            </div>
          </div>
          <button
            type="button"
            onClick={downloadMatchdaySheetPng}
            style={{ backgroundColor: 'var(--hm-secondary)' }}
            className="w-full py-3 rounded-2xl text-stone-950 font-black text-xs shadow inline-flex items-center justify-center gap-1.5"
          >
            <Icon name="download" size={15} />
            <span>Download Official Playing XI Poster (PNG)</span>
          </button>
        </AdminModal>
      );
    }

    /* ============================================================================
       5. CONFIGURABLE PUBLIC NAVIGATION BAR (HORIZONTAL / VERTICAL / HYBRID)
       ============================================================================ */
    function PhoneMenu({links,active,lang,navigate,route,brand,logo,controls}){
      const dialog=React.useRef(null);
      const [query,setQuery]=useState('');
      const [opened,setOpened]=useState(false);
      const ur=lang==='ur';
      const matches=links.filter(x=>(x.label+' '+x.key.replace('_',' ')+' '+(I18N.en[x.key]||'')+' '+(I18N.ur[x.key]||'')).toLowerCase().includes(query.trim().toLowerCase()));
      const close=()=>dialog.current?.close();
      useEffect(()=>{close()},[route]);
      useEffect(()=>{
        const wide=window.matchMedia('(min-width:1024px)');
        const resize=()=>{if(wide.matches)close()};
        wide.addEventListener('change',resize);
        return ()=>wide.removeEventListener('change',resize);
      },[]);
      return <>
        <button className="hm-menu-key" aria-controls="hm-phone" aria-expanded={opened} aria-haspopup="dialog" onClick={()=>{setQuery('');dialog.current.showModal();setOpened(true)}}>
          <Icon name="menu" size={21}/>{ur?'مینو':'Menu'}
        </button>
        <dialog ref={dialog} id="hm-phone" aria-label={ur?'مینو':'Menu'} onClose={()=>setOpened(false)} onClick={e=>{if(e.target===dialog.current)close()}}>
          <div className="hm-sheet">
            <div className="hm-sheet-brand"><ClubLogo logoUrl={logo} size={42}/><b>{brand}</b><button onClick={close} aria-label={ur?'بند کریں':'Close menu'}>×</button></div>
            <input type="search" value={query} placeholder={ur?'صفحہ تلاش کریں':'Find a page…'} aria-label={ur?'تلاش':'Find a page'} onChange={e=>setQuery(e.target.value)} onKeyDown={e=>{if(e.key==='Enter'&&!e.nativeEvent.isComposing&&matches.length){e.preventDefault();close();navigate(matches[0].path)}}}/>
            <nav>{matches.map((x,i)=><React.Fragment key={x.key}>
             {!query&&i===links.filter(l=>l.primary).length&&<small>{I18N[lang].more}</small>}
             <button aria-current={active(x.path)?'page':undefined} onClick={()=>{close();navigate(x.path)}}>{x.icon}<span>{x.label}</span><span aria-hidden="true">{ur?'‹':'›'}</span></button>
            </React.Fragment>)}
            {!matches.length&&<p>{ur?'کوئی صفحہ نہیں ملا':'No matching pages'}</p>}</nav>
            <div className="hm-menu-prefs">{controls}</div>
          </div>
        </dialog>
      </>;
    }

    function PublicNavigation({ state, route, navigate, lang, setLang, toggleTheme, children }) {
      const [moreOpen, setMoreOpen] = useState(false);
      const [sidebarOpen, setSidebarOpen] = useState(false);
      const layout = state.websiteSettings.menuLayout || 'horizontal';
      const toggles = state.websiteSettings.pageToggles || {};

      const mainItems = [
        { key: 'home', path: '#/', label: I18N[lang].home, icon: <Icon name="home" size={15} /> },
        { key: 'team', path: '#/team', label: I18N[lang].team, icon: <CricketIcon name="team" size={15} /> },

        { key: 'matches', path: '#/matches', label: I18N[lang].matches, icon: <Icon name="calendar" size={15} /> },
        { key: 'live_score', path: '#/live-score', label: I18N[lang].live_score, icon: <CricketIcon name="live" size={15} />, live: true },
        { key: 'statistics', path: '#/statistics', label: I18N[lang].statistics, icon: <Icon name="statistics" size={15} /> },
      ].filter((item) => toggles[item.key] !== false);

      const moreItems = [
        { key: 'records', path: '#/records', label: I18N[lang].records, icon: <CricketIcon name="trophy" size={15} /> },
        { key: 'tournaments', path: '#/tournaments', label: I18N[lang].tournaments, icon: <CricketIcon name="tournament" size={15} /> },
        { key: 'news', path: '#/news', label: I18N[lang].news, icon: <Icon name="news" size={15} /> },
        { key: 'gallery', path: '#/gallery', label: I18N[lang].gallery, icon: <Icon name="gallery" size={15} /> },
        { key: 'polls', path: '#/polls', label: I18N[lang].polls, icon: <Icon name="polls" size={15} /> },
        { key: 'sponsors', path: '#/sponsors', label: I18N[lang].sponsors, icon: <Icon name="sponsors" size={15} /> },
        { key: 'join', path: '#/join', label: I18N[lang].join, icon: <Icon name="add" size={15} /> },
        { key: 'contact', path: '#/contact', label: I18N[lang].contact, icon: <Icon name="phone" size={15} /> },
        { key: 'about', path: '#/about', label: I18N[lang].about, icon: <Icon name="info" size={15} /> },
      ].filter((item) => toggles[item.key] !== false);

      const items=[...mainItems,...moreItems];
      const nav=S.config.clubPages||{};
      const keys=['home',...['team','matches','live_score','statistics'].map((k,i)=>nav['nav'+i]||k)];
      const primaryLinks=[...new Set(keys)].map(key=>items.find(x=>x.key===key)).filter(Boolean).map(x=>({...x,primary:true}));
      const secondaryLinks=items.filter(x=>!keys.includes(x.key));
      useEffect(()=>{
        if(!moreOpen)return;
        const outside=e=>{if(!e.target.closest?.('.hm-more'))setMoreOpen(false)};
        const escape=e=>{if(e.key==='Escape')setMoreOpen(false)};
        document.addEventListener('pointerdown',outside);
        document.addEventListener('keydown',escape);
        return ()=>{document.removeEventListener('pointerdown',outside);document.removeEventListener('keydown',escape)};
      },[moreOpen]);
      const allLinks = [...primaryLinks, ...secondaryLinks];
      const isActive = (p) => (p === '#/' ? route === '#/' || route === '' : route.startsWith(p));

      const UtilityControls = () => (
        <div className="flex items-center gap-1.5 shrink-0">
          {state.websiteSettings.bilingualEnabled && (
            <button
              type="button"
              onClick={() => setLang(lang === 'en' ? 'ur' : 'en')}
              className="px-2.5 py-1.5 rounded-xl bg-amber-400 text-stone-950 font-black text-xs shadow hover:opacity-95"
            >
              {lang === 'en' ? 'اردو' : 'EN'}
            </button>
          )}
          <button
            type="button"
            style={state.websiteSettings.pageToggles.theme_switch===false?{display:"none"}:{}} onClick={toggleTheme}
            title={state.websiteSettings.themeMode==='dark'?'Switch to light mode':'Switch to dark mode'}
            aria-label={lang==='ur'?'ڈارک موڈ':'Dark mode'} role="switch" aria-checked={state.websiteSettings.themeMode==='dark'}
            data-mode-switch=""
            className="w-9 h-9 rounded-xl bg-white/10 hover:bg-white/20 text-amber-200 flex items-center justify-center border border-white/15"
          >
            <Icon name={state.websiteSettings.themeMode === 'dark' ? 'moon' : 'sun'} size={17} />
            <span>{state.websiteSettings.themeMode==='dark'?(lang==='ur'?'ڈارک':'Dark'):(lang==='ur'?'لائٹ':'Light')}</span>
            <i aria-hidden="true"/>
          </button>
        </div>
      );

      if (layout === 'vertical') {
        return (
          <div className="min-h-screen flex flex-col lg:flex-row">
            <header className="lg:hidden sticky top-0 z-40 stadium-grid text-white px-4 py-3 border-b border-amber-400/25 flex items-center justify-between gap-2">
              <div className="flex items-center gap-2.5 min-w-0">
                <button
                  type="button"
                  onClick={() => setSidebarOpen((o) => !o)}
                  aria-label="Open Menu"
                  className="w-9 h-9 rounded-xl bg-white/15 flex items-center justify-center shrink-0"
                >
                  <Icon name="menu" size={18} />
                </button>
                <button type="button" onClick={() => navigate('#/')} className="flex items-center gap-2 min-w-0 text-left">
                  <ClubLogo className="hm-motion" logoUrl={state.clubSettings.logoUrl} size={41} />
                  <span className="font-black text-sm text-amber-300 truncate">{lang === 'ur' ? state.clubSettings.clubNameUr : state.clubSettings.shortName}</span>
                </button>
              </div>
              <UtilityControls />
            </header>

            <aside className={`${sidebarOpen ? 'fixed inset-y-0 left-0 z-50 w-68' : 'hidden'} lg:block lg:sticky lg:top-0 lg:h-screen lg:w-64 shrink-0 stadium-grid text-white border-r border-amber-400/25 flex flex-col justify-between overflow-y-auto p-4`}>
              <div className="space-y-4">
                <div className="flex items-center justify-between gap-2 pb-3 border-b border-white/15">
                  <button type="button" onClick={() => { navigate('#/'); setSidebarOpen(false); }} className="flex items-center gap-2.5 min-w-0 text-left">
                    <ClubLogo className="hm-motion" logoUrl={state.clubSettings.logoUrl} size={49} />
                    <div className="min-w-0">
                      <div className="font-black text-sm text-amber-300 truncate">{lang === 'ur' ? state.clubSettings.clubNameUr : state.clubSettings.shortName}</div>
                      <div className="text-[10px] text-amber-100/75 truncate">Est. {state.clubSettings.foundedYear}</div>
                    </div>
                  </button>
                  {sidebarOpen && (
                    <button type="button" onClick={() => setSidebarOpen(false)} aria-label="Close Menu" className="lg:hidden text-amber-200 p-1">
                      <Icon name="close" size={18} />
                    </button>
                  )}
                </div>

                <nav className="space-y-1">
                  {allLinks.map((item) => (
                    <button
                      key={item.key}
                      type="button"
                      onClick={() => { navigate(item.path); setSidebarOpen(false); }}
                      className={`w-full flex items-center gap-2.5 px-3 py-2.5 rounded-xl text-xs font-extrabold transition ${
                        isActive(item.path) ? 'bg-amber-400 text-stone-950 shadow' : 'text-amber-100/90 hover:bg-white/10'
                      }`}
                    >
                      {item.icon}
                      <span className="truncate">{item.label}</span>
                    </button>
                  ))}
                </nav>
              </div>

              <div className="pt-4 border-t border-white/15 flex items-center justify-between">
                <span className="text-[10px] text-amber-200/75 font-bold">Mode &amp; Lang</span>
                <UtilityControls />
              </div>
            </aside>

            <div className="flex-1 min-w-0 flex flex-col">{children}</div>
          </div>
        );
      }

      return (
        <div className="min-h-screen flex flex-col">
          {state.websiteSettings.liveBannerEnabled && (
            <div className="bg-[#170803] text-amber-300 text-[11px] font-bold px-4 py-1.5 text-center border-b border-amber-400/20 truncate">
              <button type="button" onClick={() => navigate('#/live-score')} className="hover:underline inline-flex items-center gap-2 truncate max-w-full">
                <CricketIcon name="live" size={12} />
                <span className="truncate">{state.websiteSettings.liveBannerText}</span>
              </button>
            </div>
          )}

          <header className="sticky top-0 z-40 stadium-grid text-white border-b border-amber-400/25 shadow-lg">
            <div className="max-w-7xl mx-auto px-3 sm:px-6 h-16 flex items-center justify-between gap-2">
              <button type="button" onClick={() => navigate('#/')} className="flex items-center gap-2.5 min-w-0 text-left">
                <ClubLogo className="hm-motion" logoUrl={state.clubSettings.logoUrl} size={49} />
                <div className="min-w-0">
                  <div className="font-black text-sm sm:text-base text-amber-300 truncate">
                    {lang === 'ur' ? state.clubSettings.clubNameUr : state.clubSettings.clubName}
                  </div>
                  <div className="text-[10px] text-amber-100/80 hidden sm:block truncate">{state.clubSettings.homeGround}</div>
                </div>
              </button>

              <nav className="hidden lg:flex items-center gap-1">
                {primaryLinks.map((item) => (
                  <button
                    key={item.key}
                    type="button"
                    onClick={() => navigate(item.path)}
                    className={`px-3 py-2 rounded-xl text-xs font-extrabold transition flex items-center gap-1.5 ${
                      isActive(item.path) ? 'bg-amber-400 text-stone-950 shadow' : 'text-amber-100/90 hover:bg-white/10'
                    }`}
                  >
                    {item.icon}
                    <span>{item.label}</span>
                  </button>
                ))}

                <div className="relative hm-more">
                  <button
                    type="button" aria-expanded={moreOpen}
                    onClick={() => setMoreOpen((o) => !o)}
                    className="px-3 py-2 rounded-xl text-xs font-extrabold text-amber-100/90 hover:bg-white/10 flex items-center gap-1"
                  >
                    <span>{I18N[lang].more}</span>
                    <Icon name="chevronDown" size={14} />
                  </button>
                  {moreOpen && (
                    <div
                      onMouseLeave={() => setMoreOpen(false)}
                      className="absolute right-0 mt-2 w-52 rounded-2xl bg-[#1C0B04] border border-amber-400/30 shadow-2xl p-1.5 z-50 space-y-0.5"
                    >
                      {secondaryLinks.map((item) => (
                        <button
                          key={item.key}
                          type="button"
                          onClick={() => { navigate(item.path); setMoreOpen(false); }}
                          className={`w-full text-left px-3 py-2 rounded-xl text-xs font-bold flex items-center gap-2 ${
                            isActive(item.path) ? 'bg-amber-400 text-stone-950' : 'text-amber-100 hover:bg-white/10'
                          }`}
                        >
                          {item.icon}
                          <span className="truncate">{item.label}</span>
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              </nav>

              <div className="hidden lg:block"><UtilityControls /></div>
              <PhoneMenu links={allLinks} active={isActive} lang={lang} navigate={navigate} route={route}
               brand={lang==='ur'?state.clubSettings.clubNameUr:state.clubSettings.clubName} logo={state.clubSettings.logoUrl} controls={<UtilityControls/>}/>
            </div>
          </header>

          <div className={`flex flex-col flex-1 ${layout === 'hybrid' ? 'pb-16 lg:pb-0' : ''}`}>{children}</div>

          {layout === 'hybrid' && (
            <nav className="lg:hidden fixed bottom-0 inset-x-0 z-40 stadium-grid text-white border-t border-amber-400/30 px-2 py-1.5 grid grid-cols-5 gap-1 shadow-2xl">
              {primaryLinks.slice(0, 5).map((item) => (
                <button
                  key={item.key}
                  type="button"
                  onClick={() => navigate(item.path)}
                  className={`py-1.5 rounded-xl flex flex-col items-center justify-center text-[10px] font-black ${
                    isActive(item.path) ? 'bg-amber-400 text-stone-950' : 'text-amber-100/90'
                  }`}
                >
                  <span className="leading-none flex items-center justify-center h-4">{item.icon}</span>
                  <span className="truncate max-w-full mt-0.5">{item.label}</span>
                </button>
              ))}
            </nav>
          )}
        </div>
      );
    }

    /* ============================================================================
       6. PUBLIC VIEWS (100% READ-ONLY FOR VISITORS)
       ============================================================================ */
    function Announcement({page,ur}){
      const [now,setNow]=useState(Date.now);
      const start=page.noticeStart?Date.parse(page.noticeStart+'+05:00'):-Infinity;
      const end=page.noticeEnd?Date.parse(page.noticeEnd+'+05:00'):Infinity;
      useEffect(()=>{
        const next=now<start?start:end;
        if(!Number.isFinite(next)||now>=next)return;
        const timer=setTimeout(()=>setNow(Date.now()),Math.min(86400000,next-now+10));
        return ()=>clearTimeout(timer);
      },[now,start,end]);
      const message=(ur?page.noticeUr?.trim():page.notice?.trim())||page.notice?.trim()||page.noticeUr?.trim();
      if(!message||!(now>=start&&now<end))return null;
      const kind=page.noticeKind||'News';
      const label=ur?({'News':'خبر','Trials':'ٹرائلز','Match day':'میچ','Urgent':'اہم اعلان'}[kind]||'اعلان'):kind;
      return <aside role="status" className="hm-notice" data-kind={kind}>
        <div className="max-w-7xl mx-auto flex items-center gap-3 px-4 sm:px-6 py-3">
          <strong>{label}</strong><span dir="auto">{message}</span>
        </div>
      </aside>;
    }

    function HomeView({ state, navigate, lang, onShareMatch }) {
      const liveMatch = state.matches.find((m) => m.status === 'Live');
      const upcomingMatches = state.matches.filter((m) => m.status === 'Upcoming');
      const recentMatches = state.matches.filter((m) => m.status === 'Completed');
      const topBatters = [...state.players].sort((a, b) => b.historicalBaseStats.runs - a.historicalBaseStats.runs).slice(0, 4);
      const topBowlers = [...state.players].sort((a, b) => b.historicalBaseStats.wickets - a.historicalBaseStats.wickets).slice(0, 4);
      const totalRuns = state.players.reduce((s, p) => s + (Number(p.historicalBaseStats.runs) || 0), 0);
      const totalWickets = state.players.reduce((s, p) => s + (Number(p.historicalBaseStats.wickets) || 0), 0);
      const hs = state.websiteSettings.homeSections;
      const page=S.config.clubPages||{},ur=lang==='ur',club=state.clubSettings;
      const spot=hs.upcoming_recent&&page.spot!=='off'&&(upcomingMatches[0]||recentMatches[0]);
      const art=!!(liveMatch||club.logoUrl||spot);

      return (
        <div className="hm-home space-y-8 pb-12">
          <Announcement page={page} ur={ur}/><Ticker page={page} news={state.news} ur={ur}/>
          {hs.hero && (
            <section className="hm-hero stadium-grid">
              {state.websiteSettings.heroPosterUrl&&<img className="hm-photo" src={state.websiteSettings.heroPosterUrl} fetchPriority="high" alt="" onError={e=>e.currentTarget.hidden=true}/>}
              <div className={'hm-field max-w-7xl mx-auto '+(art?'':'hm-solo')}>
                <div className="hm-copy">
                  <div className="hm-kicker"><CricketIcon name="batting" size={19}/>{I18N[lang].officialPortalBadge} {club.foundedYear}</div>
                  <h1>{ur?page.headlineUr||club.clubNameUr:page.headlineHome||club.clubName}</h1>
                  <strong>{ur?club.taglineUr:club.tagline}</strong>
                  <p>{ur?page.introUr||club.descriptionUr:page.intro||club.description}</p>
                  <div className="hm-actions">
                    {S.config.flags.player_portal===true&&<button onClick={()=>location.assign('player.html')}>{ur?'کھلاڑی لاگ ان':'Player login'}</button>}
                    {state.websiteSettings.pageToggles.live_score!==false&&<button onClick={()=>navigate('#/live-score')}><CricketIcon name="live" size={18}/>{I18N[lang].liveMatchCenterBtn}</button>}
                    {state.websiteSettings.pageToggles.roster!==false&&<button onClick={()=>navigate('#/team')}><Icon name="players" size={17}/>{I18N[lang].playingXIBtn}</button>}
                  </div>
                </div>
                {!liveMatch&&art&&<div className="hm-side" data-pc={page.heroDesktop} data-phone={page.heroPhone}>
                  <ClubLogo className="hm-motion" logoUrl={club.logoUrl} size={250}/>
                  {spot&&<button className="hm-fixture" onClick={()=>navigate('#/matches')}>
                    <span>{spot.status==='Upcoming'?(ur?'اگلا میچ':'Next match'):(ur?'تازہ نتیجہ':'Latest result')} · {spot.date}</span>
                    <b>vs {spot.opponentName} ↗</b>
                    <small>{spot.status==='Upcoming'?[spot.time,spot.venue].filter(Boolean).join(' · '):spot.resultSummary}</small>
                  </button>}
                </div>}
                {liveMatch && (
                  <div className="hm-live-panel rounded-3xl bg-black/45 backdrop-blur-md border border-amber-400/40 p-5 space-y-4 shadow-2xl">
                    <div className="flex items-center justify-between gap-2">
                      <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full font-black text-[10px] uppercase ${liveMatch.status === 'Live' ? 'bg-red-600 text-white' : 'bg-emerald-600 text-white'}`}>
                        {liveMatch.status === 'Live' && <span className="w-2 h-2 rounded-full bg-white live-dot" />} {translateStatus(lang, liveMatch.status)}
                      </span>
                      <span className="text-[11px] font-bold text-amber-200 truncate">{liveMatch.format} • {liveMatch.date}</span>
                    </div>
                    <div className="font-black text-sm text-amber-300 truncate">{liveMatch.title}</div>

                    <div className="grid grid-cols-2 gap-3">
                      <div className="p-3 rounded-2xl bg-white/10 border border-white/15">
                        <div className="text-[11px] font-bold text-amber-200 truncate">{state.clubSettings.shortName}</div>
                        <div className="text-2xl font-black mt-0.5">{liveMatch.clubInnings.runs}/{liveMatch.clubInnings.wickets}</div>
                        <div className="text-[11px] text-amber-100/75">({legalBallsToOvers(liveMatch.clubInnings.legalBalls)}/{liveMatch.maxOvers} ov)</div>
                      </div>
                      <div className="p-3 rounded-2xl bg-white/10 border border-white/15">
                        <div className="text-[11px] font-bold text-amber-200 truncate">{liveMatch.opponentName}</div>
                        <div className="text-2xl font-black mt-0.5">{liveMatch.opponentInnings.runs}/{liveMatch.opponentInnings.wickets}</div>
                        <div className="text-[11px] text-amber-100/75">({legalBallsToOvers(liveMatch.opponentInnings.legalBalls)}/{liveMatch.maxOvers} ov)</div>
                      </div>
                    </div>

                    <div className="p-2.5 rounded-xl bg-amber-400/15 border border-amber-400/30 text-xs font-extrabold text-amber-200">
                      {liveMatch.resultSummary}
                    </div>

                    <div className="flex items-center gap-2">
                      <button type="button" onClick={() => navigate('#/live-score')} style={{ backgroundColor: 'var(--hm-secondary)' }} className="flex-1 py-2.5 rounded-xl text-stone-950 font-black text-xs">
                        {I18N[lang].openDedicatedLive}
                      </button>
                      <button type="button" onClick={() => onShareMatch(liveMatch)} className="px-3.5 py-2.5 rounded-xl bg-white/15 hover:bg-white/25 text-white font-black text-xs inline-flex items-center gap-1.5">
                        <Icon name="share" size={14} />
                        <span>{I18N[lang].shareBtn}</span>
                      </button>
                    </div>
                  </div>
                )}
              </div>
            </section>
          )}

          <div className="max-w-7xl mx-auto px-4 sm:px-6 space-y-8">
            {ordered(page.blockOrder).map(key=> <React.Fragment key={key}>{({
             matchdesk:()=>page.matchdesk!=='off'&&<MatchDesk page={page} match={liveMatch||(hs.upcoming_recent&&upcomingMatches[0])} allowLive={state.websiteSettings.pageToggles.live_score!==false} ur={ur}/>,
             formbook:()=>page.formbook!=='off'&&<FormBook state={state} ur={ur}/>,
             spotlight:()=>page.spotlight!=='off'&&state.websiteSettings.pageToggles.roster!==false&&<Spotlight page={page} players={state.players} ur={ur}/>,
             awards:()=>page.awards!=='off'&&<Awards page={page} ur={ur}/>,
             club_stats:()=>hs.club_stats && (
              <section className="hm-numbers grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
                {[
                  { label: I18N[lang].registeredSquad, value: `${state.players.length} ${I18N[lang].playersUnit}`, icon: <Icon name="players" size={22} /> },
                  { label: I18N[lang].clubCareerRuns, value: totalRuns.toLocaleString(), icon: <CricketIcon name="batting" size={22} /> },
                  { label: I18N[lang].clubCareerWickets, value: totalWickets.toLocaleString(), icon: <CricketIcon name="bowling" size={22} /> },
                  { label: I18N[lang].winRate2026, value: state.winRate, icon: <CricketIcon name="trophy" size={22} /> },
                ].map((stat, idx) => (
                  <div key={idx} className="p-4 sm:p-5 rounded-3xl bg-[var(--hm-card)] border border-[var(--hm-border)] shadow-sm">
                    <div className="text-[var(--hm-text-accent)] mb-1.5">{stat.icon}</div>
                    <div className="text-xl sm:text-2xl font-black text-[var(--hm-text-accent)]">{stat.value}</div>
                    <div className="text-xs font-bold text-[var(--hm-muted)]">{stat.label}</div>
                  </div>
                ))}
              </section>
            ),
             upcoming_recent:()=>hs.upcoming_recent && (
              <section className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <div className="p-5 rounded-3xl bg-[var(--hm-card)] border border-[var(--hm-border)] space-y-3">
                  <div className="flex items-center justify-between">
                    <h2 className="font-black text-base sm:text-lg inline-flex items-center gap-2">
                      <Icon name="calendar" size={18} className="text-[var(--hm-text-accent)]" />
                      <span>{I18N[lang].upcoming}</span>
                    </h2>
                    <button type="button" onClick={() => navigate('#/matches')} className="text-xs font-black text-[var(--hm-text-accent)] inline-flex items-center gap-1">
                      <span>{I18N[lang].allFixturesLink}</span>
                      <Icon name="next" size={13} />
                    </button>
                  </div>
                  {upcomingMatches.length === 0 ? (
                    <p className="text-xs text-[var(--hm-muted)]">{I18N[lang].noUpcoming}</p>
                  ) : (
                    upcomingMatches.map((m) => (
                      <div key={m.id} className="p-4 rounded-2xl bg-[var(--hm-surface)] border border-[var(--hm-border)] flex items-center justify-between gap-3">
                        <div className="min-w-0">
                          <div className="text-[11px] font-black text-[var(--hm-text-accent)]">{m.date} • {m.time}</div>
                          <div className="font-black text-sm truncate">{state.clubSettings.shortName} vs {m.opponentName}</div>
                          <div className="text-xs text-[var(--hm-muted)] truncate">{m.venue}</div>
                        </div>
                        <button type="button" onClick={() => navigate(`#/match/${m.id}`)} style={{ backgroundColor: 'var(--hm-primary)' }} className="px-3.5 py-2 rounded-xl text-amber-200 font-black text-xs shrink-0">
                          {I18N[lang].matchInfoBtn}
                        </button>
                      </div>
                    ))
                  )}
                </div>

                <div className="p-5 rounded-3xl bg-[var(--hm-card)] border border-[var(--hm-border)] space-y-3">
                  <div className="flex items-center justify-between">
                    <h2 className="font-black text-base sm:text-lg inline-flex items-center gap-2">
                      <CricketIcon name="trophy" size={18} className="text-[var(--hm-text-accent)]" />
                      <span>{I18N[lang].recentResults}</span>
                    </h2>
                    <button type="button" onClick={() => navigate('#/matches')} className="text-xs font-black text-[var(--hm-text-accent)] inline-flex items-center gap-1">
                      <span>{I18N[lang].allResultsLink}</span>
                      <Icon name="next" size={13} />
                    </button>
                  </div>
                  {recentMatches.map((m) => (
                    <div key={m.id} className="p-4 rounded-2xl bg-[var(--hm-surface)] border border-[var(--hm-border)] flex items-center justify-between gap-3">
                      <div className="min-w-0">
                        <div className="font-black text-sm truncate">{state.clubSettings.shortName} ({m.clubInnings.runs}/{m.clubInnings.wickets}) vs {m.opponentName} ({m.opponentInnings.runs}/{m.opponentInnings.wickets})</div>
                        <div className="text-xs font-extrabold text-emerald-700 dark:text-emerald-400 truncate">{m.resultSummary}</div>
                      </div>
                      <div className="flex items-center gap-1.5 shrink-0">
                        <button type="button" onClick={() => navigate(`#/match/${m.id}`)} className="px-3 py-2 rounded-xl bg-[var(--hm-surface)] font-black text-xs">{I18N[lang].scorecardBtn}</button>
                        <button type="button" onClick={() => onShareMatch(m)} aria-label="Share Scorecard" className="px-3 py-2 rounded-xl bg-amber-400 text-stone-950 font-black text-xs flex items-center justify-center">
                          <Icon name="share" size={14} />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </section>
            ),
             top_performers:()=>hs.top_performers && (
              <section className="space-y-4">
                <div className="flex items-center justify-between">
                  <h2 className="text-lg sm:text-xl font-black inline-flex items-center gap-2">
                    <CricketIcon name="rankings" size={19} className="text-[var(--hm-text-accent)]" />
                    <span>{I18N[lang].topPerformers}</span>
                  </h2>
                  <button type="button" onClick={() => navigate('#/statistics')} className="text-xs font-black text-[var(--hm-text-accent)] inline-flex items-center gap-1">
                    <span>{I18N[lang].fullLeaderboard}</span>
                    <Icon name="next" size={13} />
                  </button>
                </div>
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                  <div className="p-5 rounded-3xl bg-[var(--hm-card)] border border-[var(--hm-border)] space-y-3">
                    <h3 className="font-black text-sm text-[var(--hm-text-accent)] inline-flex items-center gap-1.5">
                      <CricketIcon name="batting" size={16} />
                      <span>{I18N[lang].leadingRunScorers}</span>
                    </h3>
                    {topBatters.map((p) => (
                      <button key={p.id} type="button" onClick={() => navigate(`#/player/${p.id}`)} className="w-full p-3 rounded-2xl bg-[var(--hm-surface)] hover:border-[var(--hm-secondary)] border border-[var(--hm-border)] flex items-center justify-between gap-3 text-left transition">
                        <div className="flex items-center gap-3 min-w-0">
                          <PlayerAvatar player={p} size="sm" />
                          <div className="min-w-0">
                            <div className="font-black text-sm truncate">{lang === 'ur' ? p.fullNameUr : p.fullName}</div>
                            <div className="text-[11px] text-[var(--hm-muted)] inline-flex items-center gap-1"><RoleIcon role={p.role} size={13} /> {translateRole(lang, p.role)} • #{p.jerseyNumber}</div>
                          </div>
                        </div>
                        <div className="text-right shrink-0">
                          <div className="font-black text-base text-[var(--hm-text-accent)]">{p.historicalBaseStats.runs}</div>
                          <div className="text-[10px] font-bold text-[var(--hm-muted)]">{I18N[lang].runsLabel}</div>
                        </div>
                      </button>
                    ))}
                  </div>

                  <div className="p-5 rounded-3xl bg-[var(--hm-card)] border border-[var(--hm-border)] space-y-3">
                    <h3 className="font-black text-sm text-[var(--hm-text-accent)] inline-flex items-center gap-1.5">
                      <CricketIcon name="bowling" size={16} />
                      <span>{I18N[lang].leadingWicketTakers}</span>
                    </h3>
                    {topBowlers.map((p) => (
                      <button key={p.id} type="button" onClick={() => navigate(`#/player/${p.id}`)} className="w-full p-3 rounded-2xl bg-[var(--hm-surface)] hover:border-[var(--hm-secondary)] border border-[var(--hm-border)] flex items-center justify-between gap-3 text-left transition">
                        <div className="flex items-center gap-3 min-w-0">
                          <PlayerAvatar player={p} size="sm" />
                          <div className="min-w-0">
                            <div className="font-black text-sm truncate">{lang === 'ur' ? p.fullNameUr : p.fullName}</div>
                            <div className="text-[11px] text-[var(--hm-muted)] inline-flex items-center gap-1"><RoleIcon role={p.role} size={13} /> {translateRole(lang, p.role)} • #{p.jerseyNumber}</div>
                          </div>
                        </div>
                        <div className="text-right shrink-0">
                          <div className="font-black text-base text-[var(--hm-text-accent)]">{p.historicalBaseStats.wickets}</div>
                          <div className="text-[10px] font-bold text-[var(--hm-muted)]">{I18N[lang].wicketsLabel}</div>
                        </div>
                      </button>
                    ))}
                  </div>
                </div>
              </section>
            ),
             latest_news:()=>hs.latest_news && (
              <section className="space-y-3">
                <div className="flex items-center justify-between">
                  <h2 className="text-lg sm:text-xl font-black inline-flex items-center gap-2">
                    <Icon name="news" size={18} className="text-[var(--hm-text-accent)]" />
                    <span>{I18N[lang].latestClubNews}</span>
                  </h2>
                  <button type="button" onClick={() => navigate('#/news')} className="text-xs font-black text-[var(--hm-text-accent)] inline-flex items-center gap-1">
                    <span>{I18N[lang].allArticles}</span>
                    <Icon name="next" size={13} />
                  </button>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {state.news.filter((n) => n.status === 'published').slice(0, 2).map((n) => (
                    <div key={n.id} className="p-5 rounded-3xl bg-[var(--hm-card)] border border-[var(--hm-border)] flex flex-col justify-between gap-3">
                      <div className="space-y-1.5">
                        <div className="text-[11px] font-bold text-[var(--hm-text-accent)]">{n.date} • {n.author}</div>
                        <h3 className="font-black text-base">{n.title}</h3>
                        <p className="text-xs text-[var(--hm-muted)] leading-relaxed">{n.excerpt}</p>
                      </div>
                      <button type="button" onClick={() => navigate(`#/news/${n.slug}`)} className="text-xs font-black text-[var(--hm-text-accent)] self-start inline-flex items-center gap-1">
                        <span>{I18N[lang].readFullStory}</span>
                        <Icon name="next" size={13} />
                      </button>
                    </div>
                  ))}
                </div>
              </section>
            ),
             sponsors_strip:()=>hs.sponsors_strip && (
              <section className="p-5 rounded-3xl bg-[var(--hm-card)] border border-[var(--hm-border)] space-y-3">
                <div className="flex items-center justify-between">
                  <h2 className="font-black text-sm uppercase tracking-wider text-[var(--hm-text-accent)] inline-flex items-center gap-2">
                    <Icon name="sponsors" size={16} />
                    <span>{I18N[lang].officialSponsorsTitle}</span>
                  </h2>
                  <button type="button" onClick={() => navigate('#/sponsors')} className="text-xs font-black text-[var(--hm-text-accent)] inline-flex items-center gap-1">
                    <span>{I18N[lang].viewAllLink}</span>
                    <Icon name="next" size={13} />
                  </button>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  {state.sponsors.map((sp) => (
                    <div key={sp.id} className="p-4 rounded-2xl bg-[var(--hm-surface)] border border-[var(--hm-border)] text-center">
                      <div className="font-black text-sm text-[var(--hm-text-accent)]">{sp.logoText}</div>
                      <div className="text-[11px] text-[var(--hm-muted)] mt-0.5">{sp.tier}</div>
                    </div>
                  ))}
                </div>
              </section>
            ),
             join_cta:()=>hs.join_cta && (
              <section className="p-6 sm:p-8 rounded-3xl stadium-grid text-white border border-amber-400/35 flex flex-col md:flex-row items-center justify-between gap-5">
                <div className="space-y-1.5 text-center md:text-left">
                  <h2 className="text-xl sm:text-2xl font-black text-amber-300">{I18N[lang].joinCtaTitle}</h2>
                  <p className="text-xs sm:text-sm text-amber-100/85 max-w-xl">{I18N[lang].joinCtaDesc}</p>
                </div>
                <button type="button" onClick={() => navigate('#/join')} style={{ backgroundColor: 'var(--hm-secondary)' }} className="px-6 py-3.5 rounded-2xl text-stone-950 font-black text-xs sm:text-sm shadow-lg shrink-0 inline-flex items-center gap-2">
                  <span>{I18N[lang].applyTrialsBtn}</span>
                  <Icon name="next" size={15} />
                </button>
              </section>
            )})[key]()}</React.Fragment>)}
          </div>
        </div>
      );
    }

    function PlayingXIView({ state, navigate, lang, onOpenMatchdaySheet }) {
      const [zoom,setZoom]=useState(false);
      const board=React.useRef(null);
      const [compact,setCompact]=useState(()=>window.innerWidth<1024);
      const {xiDesktop='left',xiMobile='same'}=S.config.clubPages||{};
      const layout=compact&&xiMobile!=='same'?xiMobile:xiDesktop;
      useEffect(()=>{
        const breakpoint=window.matchMedia('(max-width:1023px)');
        const update=()=>{setCompact(breakpoint.matches);setZoom(false);if(board.current)board.current.scrollLeft=0};
        update();
        breakpoint.addEventListener('change',update);
        return ()=>breakpoint.removeEventListener('change',update);
      },[]);
      const playingXI = state.players.filter((p) => p.isPlayingXI).sort((a,b)=>Number(b.isCaptain)-Number(a.isCaptain)).slice(0, 11);
      const captain = playingXI.find((p) => p.isCaptain);
      const others = playingXI.filter((p) => p.id !== captain?.id);
      const featuredMatch = state.matches.find((m) => m.status === 'Live') || state.matches[0];

      const renderPortraitFrame = (player, isCaptainCard = false) => {
        const initials = (player?.fullName || 'HM').split(' ').slice(0, 2).map((w) => w[0]).join('').toUpperCase();
        if (player?.photoUrl) {
          return (
            <img
              src={player.photoUrl}
              alt={player.fullName}
              className="w-full h-full object-cover object-top"
            />
          );
        }
        return (
          <div className="w-full h-full bg-gradient-to-b from-stone-100 via-amber-50 to-stone-200 flex flex-col items-center justify-end relative overflow-hidden">
            <svg viewBox="0 0 120 120" className={`${isCaptainCard ? 'w-44 h-44 sm:w-52 sm:h-52' : 'w-20 h-20 sm:w-24 sm:h-24'} text-[#2C1208]/85`} fill="currentColor">
              <circle cx="60" cy="40" r="21" />
              <path d="M22 114c2-24 18-37 38-37s36 13 38 37H22z" />
            </svg>
            {!isCaptainCard && <span className={`absolute top-2 left-2 px-2 py-0.5 rounded-lg bg-[#2C1208] text-amber-300 font-black ${isCaptainCard ? 'text-xs' : 'text-[10px]'}`}>
              {initials}
            </span>}
          </div>
        );
      };

      return (
        <div className="max-w-7xl mx-auto px-3 sm:px-6 py-4 sm:py-7 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <div className="text-[10px] font-black uppercase tracking-wider text-[var(--hm-text-accent)]">{I18N[lang].officialMatchdayLineup}</div>
              <h1 className="text-lg sm:text-2xl font-black">{state.clubSettings.shortName} — {I18N[lang].playingXIBtn}</h1>
            </div>
            <div className="flex items-center gap-2">
              <button className="xi-zoom" type="button" aria-pressed={zoom} onClick={()=>{board.current.scrollLeft=0;setZoom(!zoom)}}>{zoom?(lang==='ur'?'مکمل':'Fit XI'):(lang==='ur'?'بڑا کریں':'Zoom +')}</button>
              <button type="button" onClick={onOpenMatchdaySheet} style={{ backgroundColor: 'var(--hm-secondary)' }} className="px-3.5 py-2 rounded-xl text-stone-950 font-black text-xs shadow inline-flex items-center gap-1.5">
                <CricketIcon name="scorecard" size={14} />
                <span>XI Poster</span>
              </button>
              <button type="button" hidden={state.websiteSettings.pageToggles.roster===false} onClick={() => navigate('#/roster')} className="px-3.5 py-2 rounded-xl bg-[var(--hm-card)] border border-[var(--hm-border)] font-black text-xs inline-flex items-center gap-1.5">
                <Icon name="players" size={14} />
                <span>{I18N[lang].allPlayersBtn} ({state.players.length})</span>
              </button>
            </div>
          </div>

          <div className="xi-viewport" data-layout={layout} dir="ltr" ref={board} data-zoom={zoom}>
          <div className="hm-lineup rounded-3xl stadium-grid border-2 border-amber-400/50 p-3 sm:p-5 shadow-2xl">
            <div className="xi-layout">
              {captain && (
                <button
                  type="button"
                  onClick={() => navigate(`#/player/${captain.id}`)}
                  className="hm-captain min-w-0 relative rounded-3xl overflow-hidden bg-gradient-to-b from-amber-300/20 via-[#2C1208] to-[#140602] border-2 border-amber-400/70 shadow-xl flex flex-col justify-between text-left group min-h-[270px] sm:min-h-[340px]"
                >
                  <div className="hm-captain-label absolute top-3 left-3 z-10 flex items-center gap-1.5">
                    <span className="px-2.5 py-1 rounded-xl bg-amber-400 text-stone-950 font-black text-[10px] uppercase shadow inline-flex items-center gap-1">
                      <Icon name="crown" size={12} />
                      <span>{I18N[lang].captainBadge}</span>
                    </span>
                    <span className="px-2.5 py-1 rounded-xl bg-black/70 text-amber-300 font-black text-[11px] border border-amber-400/40">
                      #{captain.jerseyNumber}
                    </span>
                  </div>

                  <div className="w-full h-56 sm:h-72 lg:h-full overflow-hidden flex-1 min-h-56">
                    {renderPortraitFrame(captain, true)}
                  </div>

                  <div className="relative z-10 m-2.5 p-2.5 rounded-2xl bg-white text-[#18110C] shadow-lg border border-amber-300 flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2 min-w-0">
                      <ClubLogo logoUrl={state.clubSettings.logoUrl} size={34} />
                      <div className="min-w-0">
                        <div className="font-black text-sm sm:text-base uppercase leading-tight break-words group-hover:text-[#85380C]">
                          {lang === 'ur' ? captain.fullNameUr : captain.fullName}
                        </div>
                        <div className="text-[10px] font-extrabold text-stone-600 truncate">
                          {translateRole(lang, captain.role)}
                        </div>
                      </div>
                    </div>
                    <div className="flex flex-col items-center gap-1 shrink-0">
                      <span className="w-7 h-7 rounded-full bg-[#1C0B04] text-white flex items-center justify-center shadow">
                        <RoleIcon role={captain.role} size={14} />
                      </span>
                      <span className="w-6 h-6 rounded-full bg-[#1C0B04] text-amber-300 font-black text-[10px] flex items-center justify-center">
                        C
                      </span>
                    </div>
                  </div>
                </button>
              )}

              <div className="xi-rest">
                <div className="xi-grid">
                  {others.map((p) => (
                    <button
                      key={p.id}
                      type="button"
                      onClick={() => navigate(`#/player/${p.id}`)}
                      className="rounded-2xl bg-black/35 hover:bg-black/50 border border-amber-400/35 hover:border-amber-300 p-1.5 flex flex-col items-center text-center shadow-md transition group"
                    >
                      <div className="relative w-full aspect-[4/4.2] rounded-xl bg-white overflow-hidden shadow-inner">
                        {renderPortraitFrame(p, false)}
                        <span className="absolute top-1.5 right-1.5 w-6 h-6 rounded-full bg-[#180A04]/90 text-white flex items-center justify-center shadow border border-amber-400/40">
                          <RoleIcon role={p.role} size={13} />
                        </span>
                        <span className="absolute bottom-1 left-1.5 px-1.5 py-0.2 rounded bg-[#180A04]/85 text-amber-300 font-black text-[9px]">
                          #{p.jerseyNumber}
                        </span>
                      </div>

                      <div className="w-full pt-2 pb-1 px-1">
                        <div className="font-black text-[11px] sm:text-xs text-white uppercase leading-tight line-clamp-2 group-hover:text-amber-300">
                          {lang === 'ur' ? p.fullNameUr : p.fullName}
                        </div>
                        {p.isViceCaptain && (
                          <span className="inline-block mt-0.5 px-1.5 py-0.2 rounded bg-amber-400 text-stone-950 font-black text-[9px]">
                            VC
                          </span>
                        )}
                      </div>
                    </button>
                  ))}
                </div>

                <div dir="auto" className="xi-strip px-4 py-2.5 rounded-2xl bg-[#140602]/90 border border-amber-400/35 text-center text-[11px] sm:text-xs font-black tracking-wide text-amber-300 uppercase whitespace-normal break-words">
                  {(lang==="ur"&&S.config.lineup?.tossUr) || state.toss || (featuredMatch
                    ? `${state.clubSettings.shortName} • ${featuredMatch.tossSummary || featuredMatch.title}`
                    : `${state.clubSettings.clubName} • Official Playing XI`)}
                </div>
              </div>
            </div>
          </div>
          </div>
          {zoom&&<p className="xi-hint">{lang==='ur'?'تمام کھلاڑی دیکھنے کے لیے دائیں بائیں سوائپ کریں۔':'Swipe sideways to see all players. Tap Fit XI to return.'}</p>}
        </div>
      );
    }

    function RosterView({ state, navigate, lang, onOpenIdCard }) {
      const [search, setSearch] = useState('');
      const [roleFilter, setRoleFilter] = useState('All');
      const [statusFilter, setStatusFilter] = useState('All');

      const filtered = state.players.filter((p) => {
        const q = search.toLowerCase();
        const matchesSearch =
          p.fullName.toLowerCase().includes(q) ||
          (p.fullNameUr || '').includes(search) ||
          String(p.jerseyNumber).includes(q) ||
          (p.city || '').toLowerCase().includes(q);
        const matchesRole = roleFilter === 'All' || p.role === roleFilter;
        const matchesStatus =
          statusFilter === 'All' ||
          (statusFilter === 'Playing XI' && p.isPlayingXI) ||
          (statusFilter === 'Reserve' && !p.isPlayingXI);
        return matchesSearch && matchesRole && matchesStatus;
      });

      return (
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-6 sm:py-8 space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <div className="text-xs font-black uppercase text-[var(--hm-text-accent)]">{I18N[lang].permanentClubSquad}</div>
              <h1 className="text-2xl sm:text-3xl font-black">{state.clubSettings.shortName} — {I18N[lang].fullRosterTitle} ({state.players.length})</h1>
            </div>
            <button type="button" onClick={() => navigate('#/team')} className="px-4 py-2.5 rounded-2xl bg-[var(--hm-card)] border border-[var(--hm-border)] font-black text-xs inline-flex items-center gap-1.5">
              <Icon name="back" size={14} />
              <span>{I18N[lang].backToPlayingXI}</span>
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div className="relative">
              <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[var(--hm-muted)] pointer-events-none">
                <Icon name="search" size={14} />
              </span>
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder={I18N[lang].searchPlaceholder}
                className="w-full pl-9 pr-4 py-2.5 rounded-2xl bg-[var(--hm-card)] border border-[var(--hm-border)] text-xs font-semibold outline-none"
              />
            </div>
            <select value={roleFilter} onChange={(e) => setRoleFilter(e.target.value)} className="px-4 py-2.5 rounded-2xl bg-[var(--hm-card)] border border-[var(--hm-border)] text-xs font-bold outline-none">
              <option value="All">{I18N[lang].allRoles}</option>
              <option value="Batsman">{I18N[lang].roleBatsman}</option>
              <option value="Bowler">{I18N[lang].roleBowler}</option>
              <option value="All-Rounder">{I18N[lang].roleAllRounder}</option>
              <option value="Wicketkeeper">{I18N[lang].roleWicketkeeper}</option>
            </select>
            <select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)} className="px-4 py-2.5 rounded-2xl bg-[var(--hm-card)] border border-[var(--hm-border)] text-xs font-bold outline-none">
              <option value="All">{I18N[lang].allLabel} ({state.players.length})</option>
              <option value="Playing XI">{I18N[lang].playingXIBtn}</option>
              <option value="Reserve">{I18N[lang].reserveLabel}</option>
            </select>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {filtered.map((p) => (
              <div key={p.id} className="p-4 rounded-3xl bg-[var(--hm-card)] border border-[var(--hm-border)] flex flex-col justify-between gap-3 shadow-sm">
                <div className="flex items-center gap-3 min-w-0">
                  <PlayerAvatar player={p} size="md" />
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center justify-between gap-2">
                      <h3 className="font-black text-base truncate">{lang === 'ur' ? p.fullNameUr : p.fullName}</h3>
                      <span className="px-2.5 py-0.5 rounded-lg bg-[var(--hm-badge-bg)] text-[var(--hm-badge-text)] font-black text-xs shrink-0">#{p.jerseyNumber}</span>
                    </div>
                    <div className="text-xs font-bold text-[var(--hm-text-accent)] inline-flex items-center gap-1.5 mt-0.5">
                      <RoleIcon role={p.role} size={14} /> {translateRole(lang, p.role)}
                      {p.isCaptain && <span className="px-1.5 py-0.2 rounded bg-amber-400 text-stone-950 text-[10px] font-black">C</span>}
                      {p.isViceCaptain && <span className="px-1.5 py-0.2 rounded bg-stone-200 dark:bg-stone-700 text-[10px] font-black">VC</span>}
                    </div>
                    <div className="text-[11px] text-[var(--hm-muted)] mt-0.5">{p.city} • {p.isPlayingXI ? 'Playing XI' : I18N[lang].reserveLabel}</div>
                  </div>
                </div>
                <div className="grid grid-cols-3 gap-2 p-2.5 rounded-2xl bg-[var(--hm-surface)] text-center text-xs">
                  <div><div className="font-black">{p.historicalBaseStats.matches}</div><div className="text-[10px] text-[var(--hm-muted)]">Mat</div></div>
                  <div><div className="font-black text-[var(--hm-text-accent)]">{p.historicalBaseStats.runs}</div><div className="text-[10px] text-[var(--hm-muted)]">Runs</div></div>
                  <div><div className="font-black">{p.historicalBaseStats.wickets}</div><div className="text-[10px] text-[var(--hm-muted)]">Wkts</div></div>
                </div>
                <div className="flex items-center gap-2">
                  <button type="button" onClick={() => navigate(`#/player/${p.id}`)} style={{ backgroundColor: 'var(--hm-primary)' }} className="flex-1 py-2 rounded-xl text-amber-200 font-black text-xs">
                    {I18N[lang].viewProfile}
                  </button>
                  <button type="button" onClick={() => onOpenIdCard(p)} className="px-3 py-2 rounded-xl bg-amber-400 text-stone-950 font-black text-xs inline-flex items-center gap-1">
                    <Icon name="idCard" size={13} />
                    <span>ID</span>
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      );
    }

    function PlayerProfileView({ playerId, state, navigate, lang, onOpenIdCard }) {
      const [tab, setTab] = useState('overview');
      const player = state.players.find((p) => p.id === playerId);
      if (!player) return <p className="p-8 text-center">No published record available.</p>;
      const st = player.historicalBaseStats;
      const rates = computePlayerRates(st);
      const potmMatches = getPlayerPotmMatches(player, state.matches);

      const profileTabs = [
        { key: 'overview', icon: <Icon name="profile" size={13} /> },
        { key: 'batting', icon: <CricketIcon name="batting" size={13} /> },
        { key: 'bowling', icon: <CricketIcon name="bowling" size={13} /> },
        { key: 'fielding', icon: <CricketIcon name="catch" size={13} /> },
        { key: 'records', icon: <CricketIcon name="trophy" size={13} /> },
        { key: 'matchHistory', icon: <CricketIcon name="history" size={13} /> },
      ];

      return (
        <div className="max-w-5xl mx-auto px-4 sm:px-6 py-6 sm:py-8 space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <button type="button" hidden={state.websiteSettings.pageToggles.roster===false} onClick={() => navigate('#/roster')} className="text-xs font-black text-[var(--hm-text-accent)] inline-flex items-center gap-1.5">
              <Icon name="back" size={14} />
              <span>{I18N[lang].backToSquad}</span>
            </button>
            <button type="button" onClick={() => onOpenIdCard(player)} style={{ backgroundColor: 'var(--hm-secondary)' }} className="px-4 py-2 rounded-xl text-stone-950 font-black text-xs shadow inline-flex items-center gap-1.5">
              <Icon name="idCard" size={14} />
              <span>Official Player ID Card</span>
            </button>
          </div>

          <FormLine p={player} ur={lang==='ur'}/>
          <div className="p-6 rounded-3xl stadium-grid pitch-stripes text-white border border-amber-400/35 flex flex-col sm:flex-row items-center sm:items-start justify-between gap-5">
            <div className="flex flex-col sm:flex-row items-center sm:items-start gap-4 text-center sm:text-left">
              <PlayerAvatar player={player} size="lg" />
              <div className="space-y-1.5">
                <div className="flex flex-wrap items-center justify-center sm:justify-start gap-2">
                  <span className="px-3 py-0.5 rounded-full bg-amber-400 text-stone-950 font-black text-xs">#{player.jerseyNumber}</span>
                  {player.isCaptain && (
                    <span className="px-3 py-0.5 rounded-full bg-emerald-500 text-stone-950 font-black text-xs inline-flex items-center gap-1">
                      <Icon name="crown" size={12} />
                      <span>{I18N[lang].clubCaptainBadge}</span>
                    </span>
                  )}
                  <span className="px-3 py-0.5 rounded-full bg-white/15 text-amber-200 font-bold text-xs inline-flex items-center gap-1">
                    <RoleIcon role={player.role} size={13} /> {translateRole(lang, player.role)}
                  </span>
                </div>
                <h1 className="text-2xl sm:text-3xl font-black">{lang === 'ur' ? player.fullNameUr : player.fullName}</h1>
                <p className="text-xs text-amber-100/85">{player.battingStyle} • {player.bowlingStyle} • {player.city} (Joined {player.joinedYear})</p>
                {potmMatches.length > 0 && (
                  <div className="flex flex-wrap gap-1.5 pt-1">
                    {potmMatches.map((m) => (
                      <span key={m.id} className="px-2.5 py-0.5 rounded-full bg-amber-400/25 border border-amber-300/40 text-amber-200 text-[10px] font-black inline-flex items-center gap-1">
                        <Icon name="star" size={11} />
                        <span>POTM: {m.title}</span>
                      </span>
                    ))}
                  </div>
                )}
              </div>
            </div>
            <div className="grid grid-cols-3 gap-2 shrink-0">
              <div className="p-3 rounded-2xl bg-black/35 text-center"><div className="text-xl font-black text-amber-300">{st.runs}</div><div className="text-[10px]">Runs</div></div>
              <div className="p-3 rounded-2xl bg-black/35 text-center"><div className="text-xl font-black text-amber-300">{st.wickets}</div><div className="text-[10px]">Wickets</div></div>
              <div className="p-3 rounded-2xl bg-black/35 text-center"><div className="text-xl font-black text-amber-300">{Math.max(st.potm, potmMatches.length)}</div><div className="text-[10px]">POTM</div></div>
            </div>
          </div>

          <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar">
            {profileTabs.map((tObj) => (
              <button
                key={tObj.key}
                type="button"
                onClick={() => setTab(tObj.key)}
                className={`px-4 py-2 rounded-xl text-xs font-black whitespace-nowrap inline-flex items-center gap-1.5 ${
                  tab === tObj.key ? 'bg-[var(--hm-primary)] text-amber-200' : 'bg-[var(--hm-card)] border border-[var(--hm-border)]'
                }`}
              >
                {tObj.icon}
                <span>{I18N[lang][tObj.key] || tObj.key}</span>
              </button>
            ))}
          </div>

          <div className="p-6 rounded-3xl bg-[var(--hm-card)] border border-[var(--hm-border)] space-y-4">
            {tab === 'overview' && (
              <>
                <h2 className="font-black text-base">{I18N[lang].playerBioTitle}</h2>
                <p className="text-sm text-[var(--hm-muted)] leading-relaxed">{player.bio}</p>
                <div className="flex flex-wrap gap-2">
                  {(player.achievements || []).map((a, idx) => (
                    <span key={idx} className="px-3 py-1 rounded-xl bg-[var(--hm-badge-bg)] text-[var(--hm-badge-text)] font-bold text-xs inline-flex items-center gap-1.5">
                      <Icon name="award" size={13} />
                      <span>{a}</span>
                    </span>
                  ))}
                </div>
              </>
            )}

            {tab === 'batting' && (
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-center">
                {[
                  ['Matches', st.matches], ['Innings', st.innings], ['Not Outs', st.notOuts], ['Runs', st.runs],
                  ['Balls Faced', st.ballsFaced], ['Average', rates.batAvg], ['Strike Rate', rates.batSr], ['Highest Score', st.highestScore],
                  ['Fours (4s)', st.fours], ['Sixes (6s)', st.sixes], ['30s / 50s', `${st.thirties} / ${st.fifties}`], ['100s', st.hundreds],
                ].map(([k, v]) => (
                  <div key={k} className="p-3.5 rounded-2xl bg-[var(--hm-surface)] border border-[var(--hm-border)]">
                    <div className="text-lg font-black text-[var(--hm-text-accent)]">{v}</div>
                    <div className="text-[11px] font-bold text-[var(--hm-muted)]">{k}</div>
                  </div>
                ))}
              </div>
            )}

            {tab === 'bowling' && (
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-center">
                {[
                  ['Overs', st.oversBowled], ['Maidens', st.maidens], ['Runs Conceded', st.runsConceded], ['Wickets', st.wickets],
                  ['Best Bowling', rates.bestBowling], ['Economy', rates.bowlEcon], ['Bowling Avg', rates.bowlAvg], ['4W / 5W', `${st.fourWickets} / ${st.fiveWickets}`],
                ].map(([k, v]) => (
                  <div key={k} className="p-3.5 rounded-2xl bg-[var(--hm-surface)] border border-[var(--hm-border)]">
                    <div className="text-lg font-black text-[var(--hm-text-accent)]">{v}</div>
                    <div className="text-[11px] font-bold text-[var(--hm-muted)]">{k}</div>
                  </div>
                ))}
              </div>
            )}

            {tab === 'fielding' && (
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-center">
                {[
                  ['Catches', st.catches], ['Run-Outs', st.runOuts], ['Stumpings', st.stumpings], ['POTM Awards', Math.max(st.potm, potmMatches.length)],
                ].map(([k, v]) => (
                  <div key={k} className="p-3.5 rounded-2xl bg-[var(--hm-surface)] border border-[var(--hm-border)]">
                    <div className="text-lg font-black text-[var(--hm-text-accent)]">{v}</div>
                    <div className="text-[11px] font-bold text-[var(--hm-muted)]">{k}</div>
                  </div>
                ))}
              </div>
            )}

            {tab === 'records' && (
              <ul className="space-y-2 text-sm">
                {(player.achievements || []).map((a, idx) => (
                  <li key={idx} className="p-3 rounded-2xl bg-[var(--hm-surface)] font-bold inline-flex items-center gap-2 w-full">
                    <CricketIcon name="trophy" size={15} className="text-[var(--hm-text-accent)]" />
                    <span>{a}</span>
                  </li>
                ))}
              </ul>
            )}

            {tab === 'matchHistory' && (
              <div className="space-y-2">
                {state.matches.map((m) => {
                  const batRow = m.clubInnings.batting.find((b) => b.playerId === player.id);
                  const bowlRow = (m.opponentInnings?.bowling || []).find((b) => b.playerId === player.id);
                  return (
                    <div key={m.id} className="p-3.5 rounded-2xl bg-[var(--hm-surface)] border border-[var(--hm-border)] flex flex-wrap items-center justify-between gap-2 text-xs">
                      <div>
                        <div className="font-black">{m.title} ({m.date})</div>
                        <div className="text-[var(--hm-muted)]">vs {m.opponentName}</div>
                      </div>
                      <div className="font-black text-[var(--hm-text-accent)]">
                        {batRow ? `Bat: ${batRow.runs}(${batRow.balls})` : 'Bat: DNB'} • {bowlRow ? `Bowl: ${bowlRow.wickets}/${bowlRow.runs}` : 'Bowl: —'}
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      );
    }

    function MatchScoreboardPanel({ match, state, lang, onShare }) {
      if(match.broadcast)return <LiveCentre key={match.id} match={match} state={state} lang={lang} onShare={onShare} settings={state.broadcastSettings||{}}/>;
      const embedUrl = extractYouTubeEmbedUrl(match.youtubeUrl);
      const rules = getMatchRulesConfig(match);
      const { maxOvers, maxLegalBalls } = rules;
      const clubOvers = legalBallsToOvers(match.clubInnings.legalBalls);
      const oppOvers = legalBallsToOvers(match.opponentInnings.legalBalls);
      const activeInn = match.battingTeam === 'club' ? match.clubInnings : match.opponentInnings;
      const crr = activeInn.legalBalls > 0 ? ((activeInn.runs / activeInn.legalBalls) * 6).toFixed(2) : '0.00';
      const firstInnRuns = match.battingTeam === 'club' ? match.opponentInnings.runs : match.clubInnings.runs;
      const target = !rules.isMultiDay && match.currentInnings === 2
        ? (match.revisedTarget ? Number(match.revisedTarget) : firstInnRuns + 1)
        : null;
      const ballsRem = Math.max(0, maxLegalBalls - activeInn.legalBalls);
      const runsReq = target ? Math.max(0, target - activeInn.runs) : 0;
      const rrr = target && ballsRem > 0 && match.status === 'Live' ? ((runsReq / ballsRem) * 6).toFixed(2) : '—';
      const clubBowlers = match.opponentInnings?.bowling || [];
      const ppStatus = getPowerplayStatus(match, activeInn.legalBalls);
      const partnership = getCurrentPartnership(activeInn);
      const fowList = activeInn.fallOfWickets || [];

      return (
        <div className="space-y-5">
          <div className="p-6 rounded-3xl stadium-grid pitch-stripes text-white border border-amber-400/40 shadow-xl space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex flex-wrap items-center gap-2">
                <span className={`px-3 py-1 rounded-full text-[11px] font-black uppercase inline-flex items-center gap-1.5 ${match.status === 'Live' ? 'bg-red-600 text-white' : match.status === 'Completed' ? 'bg-emerald-600 text-white' : 'bg-amber-400 text-stone-950'}`}>
                  {match.status === 'Live' && <span className="w-2 h-2 rounded-full bg-white live-dot" />}
                  {match.status === 'Completed' && <CricketIcon name="trophy" size={12} />}
                  <span>{translateStatus(lang, match.status)}</span>
                </span>
                {match.liveState?.freeHit && match.status === 'Live' && (
                  <span className="px-2.5 py-1 rounded-full bg-orange-500 text-white font-black text-[10px] uppercase animate-pulse inline-flex items-center gap-1">
                    <Icon name="flame" size={12} />
                    <span>FREE HIT</span>
                  </span>
                )}
                {!rules.isMultiDay && match.status === 'Live' && (
                  <span className={`px-2.5 py-1 rounded-full font-black text-[10px] inline-flex items-center gap-1 ${ppStatus.active ? 'bg-amber-400 text-stone-950' : 'bg-white/15 text-amber-200'}`}>
                    <CricketIcon name="powerplay" size={12} />
                    <span>{ppStatus.label}</span>
                  </span>
                )}
                <span className="text-xs font-bold text-amber-200">{match.format==='Unknown'?'Format unlisted':match.format}{match.format==='Unknown'?'':!rules.isMultiDay ? ` (${maxOvers} Ov)` : ` (Inn ${match.currentInnings})`} • {match.date} • {match.venue}</span>
              </div>
              <button type="button" onClick={() => onShare(match)} style={{ backgroundColor: 'var(--hm-secondary)' }} className="px-4 py-2 rounded-xl text-stone-950 font-black text-xs shadow inline-flex items-center gap-1.5">
                <Icon name="share" size={14} />
                <span>{I18N[lang].shareBtn}</span>
              </button>
            </div>

            <h1 className="text-xl sm:text-3xl font-black">{match.title}</h1>
            <p className="text-xs text-amber-200">{match.tossSummary}</p>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className={`p-4 rounded-2xl border ${match.battingTeam === 'club' && match.status === 'Live' ? 'bg-amber-400/20 border-amber-300' : 'bg-black/35 border-white/15'}`}>
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2.5 min-w-0">
                    <ClubLogo logoUrl={state.clubSettings.logoUrl} size={36} />
                    <div className="min-w-0">
                      <div className="font-black text-sm truncate">{state.clubSettings.clubName}</div>
                      <div className="text-[11px] text-amber-200">{I18N[lang].homeClubLabel}</div>
                    </div>
                  </div>
                  <div className="text-right shrink-0">
                    <div className="text-2xl sm:text-3xl font-black text-amber-300">{match.clubInnings.runs}/{match.clubInnings.wickets}</div>
                    <div className="text-xs text-amber-100/80">Overs: {clubOvers}{match.format!=='Unknown'&&' / '+maxOvers+'.0'}</div>
                  </div>
                </div>
              </div>

              <div className={`p-4 rounded-2xl border ${match.battingTeam === 'opponent' && match.status === 'Live' ? 'bg-amber-400/20 border-amber-300' : 'bg-black/35 border-white/15'}`}>
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2.5 min-w-0">
                    {match.opponentLogoUrl ? (
                      <img src={match.opponentLogoUrl} alt={match.opponentName} className="w-9 h-9 hm-emblem shrink-0" />
                    ) : (
                      <div className="w-9 h-9 rounded-xl bg-white/15 font-black text-xs flex items-center justify-center shrink-0">{match.opponentShort || 'OPP'}</div>
                    )}
                    <div className="min-w-0">
                      <div className="font-black text-sm truncate">{match.opponentName}</div>
                      <div className="text-[11px] text-amber-200">{I18N[lang].opponentXILabel}</div>
                    </div>
                  </div>
                  <div className="text-right shrink-0">
                    <div className="text-2xl sm:text-3xl font-black">{match.opponentInnings.runs}/{match.opponentInnings.wickets}</div>
                    <div className="text-xs text-amber-100/80">Overs: {oppOvers}{match.format!=='Unknown'&&' / '+maxOvers+'.0'}</div>
                  </div>
                </div>
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2 p-3 rounded-2xl bg-black/40 border border-amber-400/30 text-xs">
              <span className="font-black text-emerald-300">{match.resultSummary}</span>
              <div className="flex flex-wrap items-center gap-3 font-bold text-amber-200">
                <span>Partnership: {partnership.runs} ({partnership.balls})</span>
                <span>CRR: {crr}</span>
                {target && <span>Target: {target} {match.status === 'Live' ? `• RRR: ${rrr}` : ''}</span>}
              </div>
            </div>

            {match.superOver && (
              <div className="p-3 rounded-2xl bg-amber-400/20 border border-amber-300 text-xs flex flex-wrap items-center justify-between gap-2">
                <span className="font-black text-amber-300 inline-flex items-center gap-1.5">
                  <Icon name="zap" size={13} />
                  <span>SUPER OVER: {match.superOver.resultSummary}</span>
                </span>
                <span className="font-bold">Inn 1: {match.superOver.inn1.runs}/{match.superOver.inn1.wickets} • Inn 2: {match.superOver.inn2.runs}/{match.superOver.inn2.wickets}</span>
              </div>
            )}

            {fowList.length > 0 && (
              <div className="text-[11px] text-amber-100/85 bg-black/25 px-3 py-2 rounded-xl">
                <strong className="text-amber-300">Fall of Wickets:</strong>{' '}
                {fowList.map((f) => `${f.wicket}-${f.runs} (${f.batterName}, ${f.overs} ov)`).join(' • ')}
              </div>
            )}

            {match.liveState?.recentBalls?.length > 0 && (
              <div className="flex flex-wrap items-center gap-1.5">
                <span className="text-[11px] font-black text-amber-200 mr-1">Recent Balls:</span>
                {match.liveState.recentBalls.slice(-10).map((b, i) => (
                  <span key={i} className={`px-2 min-w-[1.75rem] h-7 rounded-full flex items-center justify-center text-[11px] font-black ${String(b).includes('W') ? 'bg-red-600 text-white' : b === '4' || b === '6' ? 'bg-amber-400 text-stone-950' : 'bg-white/15 text-white'}`}>
                    {b}
                  </span>
                ))}
              </div>
            )}
          </div>

          {embedUrl && (
            <div className="p-4 rounded-3xl bg-[var(--hm-card)] border border-[var(--hm-border)] space-y-2">
              <div className="font-black text-sm text-[var(--hm-text-accent)] inline-flex items-center gap-2">
                <Icon name="video" size={16} />
                <span>Official Live Stream / Match Highlights</span>
              </div>
              <div className="aspect-video rounded-2xl overflow-hidden bg-black">
                <iframe src={embedUrl} title="Match Video" className="w-full h-full" allowFullScreen />
              </div>
            </div>
          )}

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
            <div className="p-5 rounded-3xl bg-[var(--hm-card)] border border-[var(--hm-border)] overflow-x-auto">
              <h3 className="font-black text-sm mb-3 text-[var(--hm-text-accent)] inline-flex items-center gap-2">
                <CricketIcon name="batting" size={16} />
                <span>{state.clubSettings.shortName} Batting Card</span>
              </h3>
              <table className="w-full text-xs text-left">
                <thead>
                  <tr className="border-b border-[var(--hm-border)] text-[var(--hm-muted)]">
                    <th className="py-2">Batter</th><th className="py-2 text-right">R</th><th className="py-2 text-right">B</th><th className="py-2 text-right">4s</th><th className="py-2 text-right">6s</th><th className="py-2 text-right">SR</th>
                  </tr>
                </thead>
                <tbody>
                  {match.clubInnings.batting.map((b, idx) => {
                    const pl = state.players.find((p) => p.id === b.playerId);
                    const sr = b.balls > 0 ? ((b.runs / b.balls) * 100).toFixed(1) : '0.0';
                    return (
                      <tr key={idx} className="border-b border-[var(--hm-border)]/50">
                        <td className="py-2.5 pr-2">
                          <div className="font-black">{pl ? pl.fullName : b.playerId} {!b.out ? '*' : ''}</div>
                          <div className="text-[10px] text-[var(--hm-muted)]">{b.dismissal}</div>
                        </td>
                        <td className="py-2.5 text-right font-black">{b.runs}</td>
                        <td className="py-2.5 text-right">{b.balls}</td>
                        <td className="py-2.5 text-right">{b.fours}</td>
                        <td className="py-2.5 text-right">{b.sixes}</td>
                        <td className="py-2.5 text-right">{sr}</td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>

            <div className="p-5 rounded-3xl bg-[var(--hm-card)] border border-[var(--hm-border)] overflow-x-auto">
              <h3 className="font-black text-sm mb-3 text-[var(--hm-text-accent)] inline-flex items-center gap-2">
                <CricketIcon name="bowling" size={16} />
                <span>{state.clubSettings.shortName} Bowling Card</span>
              </h3>
              <table className="w-full text-xs text-left">
                <thead>
                  <tr className="border-b border-[var(--hm-border)] text-[var(--hm-muted)]">
                    <th className="py-2">Bowler</th><th className="py-2 text-right">O</th><th className="py-2 text-right">M</th><th className="py-2 text-right">R</th><th className="py-2 text-right">W</th>
                  </tr>
                </thead>
                <tbody>
                  {clubBowlers.map((bw, idx) => {
                    const pl = bw.playerId ? state.players.find((p) => p.id === bw.playerId) : null;
                    return (
                      <tr key={idx} className="border-b border-[var(--hm-border)]/50">
                        <td className="py-2.5 font-black">{pl ? pl.fullName : bw.name || bw.playerId}</td>
                        <td className="py-2.5 text-right">{bw.overs}</td>
                        <td className="py-2.5 text-right">{bw.maidens}</td>
                        <td className="py-2.5 text-right">{bw.runs}</td>
                        <td className="py-2.5 text-right font-black text-[var(--hm-text-accent)]">{bw.wickets}</td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>

          {match.commentary?.length > 0 && (
            <div className="p-5 rounded-3xl bg-[var(--hm-card)] border border-[var(--hm-border)] space-y-2">
              <h3 className="font-black text-sm text-[var(--hm-text-accent)] inline-flex items-center gap-2">
                <Icon name="radio" size={16} />
                <span>Ball-by-Ball Commentary Feed</span>
              </h3>
              {match.commentary.map((line, idx) => (
                <div key={idx} className="p-2.5 rounded-xl bg-[var(--hm-surface)] text-xs font-medium">{line}</div>
              ))}
            </div>
          )}
        </div>
      );
    }

    function MatchesView({ state, navigate, lang, onShare }) {
      const [statusFilter, setStatusFilter] = useState('All');
      const [format,setFormat]=useState(''),[query,setQuery]=useState('');
      const filtered=state.matches.filter(m=>(statusFilter==='All'||m.status===statusFilter)&&(!format||format===m.format)&&[m.opponentName,m.venue,m.date].join(' ').toLowerCase().includes(query.trim().toLowerCase()));
      return (
        <div className="max-w-6xl mx-auto px-4 sm:px-6 py-6 sm:py-8 space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h1 className="text-2xl sm:text-3xl font-black">{I18N[lang].matchesFixturesTitle}</h1>
            <div className="flex flex-wrap gap-1.5">
              {['All', 'Live', 'Upcoming', 'Completed'].map((st) => (
                <button key={st} type="button" onClick={() => setStatusFilter(st)} className={`px-3.5 py-2 rounded-xl text-xs font-black ${statusFilter === st ? 'bg-[var(--hm-primary)] text-amber-200' : 'bg-[var(--hm-card)] border border-[var(--hm-border)]'}`}>
                  {I18N[lang][`status${st}`] || st}
                </button>
              ))}
            </div>
          </div>
          <div className="hm-insights">
            <input type="search" className="hm-stat-search" style={{margin:0}} aria-label="Find match" placeholder={lang==='ur'?'میچ تلاش کریں':'Find match'} value={query} onChange={e=>setQuery(e.target.value)}/>
            <select aria-label="Format" value={format} onChange={e=>setFormat(e.target.value)}><option value="">{lang==='ur'?'تمام فارمیٹ':'All formats'}</option>{['T20','ODI','Mini','Custom','Unknown'].map(x=><option key={x}>{x}</option>)}</select>
          </div>
          {!filtered.length&&<p>{lang==='ur'?'کوئی میچ نہیں':'No matches found.'}</p>}
          <div className="space-y-4">
            {filtered.map((m) => (
              <div key={m.id} className="p-5 rounded-3xl bg-[var(--hm-card)] border border-[var(--hm-border)] flex flex-col sm:flex-row sm:items-center justify-between gap-4 shadow-sm">
                <div className="space-y-1 min-w-0">
                  <div className="flex items-center gap-2">
                    <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-black uppercase ${m.status === 'Live' ? 'bg-red-600 text-white' : m.status === 'Completed' ? 'bg-emerald-600 text-white' : 'bg-[var(--hm-badge-bg)] text-[var(--hm-badge-text)]'}`}>
                      {translateStatus(lang, m.status)}
                    </span>
                    <span className="text-xs text-[var(--hm-muted)] font-bold">{m.format!=='Unknown'&&m.format+' · '+m.maxOvers+' ov · '}{m.date} • {m.venue}</span>
                  </div>
                  <h3 className="font-black text-base sm:text-lg truncate">{m.title}</h3>
                  <div className="text-sm font-black text-[var(--hm-text-accent)]">
                    {m.status==="Upcoming"?m.time:<>{state.clubSettings.shortName} ({m.clubInnings.runs}/{m.clubInnings.wickets}) vs {m.opponentName} ({m.opponentInnings.runs}/{m.opponentInnings.wickets})</>}
                  </div>
                  <div className="text-xs font-bold text-emerald-700 dark:text-emerald-400">{m.resultSummary}</div>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  <button type="button" onClick={() => navigate(`#/match/${m.id}`)} style={{ backgroundColor: 'var(--hm-primary)' }} className="px-4 py-2.5 rounded-xl text-amber-200 font-black text-xs">
                    {m.status === 'Live' ? I18N[lang].matchCenterBtn : I18N[lang].fullScorecardBtn}
                  </button>
                  <button type="button" onClick={() => onShare(m)} aria-label="Share Scorecard" className="px-3.5 py-2.5 rounded-xl bg-amber-400 text-stone-950 font-black text-xs flex items-center justify-center">
                    <Icon name="share" size={14} />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      );
    }

    function LiveScoreView({ state, lang, onShare }) {
      const liveMatches = state.matches.filter((m) => m.status === 'Live');
      const [selectedId, setSelectedId] = useState(liveMatches[0]?.id || state.matches[0]?.id);
      const activeMatch = liveMatches.find(m=>m.id===selectedId) || liveMatches[0];
      if(!activeMatch){
        const ur=lang==='ur',next=state.websiteSettings.pageToggles.matches!==false&&state.matches.find(m=>m.status==='Upcoming'&&Date.parse(m.startsAt)>Date.now());
        return <div className="max-w-4xl mx-auto px-4 py-8 text-center space-y-5">
          <h2 className="font-black text-xl">{ur?'اس وقت کوئی میچ لائیو نہیں ہے':'No live match right now'}</h2>
          {next&&<div className="hm-compare space-y-4">
            <b>{ur?'اگلا میچ':'Next match'} · {next.date} · {next.time}</b>
            <div className="sc-xi">
              {[[state.clubSettings.clubName,state.clubSettings.logoUrl],[next.opponentName,state.broadcastSettings?.boardLogos?.[next.id]]].map(([name,logo],i)=><div key={i}>
                {logo&&/^https?:/i.test(logo)&&<img className="hm-emblem mx-auto w-20 h-20 mb-2" src={logo} alt="" onError={e=>e.currentTarget.hidden=true}/>}
                <strong>{name}</strong></div>)}
            </div>
            <p>{[next.format!=='Unknown'&&next.format+' · '+next.maxOvers+' ov',next.venue].filter(Boolean).join(' · ')}</p>
          </div>}
          {state.websiteSettings.pageToggles.matches!==false&&<a className="inline-block px-4 py-3 rounded-xl font-bold border" href="#/matches">{ur?'تمام میچ':'View all matches'}</a>}
        </div>
      }
      return (
        <div className="max-w-6xl mx-auto px-4 sm:px-6 py-6 sm:py-8 space-y-5">
          {liveMatches.length > 1 && (
            <div className="flex gap-2 overflow-x-auto">
              {liveMatches.map((m) => (
                <button key={m.id} type="button" onClick={() => setSelectedId(m.id)} className={`px-4 py-2 rounded-xl text-xs font-black inline-flex items-center gap-1.5 ${activeMatch.id === m.id ? 'bg-red-600 text-white' : 'bg-[var(--hm-card)] border border-[var(--hm-border)]'}`}>
                  <CricketIcon name="live" size={12} />
                  <span>{m.title}</span>
                </button>
              ))}
            </div>
          )}
          {activeMatch && <MatchScoreboardPanel match={activeMatch} state={state} lang={lang} onShare={onShare} />}
        </div>
      );
    }

    function MatchDetailView({ matchId, state, navigate, lang, onShare }) {
      const match = state.matches.find((m) => m.id === matchId);
      if (!match) return <p className="p-8 text-center">No published record available.</p>;
      return (
        <div className="max-w-6xl mx-auto px-4 sm:px-6 py-6 sm:py-8 space-y-5">
          <button type="button" onClick={() => navigate('#/matches')} className="text-xs font-black text-[var(--hm-text-accent)] inline-flex items-center gap-1.5">
            <Icon name="back" size={14} />
            <span>{I18N[lang].backToMatches}</span>
          </button>
          <MatchScoreboardPanel match={match} state={state} lang={lang} onShare={onShare} />
        </div>
      );
    }

    function FormLine({p,ur}){
      const recent=(p.performances||[]).slice(0,5);
      if(!recent.length)return null;
      return <div className="form-line"><strong>{ur?'آخری پانچ میچ':'Last 5 · newest first'}</strong>
        {recent.map(r=><div key={r.match_id}><small>{r.vs}</small><b>{r.batted?r.runs+(r.not_out?'*':''):'DNB'} · {r.wickets}w</b></div>)}
      </div>
    }
    function CompareStats({players,ur}){
      const [a,setA]=useState(''),[b,setB]=useState('');
      if(players.length<2)return null;
      const left=players.find(x=>x.id===a)||players[0];
      const right=players.find(x=>x.id===b&&x!==left)||players.find(x=>x!==left);
      const choose=(p,set,other)=><select aria-label={set===setA?'Player A':'Player B'} value={p.id} onChange={ev=>{if(ev.target.value===other.id)(set===setA?setB:setA)(p.id);set(ev.target.value)}}>
        {players.map(x=><option key={x.id} value={x.id}>{ur?x.fullNameUr:x.fullName} #{x.jerseyNumber}</option>)}</select>;
      const values=p=>{
        const s=p.historicalBaseStats,r=computePlayerRates(s);
        return [s.matches,s.runs,s.ballsFaced?r.batSr:'—',s.wickets,s.bowling_balls?r.bowlEcon:'—',s.catches];
      };
      const l=values(left),r=values(right);
      return <details className="hm-compare"><summary>{ur?'کھلاڑیوں کا موازنہ':'Compare two players'}</summary>
        <div className="hm-pair">{choose(left,setA,right)}{choose(right,setB,left)}</div>
        {(ur?['میچ','رنز','اسٹرائیک ریٹ','وکٹیں','اکانومی','کیچ']:['Matches','Runs','Strike rate','Wickets','Economy','Catches']).map((label,i)=><div className="compare-row" key={label}><b>{l[i]}</b><span>{label}</span><b>{r[i]}</b></div>)}
        <div className="hm-pair"><FormLine p={left} ur={ur}/><FormLine p={right} ur={ur}/></div>
      </details>
    }
    function StatisticsView({ state, navigate, lang }) {
      const [sortBy, setSortBy] = useState('runs');
      const [season,setSeason]=useState(''),[format,setFormat]=useState(''),[query,setQuery]=useState('');
      const ur=lang==='ur';
      const seasons=React.useMemo(()=>[...new Set(state.players.flatMap(p=>(p.performances||[]).map(r=>r.season)))].filter(Boolean).sort().reverse(),[state.players]);
      const players=React.useMemo(()=>!season&&!format?state.players:state.players.flatMap(p=>{
        const rows=(p.performances||[]).filter(r=>(!season||r.season===season)&&(!format||r.format===format));
        return rows.length?[{...p,performances:rows,historicalBaseStats:state.summarize(rows)}]:[];
      }),[state.players,season,format]);
      const sorted = players.filter(p=>(p.fullName+' '+p.fullNameUr+' #'+p.jerseyNumber).toLowerCase().includes(query.trim().toLowerCase())).sort((a, b) => (Number(b.historicalBaseStats[sortBy]) || 0) - (Number(a.historicalBaseStats[sortBy]) || 0));
      const top6 = [...players].sort((a, b) => b.historicalBaseStats.runs - a.historicalBaseStats.runs).slice(0, 6);
      const maxRuns = Math.max(1, ...top6.map((p) => p.historicalBaseStats.runs));

      return (
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-6 sm:py-8 space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <div className="text-xs font-black uppercase text-[var(--hm-text-accent)]">{I18N[lang].autoStatsBadge}</div>
              <h1 className="text-2xl sm:text-3xl font-black inline-flex items-center gap-2">
                <Icon name="statistics" size={24} className="text-[var(--hm-text-accent)]" />
                <span>{I18N[lang].clubCareerStatsTitle}</span>
              </h1>
            </div>
            <div className="flex flex-wrap gap-1.5">
              {[['runs', I18N[lang].sortByRuns], ['wickets', I18N[lang].sortByWickets], ['matches', I18N[lang].sortByMatches], ['catches', I18N[lang].sortByCatches]].map(([k, lbl]) => (
                <button key={k} type="button" onClick={() => setSortBy(k)} className={`px-3.5 py-2 rounded-xl text-xs font-black ${sortBy === k ? 'bg-[var(--hm-primary)] text-amber-200' : 'bg-[var(--hm-card)] border border-[var(--hm-border)]'}`}>
                  {lbl}
                </button>
              ))}
            </div>
          </div>

          <div className="hm-insights">
            <select aria-label="Season" value={season} onChange={e=>setSeason(e.target.value)}><option value="">{ur?'تمام سیزن':'All seasons'}</option>{seasons.map(x=><option key={x}>{x}</option>)}</select>
            <select aria-label="Format" value={format} onChange={e=>setFormat(e.target.value)}><option value="">{ur?'تمام فارمیٹ':'All formats'}</option>{['T20','ODI','Mini','Custom','Unknown'].map(x=><option key={x}>{x}</option>)}</select>
          </div>
          <CompareStats players={players} ur={ur}/>
          {!players.length&&<p>{ur?'کوئی ریکارڈ نہیں':'No player records for this selection.'}</p>}
          <div className="p-5 rounded-3xl bg-[var(--hm-card)] border border-[var(--hm-border)] space-y-3">
            <h2 className="font-black text-sm text-[var(--hm-text-accent)] inline-flex items-center gap-2">
              <Icon name="analytics" size={16} />
              <span>{I18N[lang].top6RunScorers}</span>
            </h2>
            <div className="space-y-2.5">
              {top6.map((p) => (
                <div key={p.id} className="space-y-1">
                  <div className="flex justify-between text-xs font-black">
                    <span>{lang === 'ur' ? p.fullNameUr : p.fullName} (#{p.jerseyNumber})</span>
                    <span className="text-[var(--hm-text-accent)]">{p.historicalBaseStats.runs} {I18N[lang].runsLabel}</span>
                  </div>
                  <div className="w-full h-2.5 rounded-full bg-[var(--hm-surface)] overflow-hidden">
                    <div style={{ width: `${(p.historicalBaseStats.runs / maxRuns) * 100}%`, backgroundColor: 'var(--hm-secondary)' }} className="h-full rounded-full" />
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="p-5 rounded-3xl bg-[var(--hm-card)] border border-[var(--hm-border)] overflow-x-auto">
            <input type="search" className="hm-stat-search" aria-label="Find player" placeholder={ur?'نام یا جرسی نمبر':'Find player by name or jersey'} value={query} onChange={e=>setQuery(e.target.value)}/>
            {!sorted.length&&<p>{ur?'کوئی کھلاڑی نہیں':'No matching players'}</p>}
            <table className="w-full text-xs text-left">
              <thead>
                <tr className="border-b border-[var(--hm-border)] text-[var(--hm-muted)]">
                  <th className="py-2.5">Player</th><th className="py-2.5 text-right">Mat</th><th className="py-2.5 text-right">Runs</th><th className="py-2.5 text-right">HS</th><th className="py-2.5 text-right">Avg</th><th className="py-2.5 text-right">SR</th><th className="py-2.5 text-right">Wkts</th><th className="py-2.5 text-right">Best</th><th className="py-2.5 text-right">Econ</th><th className="py-2.5 text-right">Ct</th>
                </tr>
              </thead>
              <tbody>
                {sorted.map((p) => {
                  const r = computePlayerRates(p.historicalBaseStats);
                  return (
                    <tr key={p.id} onClick={() => navigate(`#/player/${p.id}`)} className="border-b border-[var(--hm-border)]/50 hover:bg-[var(--hm-surface)] cursor-pointer">
                      <td className="py-2.5 pr-3 font-black">{lang === 'ur' ? p.fullNameUr : p.fullName} <span className="text-[10px] text-[var(--hm-muted)]">#{p.jerseyNumber}</span></td>
                      <td className="py-2.5 text-right">{p.historicalBaseStats.matches}</td>
                      <td className="py-2.5 text-right font-black text-[var(--hm-text-accent)]">{p.historicalBaseStats.runs}</td>
                      <td className="py-2.5 text-right">{p.historicalBaseStats.highestScore}</td>
                      <td className="py-2.5 text-right">{r.batAvg}</td>
                      <td className="py-2.5 text-right">{r.batSr}</td>
                      <td className="py-2.5 text-right font-black">{p.historicalBaseStats.wickets}</td>
                      <td className="py-2.5 text-right">{r.bestBowling}</td>
                      <td className="py-2.5 text-right">{r.bowlEcon}</td>
                      <td className="py-2.5 text-right">{p.historicalBaseStats.catches}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      );
    }

    function RecordsView({ state, navigate, lang }) {
      if (!state.players.length) return <p className="p-8">No records yet.</p>;
      const topRuns = [...state.players].sort((a, b) => b.historicalBaseStats.runs - a.historicalBaseStats.runs)[0];
      const topWkts = [...state.players].sort((a, b) => b.historicalBaseStats.wickets - a.historicalBaseStats.wickets)[0];
      const topCatches = [...state.players].sort((a, b) => b.historicalBaseStats.catches - a.historicalBaseStats.catches)[0];
      const topPotm = [...state.players].sort((a, b) => b.historicalBaseStats.potm - a.historicalBaseStats.potm)[0];
      const highest = [...state.players].sort((a,b)=>parseInt(b.historicalBaseStats.highestScore)-parseInt(a.historicalBaseStats.highestScore))[0];
      const best = [...state.players].sort((a,b)=>b.historicalBaseStats.bestWickets-a.historicalBaseStats.bestWickets || a.historicalBaseStats.bestRuns-b.historicalBaseStats.bestRuns)[0];
      const cards = [
        { title: 'Most Career Runs', val: `${topRuns.historicalBaseStats.runs} Runs`, player: topRuns },
        { title: 'Highest Individual Score', val: `${highest.historicalBaseStats.highestScore} Runs`, player: highest },
        { title: 'Most Career Wickets', val: `${topWkts.historicalBaseStats.wickets} Wickets`, player: topWkts },
        { title: 'Best Bowling Figures', val: `${best.historicalBaseStats.bestWickets}/${best.historicalBaseStats.bestRuns}`, player: best },
        { title: 'Most Fielding Catches', val: `${topCatches.historicalBaseStats.catches} Catches`, player: topCatches },
        { title: 'Most Player of the Match Awards', val: `${topPotm.historicalBaseStats.potm} POTM`, player: topPotm },
      ];
      return (
        <div className="max-w-6xl mx-auto px-4 sm:px-6 py-6 sm:py-8 space-y-5">
          <h1 className="text-2xl sm:text-3xl font-black inline-flex items-center gap-2.5">
            <CricketIcon name="trophy" size={26} className="text-[var(--hm-text-accent)]" />
            <span>{I18N[lang].allTimeRecordsTitle}</span>
          </h1>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {cards.map((c, idx) => (
              <button key={idx} type="button" onClick={() => navigate(`#/player/${c.player.id}`)} className="p-5 rounded-3xl bg-[var(--hm-card)] border border-[var(--hm-border)] hover:border-[var(--hm-secondary)] text-left space-y-3 shadow-sm">
                <div className="text-xs font-black uppercase text-[var(--hm-text-accent)]">{c.title}</div>
                <div className="text-2xl font-black">{c.val}</div>
                <div className="flex items-center gap-2.5 pt-1">
                  <PlayerAvatar player={c.player} size="xs" />
                  <span className="text-xs font-bold truncate">{lang === 'ur' ? c.player.fullNameUr : c.player.fullName} (#{c.player.jerseyNumber})</span>
                </div>
              </button>
            ))}
          </div>
        </div>
      );
    }

    function TournamentsView({ state, navigate, lang }) {
      return (
        <div className="max-w-6xl mx-auto px-4 sm:px-6 py-6 sm:py-8 space-y-5">
          <h1 className="text-2xl sm:text-3xl font-black inline-flex items-center gap-2.5">
            <CricketIcon name="tournament" size={26} className="text-[var(--hm-text-accent)]" />
            <span>{I18N[lang].tournamentsTitle}</span>
          </h1>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            {state.tournaments.map((tr) => (
              <div key={tr.id} className="p-6 rounded-3xl bg-[var(--hm-card)] border border-[var(--hm-border)] space-y-3">
                <div className="flex items-center justify-between">
                  <span className="px-3 py-0.5 rounded-full bg-[var(--hm-badge-bg)] text-[var(--hm-badge-text)] font-black text-xs">{tr.status}</span>
                  <span className="text-xs font-bold text-[var(--hm-muted)]">{tr.format} • {tr.season}</span>
                </div>
                <h2 className="text-xl font-black">{tr.title}</h2>
                <p className="text-xs text-[var(--hm-muted)] leading-relaxed">{tr.description}</p>
                <button type="button" onClick={() => navigate(`#/tournament/${tr.slug}`)} style={{ backgroundColor: 'var(--hm-primary)' }} className="px-4 py-2.5 rounded-xl text-amber-200 font-black text-xs inline-flex items-center gap-1.5">
                  <span>{I18N[lang].viewStandingsBtn}</span>
                  <Icon name="next" size={14} />
                </button>
              </div>
            ))}
          </div>
        </div>
      );
    }

    function TournamentDetailView({ slug, state, navigate }) {
      const tr = state.tournaments.find((t) => t.slug === slug);
      if (!tr) return <p className="p-8 text-center">No published record available.</p>;
      return (
        <div className="max-w-5xl mx-auto px-4 sm:px-6 py-6 sm:py-8 space-y-5">
          <button type="button" onClick={() => navigate('#/tournaments')} className="text-xs font-black text-[var(--hm-text-accent)] inline-flex items-center gap-1.5">
            <Icon name="back" size={14} />
            <span>Back to Tournaments</span>
          </button>
          <div className="p-6 rounded-3xl stadium-grid text-white space-y-2">
            <div className="text-xs font-black text-amber-300">{tr.format} • {tr.venue}</div>
            <h1 className="text-2xl sm:text-3xl font-black">{tr.title}</h1>
            <p className="text-xs text-amber-100/85">{tr.description}</p>
          </div>
          <div className="p-5 rounded-3xl bg-[var(--hm-card)] border border-[var(--hm-border)] overflow-x-auto">
            <h2 className="font-black text-base mb-3">Points Table</h2>
            <table className="w-full text-xs text-left">
              <thead>
                <tr className="border-b border-[var(--hm-border)] text-[var(--hm-muted)]">
                  <th className="py-2">Team</th><th className="py-2 text-right">P</th><th className="py-2 text-right">W</th><th className="py-2 text-right">L</th><th className="py-2 text-right">NRR</th><th className="py-2 text-right">PTS</th>
                </tr>
              </thead>
              <tbody>
                {tr.standings.map((row, idx) => (
                  <tr key={idx} className="border-b border-[var(--hm-border)]/50">
                    <td className="py-2.5 font-black">{idx + 1}. {row.team}</td>
                    <td className="py-2.5 text-right">{row.played}</td>
                    <td className="py-2.5 text-right">{row.won}</td>
                    <td className="py-2.5 text-right">{row.lost}</td>
                    <td className="py-2.5 text-right">{row.nrr}</td>
                    <td className="py-2.5 text-right font-black text-[var(--hm-text-accent)]">{row.points}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      );
    }

    function NewsView({ state, navigate, lang }) {
      return (
        <div className="max-w-6xl mx-auto px-4 sm:px-6 py-6 sm:py-8 space-y-5">
          <h1 className="text-2xl sm:text-3xl font-black inline-flex items-center gap-2.5">
            <Icon name="news" size={24} className="text-[var(--hm-text-accent)]" />
            <span>{I18N[lang].newsTitle}</span>
          </h1>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            {state.news.filter((n) => n.status === 'published').map((n) => (
              <div key={n.id} className="p-6 rounded-3xl bg-[var(--hm-card)] border border-[var(--hm-border)] space-y-3">
                <div className="text-xs font-bold text-[var(--hm-text-accent)]">{n.date} • {n.author}</div>
                <h2 className="text-lg font-black">{n.title}</h2>
                <p className="text-xs text-[var(--hm-muted)] leading-relaxed">{n.excerpt}</p>
                <button type="button" onClick={() => navigate(`#/news/${n.slug}`)} className="text-xs font-black text-[var(--hm-text-accent)] inline-flex items-center gap-1">
                  <span>{I18N[lang].readFullStory}</span>
                  <Icon name="next" size={13} />
                </button>
              </div>
            ))}
          </div>
        </div>
      );
    }

    function NewsDetailView({ slug, state, navigate }) {
      const article = state.news.find((n) => n.slug === slug);
      if (!article) return <p className="p-8 text-center">No published record available.</p>;
      return (
        <div className="max-w-4xl mx-auto px-4 sm:px-6 py-6 sm:py-8 space-y-4">
          <button type="button" onClick={() => navigate('#/news')} className="text-xs font-black text-[var(--hm-text-accent)] inline-flex items-center gap-1.5">
            <Icon name="back" size={14} />
            <span>Back to News</span>
          </button>
          <article className="p-6 sm:p-8 rounded-3xl bg-[var(--hm-card)] border border-[var(--hm-border)] space-y-4">
            <div className="text-xs font-bold text-[var(--hm-text-accent)]">{article.date} • {article.author}</div>
            <h1 className="text-2xl sm:text-3xl font-black">{article.title}</h1>
            <p className="text-sm leading-relaxed text-[var(--hm-muted)]">{article.content}</p>
          </article>
        </div>
      );
    }

    function GalleryView({ state, lang }) {
      const [album,selectAlbum]=useState('');
      const [activeImg, setActiveImg] = useState(null);
      return (
        <div className="max-w-6xl mx-auto px-4 sm:px-6 py-6 sm:py-8 space-y-5">
          <h1 className="text-2xl sm:text-3xl font-black inline-flex items-center gap-2.5">
            <Icon name="gallery" size={24} className="text-[var(--hm-text-accent)]" />
            <span>{I18N[lang].galleryTitle}</span>
          </h1>
          <div className="hm-tabs">{['',...new Set(state.gallery.map(g=>g.category).filter(Boolean))].map(c=><button key={c} aria-pressed={album===c} onClick={()=>selectAlbum(c)}>{c||'All albums'}</button>)}</div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {state.gallery.filter(g=>!album||g.category===album).map((g) => (
              <button key={g.id} type="button" onClick={() => setActiveImg(g)} className="rounded-3xl overflow-hidden bg-[var(--hm-card)] border border-[var(--hm-border)] text-left shadow-sm group">
                <img loading="lazy" src={g.imageUrl} alt={g.title} className="w-full h-52 object-cover group-hover:scale-105 transition duration-300" />
                <div className="p-4">
                  <div className="text-[10px] font-black uppercase text-[var(--hm-text-accent)]">{g.category} • {g.date}</div>
                  <div className="font-black text-sm mt-0.5">{g.title}</div>
                </div>
              </button>
            ))}
          </div>
          <AdminModal open={Boolean(activeImg)} title={activeImg?.title || ''} subtitle={activeImg?.date} onClose={() => setActiveImg(null)} maxWidth="max-w-3xl">
            {activeImg && (
              <>
                <img src={activeImg.imageUrl} alt={activeImg.title} className="w-full rounded-2xl max-h-[65vh] object-contain bg-black" />
                <p className="text-xs text-[var(--hm-muted)]">{activeImg.caption}</p>
              </>
            )}
          </AdminModal>
        </div>
      );
    }

    function PollsView({ state, onVotePoll, lang }) {
      const [votedPolls, setVotedPolls] = useState({});
      return (
        <div className="max-w-4xl mx-auto px-4 sm:px-6 py-6 sm:py-8 space-y-5">
          <h1 className="text-2xl sm:text-3xl font-black inline-flex items-center gap-2.5">
            <Icon name="polls" size={24} className="text-[var(--hm-text-accent)]" />
            <span>{I18N[lang].pollsTitle}</span>
          </h1>
          {state.polls.map((poll) => {
            const totalVotes = poll.options.reduce((s, o) => s + o.votes, 0);
            const hasVoted = Boolean(votedPolls[poll.id]);
            return (
              <div key={poll.id} className="p-6 rounded-3xl bg-[var(--hm-card)] border border-[var(--hm-border)] space-y-4">
                <div className="flex items-center justify-between">
                  <span className="px-3 py-0.5 rounded-full bg-emerald-600/15 text-emerald-700 dark:text-emerald-300 font-black text-xs">
                    {poll.status === 'active' ? I18N[lang].votingOpen : I18N[lang].closedLabel}
                  </span>
                  <span className="text-xs font-bold text-[var(--hm-muted)]">{hasVoted ? 'Vote recorded' : 'Select one option'}</span>
                </div>
                <h2 className="text-lg font-black">{poll.question}</h2>
                <div className="space-y-2.5">
                  {poll.options.map((opt) => {
                    const pct = Math.round((opt.votes / Math.max(1,totalVotes)) * 100);
                    return (
                      <button
                        key={opt.id}
                        type="button"
                        disabled={hasVoted || poll.status !== 'active'}
                        onClick={async () => {
                          if (!await onVotePoll(poll.id, opt.id)) return;
                          setVotedPolls((prev) => ({ ...prev, [poll.id]: opt.id }));
                        }}
                        className="w-full p-3.5 rounded-2xl bg-[var(--hm-surface)] border border-[var(--hm-border)] hover:border-[var(--hm-secondary)] text-left space-y-1.5"
                      >
                        <div className="flex justify-between text-xs font-black">
                          <span className="inline-flex items-center gap-1.5">
                            <span>{opt.text}</span>
                            {votedPolls[poll.id] === opt.id && <Icon name="success" size={14} className="text-emerald-600" />}
                          </span>
                          <span>{pct}% ({opt.votes})</span>
                        </div>
                        <div className="w-full h-2 rounded-full bg-stone-200 dark:bg-stone-800 overflow-hidden">
                          <div style={{ width: `${pct}%`, backgroundColor: 'var(--hm-secondary)' }} className="h-full rounded-full" />
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>
            );
          })}
        </div>
      );
    }

    function SponsorsView({ state, lang }) {
      return (
        <div className="max-w-5xl mx-auto px-4 sm:px-6 py-6 sm:py-8 space-y-5">
          <h1 className="text-2xl sm:text-3xl font-black inline-flex items-center gap-2.5">
            <Icon name="sponsors" size={24} className="text-[var(--hm-text-accent)]" />
            <span>{I18N[lang].sponsorsTitle}</span>
          </h1>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            {state.sponsors.map((sp) => (
              <div key={sp.id} className="p-6 rounded-3xl bg-[var(--hm-card)] border border-[var(--hm-border)] text-center space-y-2">
                <div className="text-lg font-black text-[var(--hm-text-accent)]">{sp.logoText}</div>
                <div className="font-bold text-sm">{sp.name}</div>
                <div className="text-xs text-[var(--hm-muted)]">{sp.tier}</div>
              </div>
            ))}
          </div>
        </div>
      );
    }

    function JoinClubView({ state, onSubmitRegistration, lang, onToast }) {
      const nextFreeJersey = getNextAvailableJersey(state.players);
      const [form, setForm] = useState({
        fullName: '', fatherName: '', phone: '', email: '', age: '20', role: 'Batsman',
        preferredJersey: nextFreeJersey, battingStyle: 'Right-Hand Bat', bowlingStyle: 'Right-Arm Medium',
        city: 'Kot Radha Kishan', previousClub: '', photoUrl: '', bio: '',
      });
      const [submitted, setSubmitted] = useState(false);

      const jerseyConflict = findJerseyOwner(state.players, form.preferredJersey);

      const handleSubmit = async (e) => {
        e.preventDefault();
        if (!form.fullName.trim() || !form.fatherName.trim() || !form.phone.trim()) {
          onToast('Please fill all required fields.');
          return;
        }
        if (jerseyConflict) {
          onToast(`Jersey #${form.preferredJersey} is already assigned to ${jerseyConflict.fullName}. Please pick a unique jersey #.`);
          return;
        }
        if (!await onSubmitRegistration({ ...form, preferredJersey: Number(form.preferredJersey) || nextFreeJersey })) return;
        setSubmitted(true);
        onToast('Registration submitted! Pending Admin inspection & approval.');
      };

      return (
        <div className="max-w-3xl mx-auto px-4 sm:px-6 py-6 sm:py-8 space-y-5">
          <div className="p-6 rounded-3xl stadium-grid text-white space-y-1.5">
            <div className="text-xs font-black text-amber-300 uppercase">{I18N[lang].joinSubBadge}</div>
            <h1 className="text-2xl sm:text-3xl font-black">{I18N[lang].joinTitlePrefix} {state.clubSettings.clubName}</h1>
          </div>

          {submitted ? (
            <div className="p-8 rounded-3xl bg-[var(--hm-card)] border border-emerald-500/40 text-center space-y-3">
              <div className="w-14 h-14 mx-auto rounded-2xl bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 flex items-center justify-center">
                <Icon name="success" size={32} />
              </div>
              <h2 className="text-xl font-black text-emerald-700 dark:text-emerald-400">Application Received (Status: Pending Admin Inspection)</h2>
              <p className="text-xs text-[var(--hm-muted)]">Our Selection Committee will inspect all your submitted details and approve your official squad entry.</p>
              <button type="button" onClick={() => setSubmitted(false)} className="px-5 py-2.5 rounded-xl bg-[var(--hm-primary)] text-amber-200 font-black text-xs">Submit Another Application</button>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="p-6 rounded-3xl bg-[var(--hm-card)] border border-[var(--hm-border)] space-y-4 text-xs">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div><label className="font-bold block mb-1">{I18N[lang].fullNameLabel}</label><input required value={form.fullName} onChange={(e) => setForm({ ...form, fullName: e.target.value })} className="w-full p-2.5 rounded-xl bg-[var(--hm-surface)] border border-[var(--hm-border)]" /></div>
                <div><label className="font-bold block mb-1">{I18N[lang].fatherNameLabel}</label><input required value={form.fatherName} onChange={(e) => setForm({ ...form, fatherName: e.target.value })} className="w-full p-2.5 rounded-xl bg-[var(--hm-surface)] border border-[var(--hm-border)]" /></div>
                <div><label className="font-bold block mb-1">{I18N[lang].phoneInputLabel}</label><input required value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} className="w-full p-2.5 rounded-xl bg-[var(--hm-surface)] border border-[var(--hm-border)]" /></div>
                <div><label className="font-bold block mb-1">{I18N[lang].emailInputLabel}</label><input type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} className="w-full p-2.5 rounded-xl bg-[var(--hm-surface)] border border-[var(--hm-border)]" /></div>
                <div><label className="font-bold block mb-1">{I18N[lang].ageLabel}</label><input required type="number" min="12" max="55" value={form.age} onChange={(e) => setForm({ ...form, age: e.target.value })} className="w-full p-2.5 rounded-xl bg-[var(--hm-surface)] border border-[var(--hm-border)]" /></div>
                <div><label className="font-bold block mb-1">{I18N[lang].cityLabel}</label><input required value={form.city} onChange={(e) => setForm({ ...form, city: e.target.value })} className="w-full p-2.5 rounded-xl bg-[var(--hm-surface)] border border-[var(--hm-border)]" /></div>
                <div>
                  <label className="font-bold block mb-1">{I18N[lang].playingRoleLabel}</label>
                  <select value={form.role} onChange={(e) => setForm({ ...form, role: e.target.value })} className="w-full p-2.5 rounded-xl bg-[var(--hm-surface)] border border-[var(--hm-border)]">
                    <option value="Batsman">Batsman</option><option value="Bowler">Bowler</option><option value="All-Rounder">All-Rounder</option><option value="Wicketkeeper">Wicketkeeper</option>
                  </select>
                </div>
                <div>
                  <label className="font-bold block mb-1">{I18N[lang].preferredJerseyLabel}</label>
                  <input type="number" min="1" max="999" value={form.preferredJersey} onChange={(e) => setForm({ ...form, preferredJersey: e.target.value })} className={`w-full p-2.5 rounded-xl bg-[var(--hm-surface)] border ${jerseyConflict ? 'border-red-500' : 'border-[var(--hm-border)]'}`} />
                  {jerseyConflict && (
                    <div className="mt-1 p-2 rounded-xl bg-red-500/15 border border-red-500/40 text-red-700 dark:text-red-300 text-[11px] font-bold flex items-center justify-between gap-2">
                      <span className="inline-flex items-center gap-1">
                        <Icon name="warning" size={14} />
                        <span>#{form.preferredJersey} belongs to {jerseyConflict.fullName}</span>
                      </span>
                      <button type="button" onClick={() => setForm({ ...form, preferredJersey: getNextAvailableJersey(state.players) })} className="px-2 py-0.5 rounded bg-red-600 text-white font-black shrink-0">Use Free #{getNextAvailableJersey(state.players)}</button>
                    </div>
                  )}
                </div>
                <div><label className="font-bold block mb-1">{I18N[lang].battingStyleLabel}</label><input value={form.battingStyle} onChange={(e) => setForm({ ...form, battingStyle: e.target.value })} className="w-full p-2.5 rounded-xl bg-[var(--hm-surface)] border border-[var(--hm-border)]" /></div>
                <div><label className="font-bold block mb-1">{I18N[lang].bowlingStyleLabel}</label><input value={form.bowlingStyle} onChange={(e) => setForm({ ...form, bowlingStyle: e.target.value })} className="w-full p-2.5 rounded-xl bg-[var(--hm-surface)] border border-[var(--hm-border)]" /></div>
              </div>
              <div><label className="font-bold block mb-1">{I18N[lang].prevClubLabel}</label><input value={form.previousClub} onChange={(e) => setForm({ ...form, previousClub: e.target.value })} className="w-full p-2.5 rounded-xl bg-[var(--hm-surface)] border border-[var(--hm-border)]" /></div>
              <div>
                <label className="font-bold block mb-1">Player Portrait Photo (Optional)</label>
                <input type="file" accept="image/*" onChange={(e) => handleImageUpload(e.target.files?.[0], (url) => setForm({ ...form, photoUrl: url }))} className="text-xs" />
              </div>
              <div><label className="font-bold block mb-1">{I18N[lang].shortBioLabel}</label><textarea rows="3" value={form.bio} onChange={(e) => setForm({ ...form, bio: e.target.value })} className="w-full p-2.5 rounded-xl bg-[var(--hm-surface)] border border-[var(--hm-border)]" /></div>
              <button type="submit" disabled={Boolean(jerseyConflict)} style={{ backgroundColor: 'var(--hm-primary)' }} className="w-full py-3.5 rounded-2xl text-amber-200 font-black text-sm shadow disabled:opacity-50">
                {I18N[lang].submitAppBtn}
              </button>
            </form>
          )}
        </div>
      );
    }

    function ContactView({ state, onSubmitMessage, lang, onToast }) {
      const [form, setForm] = useState({ name: '', phone: '', email: '', category: 'Friendly Match Challenge', organization: '', subject: '', message: '' });
      const [sent, setSent] = useState(false);

      const handleSubmit = async (e) => {
        e.preventDefault();
        if (!form.name.trim() || !form.phone.trim() || !form.message.trim()) {
          onToast('Please complete all required inquiry fields.');
          return;
        }
        if (!await onSubmitMessage(form)) return;
        setSent(true);
        onToast('Inquiry sent! Pending Admin inspection & response.');
      };

      return (
        <div className="max-w-4xl mx-auto px-4 sm:px-6 py-6 sm:py-8 space-y-5">
          <div className="p-6 rounded-3xl stadium-grid text-white space-y-1.5">
            <h1 className="text-2xl sm:text-3xl font-black">{I18N[lang].contactTitle}</h1>
            <p className="text-xs text-amber-100/85">{I18N[lang].contactDesc}</p>
          </div>
          {sent ? (
            <div className="p-8 rounded-3xl bg-[var(--hm-card)] border border-emerald-500/40 text-center space-y-3">
              <div className="w-14 h-14 mx-auto rounded-2xl bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 flex items-center justify-center">
                <Icon name="success" size={32} />
              </div>
              <h2 className="text-xl font-black text-emerald-700 dark:text-emerald-400">Message Logged for Admin Inspection</h2>
              <button type="button" onClick={() => setSent(false)} className="px-5 py-2.5 rounded-xl bg-[var(--hm-primary)] text-amber-200 font-black text-xs">Send Another Inquiry</button>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="p-6 rounded-3xl bg-[var(--hm-card)] border border-[var(--hm-border)] space-y-4 text-xs">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div><label className="font-bold block mb-1">{I18N[lang].yourNameLabel}</label><input required value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} className="w-full p-2.5 rounded-xl bg-[var(--hm-surface)] border border-[var(--hm-border)]" /></div>
                <div><label className="font-bold block mb-1">{I18N[lang].phoneInputLabel}</label><input required value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} className="w-full p-2.5 rounded-xl bg-[var(--hm-surface)] border border-[var(--hm-border)]" /></div>
                <div><label className="font-bold block mb-1">{I18N[lang].emailInputLabel}</label><input type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} className="w-full p-2.5 rounded-xl bg-[var(--hm-surface)] border border-[var(--hm-border)]" /></div>
                <div>
                  <label className="font-bold block mb-1">{I18N[lang].inquiryCategoryLabel}</label>
                  <select value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })} className="w-full p-2.5 rounded-xl bg-[var(--hm-surface)] border border-[var(--hm-border)]">
                    <option>Friendly Match Challenge</option><option>Tournament Entry</option><option>Sponsorship &amp; Partnership</option><option>Player Trials</option><option>General Inquiry</option>
                  </select>
                </div>
                <div><label className="font-bold block mb-1">{I18N[lang].orgNameLabel}</label><input value={form.organization} onChange={(e) => setForm({ ...form, organization: e.target.value })} className="w-full p-2.5 rounded-xl bg-[var(--hm-surface)] border border-[var(--hm-border)]" /></div>
                <div><label className="font-bold block mb-1">{I18N[lang].subjectLabel}</label><input required value={form.subject} onChange={(e) => setForm({ ...form, subject: e.target.value })} className="w-full p-2.5 rounded-xl bg-[var(--hm-surface)] border border-[var(--hm-border)]" /></div>
              </div>
              <div><label className="font-bold block mb-1">{I18N[lang].messageLabel}</label><textarea required rows="4" value={form.message} onChange={(e) => setForm({ ...form, message: e.target.value })} className="w-full p-2.5 rounded-xl bg-[var(--hm-surface)] border border-[var(--hm-border)]" /></div>
              <button type="submit" style={{ backgroundColor: 'var(--hm-primary)' }} className="w-full py-3.5 rounded-2xl text-amber-200 font-black text-sm shadow">{I18N[lang].sendMsgBtn}</button>
            </form>
          )}
        </div>
      );
    }

    function AboutView({ state, lang }) {
      return (
        <div className="max-w-4xl mx-auto px-4 sm:px-6 py-6 sm:py-8 space-y-5">
          <div className="p-6 rounded-3xl stadium-grid text-white flex items-center gap-4">
            <ClubLogo logoUrl={state.clubSettings.logoUrl} size={64} />
            <div>
              <h1 className="text-2xl sm:text-3xl font-black">{lang === 'ur' ? state.clubSettings.clubNameUr : state.clubSettings.clubName}</h1>
              <p className="text-xs text-amber-300">Founded {state.clubSettings.foundedYear} • {state.clubSettings.city}</p>
            </div>
          </div>
          <div className="p-6 rounded-3xl bg-[var(--hm-card)] border border-[var(--hm-border)] space-y-3 text-sm leading-relaxed">
            <p>{lang === 'ur' ? state.clubSettings.descriptionUr : state.clubSettings.description}</p>
            <div className="pt-3 border-t border-[var(--hm-border)] text-xs text-[var(--hm-muted)]">
              Official Digital Platform engineered &amp; maintained by <strong>{DEVELOPER_OWNER.name}</strong> ({DEVELOPER_OWNER.brand} • <button type="button" onClick={developer} className="underline font-bold">Developer card</button>).
            </div>
          </div>
        </div>
      );
    }

    function App({initial}) {
      const [state, setState] = useState(initial);
      const [showRoster, setShowRoster] = useState(false);
      const submitting = React.useRef(false);
      const [route, setRoute] = useState(() => window.location.hash || '#/');
      const [lang, setLang] = useState(initial.language);
      
      const [toast, setToast] = useState('');
      const [shareMatch, setShareMatch] = useState(null);
      const [celebrateMatch, setCelebrateMatch] = useState(null);
      const [idCardPlayer, setIdCardPlayer] = useState(null);
      const [xiSheetOpen, setXiSheetOpen] = useState(false);

      const showToast = (msg) => {
        setToast(msg);
        setTimeout(() => setToast((cur) => (cur === msg ? '' : cur)), 3800);
      };

      const navigate = (nextHash) => {
        setShowRoster(nextHash === '#/roster');
        if (nextHash === '#/roster') nextHash = '#/team';
        window.location.hash = nextHash;
        setRoute(nextHash);
        window.scrollTo({ top: 0, behavior: 'smooth' });
      };

      useEffect(() => {
        const onHash = () => {
          if (window.location.hash !== '#/team') setShowRoster(false);
          setRoute(window.location.hash || '#/');
        };
        const onKey = (e) => {
          if (e.altKey && (e.key === 'a' || e.key === 'A')) {
            e.preventDefault();
            navigate('#/admin');
          }
        };
        window.addEventListener('hashchange', onHash);
        window.addEventListener('keydown', onKey);
        return () => {
          window.removeEventListener('hashchange', onHash);
          window.removeEventListener('keydown', onKey);
        };
      }, []);

      React.useLayoutEffect(() => {
        const root = document.documentElement;

        if (state.websiteSettings.themeMode === 'dark') root.classList.add('dark');
        else root.classList.remove('dark');
        const dark=state.websiteSettings.themeMode==='dark';
        root.dataset.theme=dark?'dark':'light';
        root.style.colorScheme=root.dataset.theme;
        root.style.setProperty('--hm-primary', state.websiteSettings.primaryColor);
        root.style.setProperty('--hm-secondary', state.websiteSettings.secondaryColor);
        const primary=state.websiteSettings.primaryColor, gold=state.websiteSettings.secondaryColor;
        root.style.setProperty('--hm-primary-deep','color-mix(in srgb,'+primary+' 38%,black)');
        root.style.setProperty('--hm-accent',primary);
        root.style.setProperty('--hm-text-accent',root.classList.contains('dark')?gold:primary);
        root.style.setProperty('--hm-surface',root.classList.contains('dark')?'color-mix(in srgb,'+primary+' 24%,#060809)':'color-mix(in srgb,'+primary+' 5%,white)');
        root.style.setProperty('--hm-card',dark?'color-mix(in srgb,'+primary+' 30%,#10161c)':'color-mix(in srgb,'+primary+' 2%,white)');
        root.style.setProperty('--hm-border',dark?'color-mix(in srgb,'+gold+' 18%,#131b21)':'color-mix(in srgb,'+primary+' 20%,white)');
        root.style.setProperty('--hm-muted',dark?'#b9c8d0':'#475569');
        root.dataset.motion=S.config.clubPages?.motion||'on';
      }, [state.websiteSettings]);

      useEffect(() => {
        document.documentElement.lang = lang;
        localStorage.setItem('hm-language',lang);
        document.documentElement.dir = lang === 'ur' ? 'rtl' : 'ltr';
      }, [lang]);


      useEffect(() => watchPortal(setState), []);
      useEffect(() => {
        if(showRoster && route === '#/team') document.getElementById('squad-list')?.scrollIntoView();
      }, [showRoster,route]);
      if (route.startsWith('#/admin')) {location.replace('admin.html');return null;}
      const submit = async (kind,data) => {
        if(submitting.current) return false;
        submitting.current=true;
        try {await submitEntry(kind,data);return true}
        catch {showToast('Could not save. Check your connection and try again.');return false}
        finally {submitting.current=false}
      };
      if (state.websiteSettings.maintenanceMode) {
        return (
          <div className="min-h-screen stadium-grid pitch-stripes text-white flex items-center justify-center p-6 text-center">
            <div className="max-w-md space-y-4">
              <ClubLogo logoUrl={state.clubSettings.logoUrl} size={72} className="mx-auto" />
              <h1 className="text-2xl sm:text-3xl font-black text-amber-300">{state.clubSettings.clubName}</h1>
              <p className="text-sm text-amber-100/90">Our official portal is currently undergoing scheduled matchday maintenance. Please check back shortly!</p>
            </div>
          </div>
        );
      }

      const section = route.split('/')[1];
      const key = ({'live-score':'live_score',player:'roster',match:'matches',tournament:'tournaments'})[section] || section;
      const hidden = state.websiteSettings.pageToggles[key]===false;
      const collection = {news:'news',gallery:'gallery',sponsors:'sponsors',tournaments:'tournaments',polls:'polls',matches:'matches'}[route.slice(2)];
      let pageContent = null;
      if (hidden) pageContent=<p className="text-center p-8">This section is currently unavailable.</p>;
      else if (route === '#/' || route === '') {
        pageContent = <HomeView state={state} navigate={navigate} lang={lang} onShareMatch={setShareMatch} />;
      } else if (route === '#/team') {
        pageContent = <>
          <PlayingXIView state={state} navigate={navigate} lang={lang} onOpenMatchdaySheet={() => setXiSheetOpen(true)} />
          {showRoster && state.websiteSettings.pageToggles.roster!==false && <div id="squad-list"><RosterView state={state} navigate={navigate} lang={lang} onOpenIdCard={setIdCardPlayer} /></div>}
        </>;
      } else if (route === '#/roster' || route === '#/team/players') {
        pageContent = <RosterView state={state} navigate={navigate} lang={lang} onOpenIdCard={setIdCardPlayer} />;
      } else if (route.startsWith('#/player/')) {
        pageContent = <PlayerProfileView playerId={route.replace('#/player/', '')} state={state} navigate={navigate} lang={lang} onOpenIdCard={setIdCardPlayer} />;
      } else if (route === '#/matches') {
        pageContent = <MatchesView state={state} navigate={navigate} lang={lang} onShare={setShareMatch} />;
      } else if (route === '#/live-score') {
        pageContent = <LiveScoreView state={state} lang={lang} onShare={setShareMatch} />;
      } else if (route.startsWith('#/match/')) {
        pageContent = <MatchDetailView matchId={route.replace('#/match/', '')} state={state} navigate={navigate} lang={lang} onShare={setShareMatch} />;
      } else if (route === '#/statistics') {
        pageContent = <StatisticsView state={state} navigate={navigate} lang={lang} />;
      } else if (route === '#/records') {
        pageContent = <RecordsView state={state} navigate={navigate} lang={lang} />;
      } else if (route === '#/tournaments') {
        pageContent = <TournamentsView state={state} navigate={navigate} lang={lang} />;
      } else if (route.startsWith('#/tournament/')) {
        pageContent = <TournamentDetailView slug={route.replace('#/tournament/', '')} state={state} navigate={navigate} />;
      } else if (route === '#/news') {
        pageContent = <NewsView state={state} navigate={navigate} lang={lang} />;
      } else if (route.startsWith('#/news/')) {
        pageContent = <NewsDetailView slug={route.replace('#/news/', '')} state={state} navigate={navigate} />;
      } else if (route === '#/gallery') {
        pageContent = <GalleryView state={state} lang={lang} />;
      } else if (route === '#/polls') {
        pageContent = (
          <PollsView
            state={state}
            lang={lang}
            onVotePoll={async (id, opt) => {
              const poll=state.polls.find(p=>p.id===id);
              const choice=poll.options.find(o=>o.id===opt);
              if (!await submit('Vote',{question:poll.question,choice:choice.text})) return false;
              setState(s=>({...s,polls:s.polls.map(p=>p.id!==id?p:{...p,options:p.options.map(o=>o.id!==opt?o:{...o,votes:o.votes+1})})}));
              showToast('Vote recorded');return true;
            }}
          />
        );
      } else if (route === '#/sponsors') {
        pageContent = <SponsorsView state={state} lang={lang} />;
      } else if (route === '#/join') {
        pageContent = (
          <JoinClubView
            state={state}
            lang={lang}
            onToast={showToast}
            onSubmitRegistration={data=>submit('Trial',data)}
          />
        );
      } else if (route === '#/contact') {
        pageContent = (
          <ContactView
            state={state}
            lang={lang}
            onToast={showToast}
            onSubmitMessage={data=>submit('Contact',data)}
          />
        );
      } else if (route === '#/about') {
        pageContent = <AboutView state={state} lang={lang} />;
      } else if (route === '#/privacy') {
        pageContent = <LegalView type="privacy" />;
      } else if (route === '#/terms') {
        pageContent = <LegalView type="terms" />;
      } else {
        pageContent = <HomeView state={state} navigate={navigate} lang={lang} onShareMatch={setShareMatch} />;
      }

      return (
        <PublicNavigation
          state={state}
          route={route}
          navigate={navigate}
          lang={lang}
          setLang={setLang}
          toggleTheme={() => {
            setPref('theme',state.websiteSettings.themeMode==='dark'?'light':'dark');
            setState((p) => ({
              ...p,
              websiteSettings: { ...p.websiteSettings, themeMode: p.websiteSettings.themeMode === 'dark' ? 'light' : 'dark' },
            }))
          }}
        >
          <main className="flex-1">{route && route!=='#/' && !/^#\/(player|match|tournament|news)\//.test(route) && !['#/roster','#/team/players'].includes(route) && <div className="max-w-7xl mx-auto px-4 pt-3"><button className="inline-flex items-center gap-2 px-3 py-2 rounded-xl border border-current text-sm font-bold hover:underline" onClick={()=>navigate('#/')}>{lang==='ur'?'ہوم پر واپس →':'← Back to Home'}</button></div>}{pageContent}{collection && state[collection].length===0 && <p className="p-8 text-center">{lang==="ur"?"ابھی کوئی اندراج نہیں":"No published entries yet."}</p>}</main>

          <div onClick={ev=>{if(ev.target.closest('#developer'))developer()}} dangerouslySetInnerHTML={{__html:clubFooter(lang)}}/>

          <EdgeDockScrollControls hidden={Boolean(route==='#/live-score'||state.matches.some(m=>m.broadcast&&route==='#/match/'+m.id)||shareMatch || celebrateMatch || idCardPlayer || xiSheetOpen)} />
          <ScorecardShareModal match={shareMatch} state={state} onClose={() => setShareMatch(null)} onToast={showToast} />
          <MatchCelebrationModal match={celebrateMatch} state={state} lang={lang} onClose={() => setCelebrateMatch(null)} onShare={(m) => setShareMatch(m)} />
          <PlayerIdCardModal player={idCardPlayer} state={state} onClose={() => setIdCardPlayer(null)} onToast={showToast} />
          <MatchdayPlayingXISheetModal open={xiSheetOpen} match={state.matches[0]} state={state} onClose={() => setXiSheetOpen(false)} onToast={showToast} />

          {toast && (
            <div className="fixed bottom-16 left-1/2 -translate-x-1/2 z-50 px-5 py-2.5 rounded-full bg-[#170803] text-amber-300 border border-amber-400 font-black text-xs shadow-2xl max-w-[92vw] text-center">
              {toast}
            </div>
          )}
        </PublicNavigation>
      );
    }

    const root = ReactDOM.createRoot(document.getElementById('root'));

    function LegalView({type}) {
      return <article className="max-w-4xl mx-auto p-8 whitespace-pre-line">{S.config.clubPages?.[type] || 'No statement published yet.'}</article>
    }
    loadPortal().then(data=>root.render(<App initial={data}/>)).catch(()=>{
      root.render(<div className="p-10 text-center">Club data unavailable. <button className="underline" onClick={()=>location.reload()}>Retry</button></div>)
    });