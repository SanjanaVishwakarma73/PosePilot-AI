import { useId } from 'react'

const POSE_SHAPES = {
  casual: {
    head: { cx: 100, cy: 48 },
    neck: [100, 62],
    shoulders: [
      [76, 80],
      [124, 84],
    ],
    elbows: [
      [62, 114],
      [138, 116],
    ],
    wrists: [
      [74, 144],
      [126, 138],
    ],
    hips: [
      [85, 144],
      [115, 144],
    ],
    knees: [
      [80, 190],
      [122, 188],
    ],
    ankles: [
      [76, 236],
      [118, 232],
    ],
  },
  professional: {
    head: { cx: 100, cy: 46 },
    neck: [100, 60],
    shoulders: [
      [74, 78],
      [126, 78],
    ],
    elbows: [
      [64, 112],
      [136, 112],
    ],
    wrists: [
      [86, 130],
      [114, 130],
    ],
    hips: [
      [84, 142],
      [116, 142],
    ],
    knees: [
      [84, 188],
      [116, 188],
    ],
    ankles: [
      [84, 236],
      [116, 236],
    ],
  },
  portrait: {
    head: { cx: 102, cy: 62 },
    neck: [100, 82],
    shoulders: [
      [68, 108],
      [132, 102],
    ],
    elbows: [
      [56, 152],
      [146, 142],
    ],
    wrists: [
      [72, 138],
      [134, 178],
    ],
    hips: [
      [78, 190],
      [122, 190],
    ],
    knees: [
      [78, 224],
      [122, 224],
    ],
    ankles: [
      [78, 242],
      [122, 242],
    ],
  },
  street: {
    head: { cx: 104, cy: 46 },
    neck: [102, 60],
    shoulders: [
      [78, 80],
      [124, 78],
    ],
    elbows: [
      [62, 110],
      [142, 106],
    ],
    wrists: [
      [54, 138],
      [152, 134],
    ],
    hips: [
      [88, 142],
      [114, 142],
    ],
    knees: [
      [72, 188],
      [132, 184],
    ],
    ankles: [
      [58, 236],
      [144, 234],
    ],
  },
  travel: {
    head: { cx: 96, cy: 48 },
    neck: [98, 62],
    shoulders: [
      [78, 80],
      [120, 80],
    ],
    elbows: [
      [64, 108],
      [138, 100],
    ],
    wrists: [
      [72, 136],
      [126, 66],
    ],
    hips: [
      [86, 142],
      [114, 142],
    ],
    knees: [
      [82, 188],
      [118, 188],
    ],
    ankles: [
      [78, 236],
      [124, 236],
    ],
  },
  sitting: {
    head: { cx: 96, cy: 58 },
    neck: [98, 72],
    shoulders: [
      [76, 92],
      [122, 94],
    ],
    elbows: [
      [66, 126],
      [134, 128],
    ],
    wrists: [
      [96, 146],
      [118, 152],
    ],
    hips: [
      [80, 156],
      [112, 156],
    ],
    knees: [
      [128, 168],
      [138, 182],
    ],
    ankles: [
      [116, 224],
      [152, 230],
    ],
  },
  fashion: {
    head: { cx: 98, cy: 46 },
    neck: [98, 60],
    shoulders: [
      [72, 76],
      [126, 86],
    ],
    elbows: [
      [54, 108],
      [142, 118],
    ],
    wrists: [
      [76, 138],
      [122, 144],
    ],
    hips: [
      [90, 140],
      [120, 144],
    ],
    knees: [
      [82, 188],
      [126, 186],
    ],
    ankles: [
      [78, 236],
      [136, 234],
    ],
  },
}

