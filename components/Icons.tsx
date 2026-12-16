// 一套线性图标：24 格，1.25 线宽，圆头圆角。全部手写，不用字符或 emoji 代替。
type P = { className?: string };
const base = {
  width: 24,
  height: 24,
  viewBox: "0 0 24 24",
  fill: "none",
  stroke: "currentColor",
  strokeWidth: 1.25,
  strokeLinecap: "round" as const,
  strokeLinejoin: "round" as const,
  "aria-hidden": true,
};

export const IconMenu = ({ className }: P) => (
  <svg {...base} className={className}>
    <path d="M4 9h16M4 15h16" />
  </svg>
);

export const IconClose = ({ className }: P) => (
  <svg {...base} className={className}>
    <path d="M6 6l12 12M18 6L6 18" />
  </svg>
);

export const IconPlane = ({ className }: P) => (
  <svg {...base} className={className}>
    <path d="M2.5 13.5l7-1.6 4.6-6.6c.6-.9 2-.7 2.2.4l-1.4 5.3 4.6-1c1-.2 1.8.8 1.2 1.6l-1 1.3-15 3.4-2.2-2.8z" />
    <path d="M4 19.5h16" />
  </svg>
);

export const IconRunway = ({ className }: P) => (
  <svg {...base} className={className}>
    <path d="M9 20l1.5-16M15 20l-1.5-16M12 6v2M12 11v2M12 16v2" />
  </svg>
);

export const IconJetty = ({ className }: P) => (
  <svg {...base} className={className}>
    <path d="M3 11h18M6 11v7M12 11v7M18 11v7" />
    <path d="M3 19c1.5 0 1.5-1 3-1s1.5 1 3 1 1.5-1 3-1 1.5 1 3 1 1.5-1 3-1 1.5 1 3 1" />
  </svg>
);

export const IconBoat = ({ className }: P) => (
  <svg {...base} className={className}>
    <path d="M3 14h15.5l2.5-3H9.5L7 14" />
    <path d="M3 14l1.6 3.2c.3.5.8.8 1.4.8H17l1.5-4" />
    <path d="M3 21c1.5 0 1.5-1 3-1s1.5 1 3 1 1.5-1 3-1 1.5 1 3 1 1.5-1 3-1 1.5 1 3 1" />
  </svg>
);

export const IconArrowRight = ({ className }: P) => (
  <svg {...base} className={className}>
    <path d="M4 12h16M14 6l6 6-6 6" />
  </svg>
);
