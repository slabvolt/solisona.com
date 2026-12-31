type SledId = "size13" | "size675" | "liion";

const TITLES: Record<SledId, string> = {
  size13: "Size 13 zinc-air sled",
  size675: "Size 675 zinc-air sled",
  liion: "Drop-in Li-ion sled",
};

export function SledDiagram({ id }: { id: SledId }) {
  const bodyW = id === "size675" ? 236 : 208;
  const bodyH = id === "liion" ? 118 : id === "size675" ? 132 : 108;
  const bodyX = 220 - bodyW / 2;
  const bodyY = 118;
  const doorR = id === "size675" ? 40 : 30;
  const doorY = bodyY + bodyH * 0.46;
  const vents = id === "size675" ? [-22, -11, 0, 11, 22] : [-14, 0, 14];

  return (
    <svg
      className="sled-diagram"
      viewBox="0 0 440 340"
      role="img"
      aria-label={`${TITLES[id]} on the J1 Option B dock with flat pads. Pads carry VBAT_IN/VBUS, SLED_ID, and GND at 1.27 mm pitch.`}
    >
      <g className="sled-guides" fill="#9BB3B8" fontFamily="JetBrains Mono, monospace" fontSize="13" textAnchor="middle">
        <text x="220" y="16">VBAT_IN/VBUS, SLED_ID, GND</text>
        <text x="220" y="32">1.27 mm PITCH, OPTION B</text>
      </g>

      <path
        d="M132 36 H292 L312 52 V86 H128 V52 Z"
        fill="rgba(18, 36, 40, 0.94)"
        stroke="#4FD1C5"
        strokeWidth="1.5"
      />
      <path d="M292 36 L312 52 H292 Z" fill="rgba(79, 209, 197, 0.18)" stroke="#4FD1C5" strokeWidth="1" />
      <path d="M148 50 H276" stroke="#9BB3B8" strokeWidth="1" />
      <g fill="#64E3D6">
        <rect x="158" y="58" width="12" height="18" rx="1" />
        <rect x="214" y="58" width="12" height="18" rx="1" />
        <rect x="270" y="58" width="12" height="18" rx="1" />
      </g>
      <path d="M220 86 V118" stroke="#4FD1C5" strokeWidth="1.5" />

      <g className="sled-body">
        <rect
          x={bodyX}
          y={bodyY}
          width={bodyW}
          height={bodyH}
          rx="6"
          fill="rgba(18, 36, 40, 0.92)"
          stroke="#64E3D6"
          strokeWidth="1.5"
        />
        <path d={`M${bodyX + 14} ${bodyY + 16} H${bodyX + bodyW - 14}`} stroke="rgba(155, 179, 184, 0.45)" strokeWidth="1" />

        {id !== "liion" ? (
          <g fill="none">
            <circle cx="220" cy={doorY} r={doorR} stroke="#4FD1C5" strokeWidth="1.5" />
            <circle cx="220" cy={doorY} r={doorR - 8} stroke="#9BB3B8" strokeWidth="1" />
            <path d={`M${220 - doorR + 14} ${doorY} H${220 + doorR - 14}`} stroke="#9BB3B8" strokeWidth="1" />
            <path d={`M220 ${doorY - doorR + 14} V${doorY + doorR - 14}`} stroke="#9BB3B8" strokeWidth="1" />
            <g fill="#4FD1C5" stroke="none">
              {vents.map((dx) => (
                <circle key={dx} cx={220 + dx} cy={bodyY + bodyH - 16} r="2.4" />
              ))}
            </g>
          </g>
        ) : (
          <g>
            <rect x="148" y={bodyY + 32} width="144" height="46" rx="2" fill="none" stroke="#9BB3B8" strokeWidth="1" />
            <path d={`M164 ${bodyY + 55} H276`} stroke="#4FD1C5" strokeWidth="1" />
            <text x="220" y={bodyY + 51} textAnchor="middle" fill="#9BB3B8" fontFamily="JetBrains Mono, monospace" fontSize="13">
              SEALED
            </text>
            <rect x="156" y={bodyY + bodyH - 1} width="36" height="8" rx="1" fill="#4FD1C5" />
            <rect x="248" y={bodyY + bodyH - 1} width="36" height="8" rx="1" fill="#4FD1C5" />
            <text x="220" y={bodyY + bodyH + 26} textAnchor="middle" fill="#9BB3B8" fontFamily="JetBrains Mono, monospace" fontSize="13">
              CHARGE PADS
            </text>
          </g>
        )}

        <text
          x="220"
          y="324"
          textAnchor="middle"
          fill="#EEF4F5"
          fontFamily="JetBrains Mono, monospace"
          fontSize="14"
          letterSpacing="1.6"
        >
          {id === "size13" ? "SIZE 13 ZINC-AIR" : id === "size675" ? "SIZE 675 ZINC-AIR" : "DROP-IN LI-ION"}
        </text>
      </g>
    </svg>
  );
}