export function PoseIllustration({ variant = 'casual', className = '', tone = 'light' }) {
  const id = useId()
  const dark = tone === 'dark'
  const violet = dark ? '#c4b5fd' : '#6d28d9'
  const blue = dark ? '#38bdf8' : '#1d4ed8'
  const pose = POSE_SHAPES[variant] || POSE_SHAPES.casual
  const [ls, rs] = pose.shoulders
  const [le, re] = pose.elbows
  const [lw, rw] = pose.wrists
  const [lh, rh] = pose.hips
  const [lk, rk] = pose.knees
  const [la, ra] = pose.ankles
  const midHip = [(lh[0] + rh[0]) / 2, (lh[1] + rh[1]) / 2]

  const keypoints = [
    [pose.head.cx, pose.head.cy],
    ls,
    rs,
    le,
    re,
    lw,
    rw,
    lh,
    rh,
    lk,
    rk,
    la,
    ra,
  ]

  return (
    <svg
      viewBox="0 0 200 265"
      fill="none"
      className={className}
      aria-hidden="true"
    >
      <defs>
        <radialGradient id={`glow-${id}`} cx="50%" cy="45%" r="55%">
          <stop offset="0%" stopColor="#8b5cf6" stopOpacity="0.28" />
          <stop offset="65%" stopColor="#38bdf8" stopOpacity="0.1" />
          <stop offset="100%" stopColor="#09090f" stopOpacity="0" />
        </radialGradient>
        <linearGradient
          id={`bone-${id}`}
          x1="40"
          y1="30"
          x2="160"
          y2="240"
          gradientUnits="userSpaceOnUse"
        >
          <stop stopColor={violet} />
          <stop offset="1" stopColor={blue} />
        </linearGradient>
      </defs>

      <rect width="200" height="265" fill={`url(#glow-${id})`} />

      {/* Subtle framing brackets */}
      <path
        d="M20 30V18H32M168 18H180V30M180 235V247H168M32 247H20V235"
        stroke={dark ? '#94a3b8' : '#64748b'}
        strokeWidth="1.5"
        strokeLinecap="round"
      />

      {/* Rule of thirds guide hairlines */}
      <line
        x1="67"
        y1="18"
        x2="67"
        y2="247"
        stroke={dark ? '#334155' : '#94a3b8'}
        strokeDasharray="3 4"
      />
      <line
        x1="133"
        y1="18"
        x2="133"
        y2="247"
        stroke={dark ? '#334155' : '#94a3b8'}
        strokeDasharray="3 4"
      />
      <line
        x1="20"
        y1="94"
        x2="180"
        y2="94"
        stroke={dark ? '#334155' : '#94a3b8'}
        strokeDasharray="3 4"
      />

      {/* Torso silhouette shadow */}
      <polygon
        points={`${ls[0]},${ls[1]} ${rs[0]},${rs[1]} ${rh[0]},${rh[1]} ${lh[0]},${lh[1]}`}
        fill="rgba(139, 92, 246, 0.14)"
        stroke="rgba(167, 139, 250, 0.35)"
        strokeWidth="1.2"
      />

      {/* Skeleton limbs */}
      <g
        stroke={`url(#bone-${id})`}
        strokeWidth="3"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <line x1={pose.head.cx} y1={pose.head.cy + 11} x2={pose.neck[0]} y2={pose.neck[1]} />
        <line x1={pose.neck[0]} y1={pose.neck[1]} x2={midHip[0]} y2={midHip[1]} strokeOpacity="0.65" />
        <line x1={ls[0]} y1={ls[1]} x2={rs[0]} y2={rs[1]} />
        <line x1={ls[0]} y1={ls[1]} x2={le[0]} y2={le[1]} />
        <line x1={le[0]} y1={le[1]} x2={lw[0]} y2={lw[1]} />
        <line x1={rs[0]} y1={rs[1]} x2={re[0]} y2={re[1]} />
        <line x1={re[0]} y1={re[1]} x2={rw[0]} y2={rw[1]} />
        <line x1={lh[0]} y1={lh[1]} x2={rh[0]} y2={rh[1]} />
        <line x1={lh[0]} y1={lh[1]} x2={lk[0]} y2={lk[1]} />
        <line x1={lk[0]} y1={lk[1]} x2={la[0]} y2={la[1]} />
        <line x1={rh[0]} y1={rh[1]} x2={rk[0]} y2={rk[1]} />
        <line x1={rk[0]} y1={rk[1]} x2={ra[0]} y2={ra[1]} />
      </g>

      {/* Head contour */}
      <circle
        cx={pose.head.cx}
        cy={pose.head.cy}
        r="12"
        fill="rgba(139, 92, 246, 0.16)"
        stroke={violet}
        strokeWidth="2"
      />

      {/* Landmark joints */}
      {keypoints.map(([x, y], index) => (
        <circle
          key={index}
          cx={x}
          cy={y}
          r={index === 0 ? 3 : 3.2}
          fill={index % 2 === 0 ? blue : violet}
          stroke={dark ? '#090a10' : 'white'}
          strokeWidth="1.2"
        />
      ))}
    </svg>
  )
}
