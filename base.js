const paths = {
  search: '<path d="m21 21-4.34-4.34" />  <circle cx="11" cy="11" r="8" />',
  x: '<path d="M18 6 6 18" />  <path d="m6 6 12 12" />',
  heart:
    '<path d="M2 9.5a5.5 5.5 0 0 1 9.591-3.676.56.56 0 0 0 .818 0A5.49 5.49 0 0 1 22 9.5c0 2.29-1.5 4-3 5.5l-5.492 5.313a2 2 0 0 1-3 .019L5 15c-1.5-1.5-3-3.2-3-5.5" />',
  'shopping-bag':
    '<path d="M16 10a4 4 0 0 1-8 0" />  <path d="M3.103 6.034h17.794" />  <path d="M3.4 5.467a2 2 0 0 0-.4 1.2V20a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6.667a2 2 0 0 0-.4-1.2l-2-2.667A2 2 0 0 0 17 2H7a2 2 0 0 0-1.6.8z" />',
  'shopping-cart':
    '<path d="m2.05 2.05 1.099-.028a1 1 0 0 1 1.008.815l2.69 14.347A1 1 0 0 0 7.83 18H18" />  <path d="M4.563 5h16.435a1 1 0 0 1 .981 1.204l-1.026 6.226A2 2 0 0 1 18.962 14H6.25" />  <circle cx="18" cy="20" r="2" />  <circle cx="8" cy="20" r="2" />',
  menu: '<path d="M4 5h16" />  <path d="M4 12h16" />  <path d="M4 19h16" />',
  'arrow-right': '<path d="M5 12h14" />  <path d="m12 5 7 7-7 7" />',
  'chevron-right': '<path d="m9 18 6-6-6-6" />',
  'chevron-left': '<path d="m15 18-6-6 6-6" />',
  'chevron-down': '<path d="m6 9 6 6 6-6" />',
  'chevron-up': '<path d="m18 15-6-6-6 6" />',
  'map-pin':
    '<path d="M20 10c0 4.993-5.539 10.193-7.399 11.799a1 1 0 0 1-1.202 0C9.539 20.193 4 14.993 4 10a8 8 0 0 1 16 0" />  <circle cx="12" cy="10" r="3" />',
  truck:
    '<path d="M14 18V6a2 2 0 0 0-2-2H4a2 2 0 0 0-2 2v11a1 1 0 0 0 1 1h2" />  <path d="M15 18H9" />  <path d="M19 18h2a1 1 0 0 0 1-1v-3.65a1 1 0 0 0-.22-.624l-3.48-4.35A1 1 0 0 0 17.52 8H14" />  <circle cx="17" cy="18" r="2" />  <circle cx="7" cy="18" r="2" />',
  package:
    '<path d="M11 21.73a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73z" />  <path d="M12 22V12" />  <polyline points="3.29 7 12 12 20.71 7" />  <path d="m7.5 4.27 9 5.15" />',
  'package-check':
    '<path d="M12 22V12" />  <path d="m16 17 2 2 4-4" />  <path d="M21 11.127V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.729l7 4a2 2 0 0 0 2 .001l1.32-.753" />  <path d="M3.29 7 12 12l8.71-5" />  <path d="m7.5 4.27 8.997 5.148" />',
  'message-circle':
    '<path d="M2.992 16.342a2 2 0 0 1 .094 1.167l-1.065 3.29a1 1 0 0 0 1.236 1.168l3.413-.998a2 2 0 0 1 1.099.092 10 10 0 1 0-4.777-4.719" />',
  'circle-check': '<circle cx="12" cy="12" r="10" />  <path d="m16 9-5.5 5.5L8 12" />',
  'arrow-up-right': '<path d="M7 7h10v10" />  <path d="M7 17 17 7" />',
  'shield-check':
    '<path d="M20 13c0 5-3.5 7.5-7.66 8.95a1 1 0 0 1-.67-.01C7.5 20.5 4 18 4 13V6a1 1 0 0 1 1-1c2 0 4.5-1.2 6.24-2.72a1.17 1.17 0 0 1 1.52 0C14.51 3.81 17 5 19 5a1 1 0 0 1 1 1z" />  <path d="m9 12 2 2 4-4" />',
  'credit-card':
    '<rect width="20" height="14" x="2" y="5" rx="2" />  <line x1="2" x2="22" y1="10" y2="10" />  <path d="M6 14h2" />',
  star: '<path d="M11.525 2.295a.53.53 0 0 1 .95 0l2.31 4.679a2.12 2.12 0 0 0 1.595 1.16l5.166.756a.53.53 0 0 1 .294.904l-3.736 3.638a2.12 2.12 0 0 0-.611 1.878l.882 5.14a.53.53 0 0 1-.771.56l-4.618-2.428a2.12 2.12 0 0 0-1.973 0L6.396 21.01a.53.53 0 0 1-.77-.56l.881-5.139a2.12 2.12 0 0 0-.611-1.879L2.16 9.795a.53.53 0 0 1 .294-.906l5.165-.755a2.12 2.12 0 0 0 1.597-1.16z" />',
  user: '<path d="M19 21v-2a4 4 0 0 0-4-4H9a4 4 0 0 0-4 4v2" />  <circle cx="12" cy="7" r="4" />',
  plus: '<path d="M5 12h14" />  <path d="M12 5v14" />',
  minus: '<path d="M5 12h14" />',
  'trash-2':
    '<path d="M10 11v6" />  <path d="M14 11v6" />  <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6" />  <path d="M3 6h18" />  <path d="M8 6V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2" />',
  'clipboard-list':
    '<rect width="8" height="4" x="8" y="2" rx="1" ry="1" />  <path d="M16 4h2a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h2" />  <path d="M12 11h4" />  <path d="M12 16h4" />  <path d="M8 11h.01" />  <path d="M8 16h.01" />',
  copy: '<rect width="14" height="14" x="8" y="8" rx="2" ry="2" />  <path d="M4 16c-1.1 0-2-.9-2-2V4c0-1.1.9-2 2-2h10c1.1 0 2 .9 2 2" />',
  check: '<path d="M20 6 9 17l-5-5" />',
  'clock-3': '<circle cx="12" cy="12" r="10" />  <path d="M12 6v6h4" />',
  'receipt-text':
    '<path d="M13 16H8" />  <path d="M14 8H8" />  <path d="M16 12H8" />  <path d="M4 3a1 1 0 0 1 1-1 1.3 1.3 0 0 1 .7.2l.933.6a1.3 1.3 0 0 0 1.4 0l.934-.6a1.3 1.3 0 0 1 1.4 0l.933.6a1.3 1.3 0 0 0 1.4 0l.933-.6a1.3 1.3 0 0 1 1.4 0l.934.6a1.3 1.3 0 0 0 1.4 0l.933-.6A1.3 1.3 0 0 1 19 2a1 1 0 0 1 1 1v18a1 1 0 0 1-1 1 1.3 1.3 0 0 1-.7-.2l-.933-.6a1.3 1.3 0 0 0-1.4 0l-.934.6a1.3 1.3 0 0 1-1.4 0l-.933-.6a1.3 1.3 0 0 0-1.4 0l-.933.6a1.3 1.3 0 0 1-1.4 0l-.934-.6a1.3 1.3 0 0 0-1.4 0l-.933.6a1.3 1.3 0 0 1-.7.2 1 1 0 0 1-1-1z" />',
  'sliders-horizontal':
    '<path d="M10 5H3" />  <path d="M12 19H3" />  <path d="M14 3v4" />  <path d="M16 17v4" />  <path d="M21 12h-9" />  <path d="M21 19h-5" />  <path d="M21 5h-7" />  <path d="M8 10v4" />  <path d="M8 12H3" />',
  'layout-grid':
    '<rect width="7" height="7" x="3" y="3" rx="1" />  <rect width="7" height="7" x="14" y="3" rx="1" />  <rect width="7" height="7" x="14" y="14" rx="1" />  <rect width="7" height="7" x="3" y="14" rx="1" />',
  sparkles:
    '<path d="M11.017 2.814a1 1 0 0 1 1.966 0l1.051 5.558a2 2 0 0 0 1.594 1.594l5.558 1.051a1 1 0 0 1 0 1.966l-5.558 1.051a2 2 0 0 0-1.594 1.594l-1.051 5.558a1 1 0 0 1-1.966 0l-1.051-5.558a2 2 0 0 0-1.594-1.594l-5.558-1.051a1 1 0 0 1 0-1.966l5.558-1.051a2 2 0 0 0 1.594-1.594z" />  <path d="M20 2v4" />  <path d="M22 4h-4" />  <circle cx="4" cy="20" r="2" />',
  house:
    '<path d="M15 21v-8a1 1 0 0 0-1-1h-4a1 1 0 0 0-1 1v8" />  <path d="M3 10a2 2 0 0 1 .709-1.528l7-6a2 2 0 0 1 2.582 0l7 6A2 2 0 0 1 21 10v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z" />',
  'circle-help':
    '<circle cx="12" cy="12" r="10" />  <path d="M9 9.5a3 2.5 0 0 1 6 0c0 2-2 2-3 3.5" />  <path d="M12 17h.01" />',
  mail: '<path d="m22 7-8.991 5.727a2 2 0 0 1-2.009 0L2 7" />  <rect x="2" y="4" width="20" height="16" rx="2" />',
  info: '<circle cx="12" cy="12" r="10" />  <path d="M12 16v-4" />  <path d="M12 8h.01" />',
  store:
    '<path d="M15 21v-5a1 1 0 0 0-1-1h-4a1 1 0 0 0-1 1v5" />  <path d="M17.774 10.31a1.12 1.12 0 0 0-1.549 0 2.5 2.5 0 0 1-3.451 0 1.12 1.12 0 0 0-1.548 0 2.5 2.5 0 0 1-3.452 0 1.12 1.12 0 0 0-1.549 0 2.5 2.5 0 0 1-3.77-3.248l2.889-4.184A2 2 0 0 1 7 2h10a2 2 0 0 1 1.653.873l2.895 4.192a2.5 2.5 0 0 1-3.774 3.244" />  <path d="M4 10.95V19a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-8.05" />',
  'refresh-cw':
    '<path d="M3 12a9 9 0 0 1 9-9 9.75 9.75 0 0 1 6.74 2.74L21 8" />  <path d="M21 3v5h-5" />  <path d="M21 12a9 9 0 0 1-9 9 9.75 9.75 0 0 1-6.74-2.74L3 16" />  <path d="M8 16H3v5" />',
  'lock-keyhole':
    '<circle cx="12" cy="16" r="1" />  <rect x="3" y="10" width="18" height="12" rx="2" />  <path d="M7 10V7a5 5 0 0 1 10 0v3" />',
  'pen-line':
    '<path d="M13 21h8" />  <path d="M21.174 6.812a1 1 0 0 0-3.986-3.987L3.842 16.174a2 2 0 0 0-.5.83l-1.321 4.352a.5.5 0 0 0 .623.622l4.353-1.32a2 2 0 0 0 .83-.497z" />',
  eye: '<path d="M2.062 12.348a1 1 0 0 1 0-.696 10.75 10.75 0 0 1 19.876 0 1 1 0 0 1 0 .696 10.75 10.75 0 0 1-19.876 0" />  <circle cx="12" cy="12" r="3" />',
  'eye-off':
    '<path d="M10.733 5.076a10.744 10.744 0 0 1 11.205 6.575 1 1 0 0 1 0 .696 10.8 10.8 0 0 1-1.444 2.49" />  <path d="M14.084 14.158a3 3 0 0 1-4.242-4.242" />  <path d="M17.479 17.499a10.75 10.75 0 0 1-15.417-5.151 1 1 0 0 1 0-.696 10.75 10.75 0 0 1 4.446-5.143" />  <path d="m2 2 20 20" />',
  boxes:
    '<path d="M2.97 12.92A2 2 0 0 0 2 14.63v3.24a2 2 0 0 0 .97 1.71l3 1.8a2 2 0 0 0 2.06 0L12 19v-5.5l-5-3z" />  <path d="m7 16.5-4.74-2.85" />  <path d="m7 16.5 5-3" />  <path d="M7 16.5v5.17" />  <path d="M12 13.5V19l3.97 2.38a2 2 0 0 0 2.06 0l3-1.8a2 2 0 0 0 .97-1.71v-3.24a2 2 0 0 0-.97-1.71L17 10.5z" />  <path d="m17 16.5-5-3" />  <path d="m17 16.5 4.74-2.85" />  <path d="M17 16.5v5.17" />  <path d="M7.97 4.42A2 2 0 0 0 7 6.13v4.37l5 3 5-3V6.13a2 2 0 0 0-.97-1.71l-3-1.8a2 2 0 0 0-2.06 0z" />  <path d="M12 8 7.26 5.15" />  <path d="m12 8 4.74-2.85" />  <path d="M12 13.5V8" />',
  'circle-dollar-sign':
    '<circle cx="12" cy="12" r="10" />  <path d="M16 8h-6a2 2 0 1 0 0 4h4a2 2 0 1 1 0 4H8" />  <path d="M12 18V6" />',
  wallet:
    '<path d="M19 7V4a1 1 0 0 0-1-1H5a2 2 0 0 0 0 4h15a1 1 0 0 1 1 1v4h-3a2 2 0 0 0 0 4h3a1 1 0 0 0 1-1v-2a1 1 0 0 0-1-1" />  <path d="M3 5v14a2 2 0 0 0 2 2h15a1 1 0 0 0 1-1v-4" />',
  banknote:
    '<rect width="20" height="12" x="2" y="6" rx="2" />  <circle cx="12" cy="12" r="2" />  <path d="M6 12h.01M18 12h.01" />',
  'calendar-days':
    '<path d="M8 2v3" />  <path d="M16 2v3" />  <rect x="3" y="3" width="18" height="18" rx="2" />  <path d="M3 9h18" />  <path d="M8 13h.01" />  <path d="M12 13h.01" />  <path d="M16 13h.01" />  <path d="M8 17h.01" />  <path d="M12 17h.01" />  <path d="M16 17h.01" />',
  'list-filter': '<path d="M2 5h20" />  <path d="M6 12h12" />  <path d="M9 19h6" />',
  download:
    '<path d="M12 15V3" />  <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />  <path d="m7 10 5 5 5-5" />',
  settings:
    '<path d="M9.671 4.136a2.34 2.34 0 0 1 4.659 0 2.34 2.34 0 0 0 3.319 1.915 2.34 2.34 0 0 1 2.33 4.033 2.34 2.34 0 0 0 0 3.831 2.34 2.34 0 0 1-2.33 4.033 2.34 2.34 0 0 0-3.319 1.915 2.34 2.34 0 0 1-4.659 0 2.34 2.34 0 0 0-3.32-1.915 2.34 2.34 0 0 1-2.33-4.033 2.34 2.34 0 0 0 0-3.831A2.34 2.34 0 0 1 6.35 6.051a2.34 2.34 0 0 0 3.319-1.915" />  <circle cx="12" cy="12" r="3" />',
  'log-out':
    '<path d="m16 17 5-5-5-5" />  <path d="M21 12H9" />  <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" />',
  'arrow-left': '<path d="m12 19-7-7 7-7" />  <path d="M19 12H5" />',
  'chart-no-axes-combined':
    '<path d="M12 16v5" />  <path d="M16 14.639V21" />  <path d="M20 10.656V21" />  <path d="m22 3-8.646 8.646a.5.5 0 0 1-.708 0L9.354 8.354a.5.5 0 0 0-.707 0L2 15" />  <path d="M4 18.463V21" />  <path d="M8 14.656V21" />',
  'arrow-down-wide-narrow':
    '<path d="m3 16 4 4 4-4" />  <path d="M7 20V4" />  <path d="M11 4h10" />  <path d="M11 8h7" />  <path d="M11 12h4" />',
  tags: '<path d="M13.172 2a2 2 0 0 1 1.414.586l6.71 6.71a2.4 2.4 0 0 1 0 3.408l-4.592 4.592a2.4 2.4 0 0 1-3.408 0l-6.71-6.71A2 2 0 0 1 6 9.172V3a1 1 0 0 1 1-1z" />  <path d="M2 7v6.172a2 2 0 0 0 .586 1.414l6.71 6.71a2.4 2.4 0 0 0 3.191.193" />  <circle cx="10.5" cy="6.5" r=".5" fill="currentColor" />',
  tag: '<path d="M12.586 2.586A2 2 0 0 0 11.172 2H4a2 2 0 0 0-2 2v7.172a2 2 0 0 0 .586 1.414l8.704 8.704a2.426 2.426 0 0 0 3.42 0l6.58-6.58a2.426 2.426 0 0 0 0-3.42z" />  <circle cx="7.5" cy="7.5" r=".5" fill="currentColor" />',
  'triangle-alert':
    '<path d="m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3" />  <path d="M12 9v4" />  <path d="M12 17h.01" />',
  'circle-x': '<circle cx="12" cy="12" r="10" />  <path d="m15 9-6 6" />  <path d="m9 9 6 6" />',
  image:
    '<rect width="18" height="18" x="3" y="3" rx="2" ry="2" />  <circle cx="9" cy="9" r="2" />  <path d="m21 15-3.086-3.086a2 2 0 0 0-2.828 0L6 21" />',
  'image-plus':
    '<path d="M16 5h6" />  <path d="M19 2v6" />  <path d="M21 11.5V19a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h7.5" />  <path d="m21 15-3.086-3.086a2 2 0 0 0-2.828 0L6 21" />  <circle cx="9" cy="9" r="2" />',
  'external-link':
    '<path d="M15 3h6v6" />  <path d="M10 14 21 3" />  <path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6" />',
  'file-text':
    '<path d="M6 22a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h8a2.4 2.4 0 0 1 1.704.706l3.588 3.588A2.4 2.4 0 0 1 20 8v12a2 2 0 0 1-2 2z" />  <path d="M14 2v5a1 1 0 0 0 1 1h5" />  <path d="M10 9H8" />  <path d="M16 13H8" />  <path d="M16 17H8" />',
  scale:
    '<path d="M12 3v18" />  <path d="m19 8 3 8a5 5 0 0 1-6 0zV7" />  <path d="M3 7h1a17 17 0 0 0 8-2 17 17 0 0 0 8 2h1" />  <path d="m5 8 3 8a5 5 0 0 1-6 0zV7" />  <path d="M7 21h10" />',
  'loader-circle': '<path d="M21 12a9 9 0 1 1-6.219-8.56" />',
  'shopping-basket':
    '<path d="m15 11-1 9" />  <path d="m19 11-4-7" />  <path d="M2 11h20" />  <path d="m3.5 11 1.6 7.4a2 2 0 0 0 2 1.6h9.8a2 2 0 0 0 2-1.6l1.7-7.4" />  <path d="M4.5 15.5h15" />  <path d="m5 11 4-7" />  <path d="m9 11 1 9" />',
  'check-check': '<path d="M18 6 7 17l-5-5" />  <path d="m22 10-7.5 7.5L13 16" />',
  'hand-heart':
    '<path d="M11 14h2a2 2 0 0 0 0-4h-3c-.6 0-1.1.2-1.4.6L3 16" />  <path d="m14.45 13.39 5.05-4.694C20.196 8 21 6.85 21 5.75a2.75 2.75 0 0 0-4.797-1.837.276.276 0 0 1-.406 0A2.75 2.75 0 0 0 11 5.75c0 1.2.802 2.248 1.5 2.946L16 11.95" />  <path d="m2 15 6 6" />  <path d="m7 20 1.6-1.4c.3-.4.8-.6 1.4-.6h4c1.1 0 2.1-.4 2.8-1.2l4.6-4.4a1 1 0 0 0-2.75-2.91" />',
  headset:
    '<path d="M3 11h3a2 2 0 0 1 2 2v3a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2zm0 0a9 9 0 1 1 18 0m0 0v5a2 2 0 0 1-2 2h-1a2 2 0 0 1-2-2v-3a2 2 0 0 1 2-2z" />  <path d="M21 16v2a4 4 0 0 1-4 4h-5" />',
  'qr-code':
    '<rect width="5" height="5" x="3" y="3" rx="1" />  <rect width="5" height="5" x="16" y="3" rx="1" />  <rect width="5" height="5" x="3" y="16" rx="1" />  <path d="M21 16h-3a2 2 0 0 0-2 2v3" />  <path d="M21 21v.01" />  <path d="M12 7v3a2 2 0 0 1-2 2H7" />  <path d="M3 12h.01" />  <path d="M12 3h.01" />  <path d="M12 16v.01" />  <path d="M16 12h1" />  <path d="M21 12v.01" />  <path d="M12 21v-1" />',
  'panel-left-close':
    '<rect width="18" height="18" x="3" y="3" rx="2" />  <path d="M9 3v18" />  <path d="m16 15-3-3 3-3" />',
  receipt:
    '<path d="M12 17V7" />  <path d="M16 8h-6a2 2 0 0 0 0 4h4a2 2 0 0 1 0 4H8" />  <path d="M4 3a1 1 0 0 1 1-1 1.3 1.3 0 0 1 .7.2l.933.6a1.3 1.3 0 0 0 1.4 0l.934-.6a1.3 1.3 0 0 1 1.4 0l.933.6a1.3 1.3 0 0 0 1.4 0l.933-.6a1.3 1.3 0 0 1 1.4 0l.934.6a1.3 1.3 0 0 0 1.4 0l.933-.6A1.3 1.3 0 0 1 19 2a1 1 0 0 1 1 1v18a1 1 0 0 1-1 1 1.3 1.3 0 0 1-.7-.2l-.933-.6a1.3 1.3 0 0 0-1.4 0l-.934.6a1.3 1.3 0 0 1-1.4 0l-.933-.6a1.3 1.3 0 0 0-1.4 0l-.933.6a1.3 1.3 0 0 1-1.4 0l-.934-.6a1.3 1.3 0 0 0-1.4 0l-.933.6a1.3 1.3 0 0 1-.7.2 1 1 0 0 1-1-1z" />',
  barcode:
    '<path d="M3 5v14" />  <path d="M8 5v14" />  <path d="M12 5v14" />  <path d="M17 5v14" />  <path d="M21 5v14" />',
  'link-2':
    '<path d="M9 17H7A5 5 0 0 1 7 7h2" />  <path d="M15 7h2a5 5 0 1 1 0 10h-2" />  <line x1="8" x2="16" y1="12" y2="12" />',
  'package-open':
    '<path d="M12 22v-9" />  <path d="M15.17 2.21a1.67 1.67 0 0 1 1.63 0L21 4.57a1.93 1.93 0 0 1 0 3.36L8.82 14.79a1.66 1.66 0 0 1-1.64 0L3 12.43a1.93 1.93 0 0 1 0-3.36z" />  <path d="M20 13v3.87a2.06 2.06 0 0 1-1.11 1.83l-6 3.08a1.93 1.93 0 0 1-1.78 0l-6-3.08A2.06 2.06 0 0 1 4 16.87V13" />  <path d="M21 12.43a1.93 1.93 0 0 0 0-3.36L8.83 2.2a1.64 1.64 0 0 0-1.63 0L3 4.57a1.93 1.93 0 0 0 0 3.36l12.18 6.86a1.64 1.64 0 0 0 1.63 0z" />',
  'undo-2':
    '<path d="M9 14 4 9l5-5" />  <path d="M4 9h10.5a5.5 5.5 0 0 1 5.5 5.5 5.5 5.5 0 0 1-5.5 5.5H11" />',
  'rotate-ccw': '<path d="M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8" />  <path d="M3 3v5h5" />',
  'circle-arrow-right':
    '<circle cx="12" cy="12" r="10" />  <path d="m12 16 4-4-4-4" />  <path d="M8 12h8" />',
  phone:
    '<path d="M13.832 16.568a1 1 0 0 0 1.213-.303l.355-.465A2 2 0 0 1 17 15h3a2 2 0 0 1 2 2v3a2 2 0 0 1-2 2A18 18 0 0 1 2 4a2 2 0 0 1 2-2h3a2 2 0 0 1 2 2v3a2 2 0 0 1-.8 1.6l-.468.351a1 1 0 0 0-.292 1.233 14 14 0 0 0 6.392 6.384" />',
  save: '<path d="M15.2 3a2 2 0 0 1 1.4.6l3.8 3.8a2 2 0 0 1 .6 1.4V19a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2z" />  <path d="M17 21v-7a1 1 0 0 0-1-1H8a1 1 0 0 0-1 1v7" />  <path d="M7 3v4a1 1 0 0 0 1 1h7" />',
  'ellipsis-vertical':
    '<circle cx="12" cy="12" r="1" />  <circle cx="12" cy="5" r="1" />  <circle cx="12" cy="19" r="1" />',
}
paths.pix =
  '<path d="M4 8h2q1 0 2 1l3 3q1 1 2 0l3-3q1-1 2-1h2M4 16h2q1 0 2-1l3-3q1-1 2 0l3 3q1 1 2 1h2"/><rect x="4" y="4" width="16" height="16" rx="3" transform="rotate(45 12 12)"/>'
paths.zap =
  '<path d="M21.4 11.7a9.4 9.4 0 0 1-13.9 8.2L2 21.5l1.6-5.3a9.4 9.4 0 1 1 17.8-4.5Z"/><path fill="currentColor" stroke="none" d="M8 6.8c-.5 0-1.4 1.2-1.4 2.3 0 2.3 3.9 7.1 7.9 7.6 1.2.1 2.6-.7 2.7-1.7l.1-1-2.7-1.4-1.2 1.4c-2-.8-3.3-2-4-3.5l1.1-1.4-1.1-2.4Z"/>'
const $ = (s) => document.querySelector(s),
  $$ = (s) => [...document.querySelectorAll(s)]
const icon = (name, size = 21) =>
  `<svg class="ico" aria-hidden="true" width="${size}" height="${size}" viewBox="0 0 24 24" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round" fill="none">${paths[name] || ''}</svg>`
const esc = (s) =>
  String(s ?? '').replace(
    /[&<>"']/g,
    (x) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[x],
  )
const money = (v) => (v / 100).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })
const dateText = (n) =>
  new Date(n).toLocaleString('pt-BR', {
    timeZone: 'America/Sao_Paulo',
    dateStyle: 'short',
    timeStyle: 'short',
  })
const day = (n) => new Intl.DateTimeFormat('sv-SE', { timeZone: 'America/Sao_Paulo' }).format(new Date(n))
const slug = (s) =>
  String(s || '')
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
const demo = location.protocol === 'file:'
const wa = (message) => 'https://wa.me/5564981750469?text=' + encodeURIComponent(message)
const labels = {
  creating: 'Gerando Pix',
  pending: 'Aguardando Pix',
  paid: 'Pago',
  cancelled: 'Cancelado',
  expired: 'Expirado',
  refunded: 'Reembolsado',
  partial: 'Reembolso parcial',
  disputed: 'Contestado',
  review: 'Conferir estoque',
}
const badge = (o) => `<span class="status ${esc(o.status)}">${labels[o.status] || 'Em análise'}</span>`
const brand = `<img src="nena.webp" width="62" height="62" alt=""><span>Tupperware<b>da Nena</b></span>`
const stars = `<svg aria-hidden="true" class="stars" width="39" height="39" viewBox="0 0 42 42" fill="currentColor"><path d="M15 6Q16 22 29 23Q16 24 15 40Q14 24 1 23Q14 22 15 6M32 0Q33 10 41 11Q33 12 32 22Q31 12 23 11Q31 10 32 0"/></svg>`
const demoProducts = [
  ['Kit de Tigelas Coloridas', 'Potes', 12990, 8, 1, 'Três tigelas com tampa para organizar e servir.'],
  [
    'Garrafa Eco Rosa',
    'Garrafas',
    5990,
    12,
    0,
    'Garrafa com tampa articulada para acompanhar o dia a dia.',
  ],
  ['Dupla de Potes Modulares', 'Organização', 10990, 3, 2, 'Dois potes com tampas lilás para a despensa.'],
  ['Jarra Sol de Verão', 'Jarras', 8990, 6, 3, 'Jarra com alça e tampa para levar sucos à mesa.'],
].map(([name, category, price, stock, sample, description], i) => ({
  name,
  category,
  price,
  stock,
  sample,
  description,
  visible: true,
  featured: i === 0,
  id: 'demo' + i,
  version: 1,
}))
const photo = (p, css = '') =>
  p.sample != null
    ? `<span class="photo sample s${p.sample} ${css}" role="img" aria-label="${esc(p.name)}"></span>`
    : `<img alt="${esc(p.name)}" loading="lazy" referrerpolicy="no-referrer" class="photo ${css}" src="${esc(p.image || 'nena.webp')}">`
document.addEventListener(
  'error',
  (event) => {
    const el = event.target
    if (
      el instanceof HTMLImageElement &&
      el.classList.contains('photo') &&
      !el.src.endsWith('/nena.webp')
    ) {
      el.src = 'nena.webp'
      el.classList.add('fallback')
      el.alt = 'Imagem indisponível'
    }
  },
  true,
)
function decorate() {
  $$('.brand').forEach((e) => (e.innerHTML = brand))
  $$('[data-icon]').forEach((e) => (e.outerHTML = icon(e.dataset.icon, e.dataset.size || 21)))
  $$('[data-stars]').forEach((e) => (e.outerHTML = stars))
  if (demo) $('#mode').textContent = 'Demonstração local • Dados ilustrativos, sem cobranças'
}
async function api(path, data) {
  const r = await fetch('/api/' + path, {
    method: data ? 'POST' : 'GET',
    body: data ? JSON.stringify(data) : undefined,
    headers: { 'X-Nena': '1', 'Content-Type': 'application/json' },
    cache: 'no-store',
    signal: AbortSignal.timeout(45000),
  })
  let json
  try {
    json = await r.json()
  } catch {
    throw new Error('Não foi possível ler a resposta do servidor. Tente novamente.')
  }
  if (!r.ok) {
    const e = new Error(json.error || 'Não foi possível concluir. Tente novamente.')
    e.status = r.status
    throw e
  }
  return json
}
let toastTimer
function toast(msg) {
  let el = $('#toast')
  if ($('dialog[open]')) $('dialog[open]').append(el)
  else document.body.append(el)
  clearTimeout(toastTimer)
  el.textContent = msg
  el.hidden = false
  toastTimer = setTimeout(() => (el.hidden = true), 3900)
}
async function copy(str) {
  try {
    await navigator.clipboard.writeText(str)
    toast('Copiado!')
  } catch {
    const t = document.createElement('textarea')
    t.value = str
    ;($('dialog[open]') || document.body).append(t)
    t.select()
    try {
      if (document.execCommand('copy')) toast('Copiado!')
      else window.prompt('Copie este texto', str)
    } finally {
      t.remove()
    }
  }
}
const dlg = $('dialog'),
  pane = $('#pane')
function modal(title, content, type = '') {
  dlg.className = type
  pane.innerHTML = `<div class="modal-top"><h2 id="modalTitle">${esc(title)}</h2><button type="button" class="round" data-close aria-label="Fechar">${icon('x')}</button></div><div class="modal-body">${content}</div>`
  if (!dlg.open) dlg.showModal()
  dlg.scrollTop = 0
  if (document.activeElement?.closest('dialog') == null)
    dlg.querySelector('[data-close]').focus({ preventScroll: true })
}
dlg.addEventListener('click', (e) => {
  if (e.target.closest('[data-close]') || e.target === dlg) dlg.close()
})
dlg.addEventListener('close', () => {
  document.body.append($('#toast'))
})
function save(key, data, storage = localStorage) {
  try {
    storage.setItem(key, JSON.stringify(data))
  } catch {}
}
function stored(key, def, storage = localStorage) {
  try {
    return JSON.parse(storage.getItem(key)) ?? def
  } catch {
    return def
  }
}
function btnBusy(b, busy) {
  if (!b) return
  b.disabled = busy
  b.classList.toggle('busy', busy)
}
function errorLine(e) {
  const el = $('#form-error')
  if (el) {
    el.textContent = e.message
    el.scrollIntoView({ block: 'nearest' })
  } else toast(e.message)
}
decorate()
