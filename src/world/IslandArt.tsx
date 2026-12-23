import type { ReactNode } from 'react';
import type { IslandId } from '../state/types';

/** All island art is drawn around (0,0), the middle of the ground, about 340 wide. */
function Land({ top, edge, cliff, children, sand = '#F7E3B4' }: { top: string; edge: string; cliff: string; sand?: string; children: ReactNode }) {
  return <g>
    <ellipse cx="0" cy="66" rx="190" ry="62" fill="#fff" opacity=".35" />
    <path d="M-168 22 Q-172 74 -110 92 Q-40 118 40 104 Q140 100 166 40 Q176 14 160 0 L-160 0Z" fill={cliff} />
    <path d="M-168 20 Q-176 -26 -110 -40 Q-40 -66 46 -52 Q150 -50 168 6 Q176 48 104 64 Q20 86 -72 72 Q-160 66 -168 20Z" fill={sand} />
    <path d="M-150 12 Q-158 -26 -100 -36 Q-36 -58 44 -46 Q138 -44 152 4 Q156 36 92 48 Q16 66 -66 56 Q-144 50 -150 12Z" fill={edge} />
    <path d="M-150 6 Q-156 -30 -100 -40 Q-36 -62 44 -50 Q138 -48 152 -2 Q154 28 92 40 Q16 58 -66 48 Q-144 42 -150 6Z" fill={top} />
    {children}
  </g>;
}
const Palm = ({ x, y, s = 1 }: { x: number; y: number; s?: number }) => <g transform={`translate(${x} ${y}) scale(${s})`}><path d="M-5 0 Q2 -40 12 -78 L20 -76 Q14 -36 8 0Z" fill="#9A6A3C" /><g fill="#2F9E5B"><path d="M16 -78 Q-14 -104 -40 -74 Q-14 -84 16 -76Z" /><path d="M16 -78 Q46 -106 70 -74 Q44 -84 16 -76Z" /><path d="M16 -78 Q0 -118 -26 -112 Q0 -102 14 -78Z" /><path d="M16 -78 Q36 -120 58 -110 Q34 -100 18 -78Z" /><path d="M16 -78 Q-8 -72 -20 -46 Q0 -66 18 -74Z" /></g><circle cx="12" cy="-72" r="5" fill="#C9803C" /><circle cx="21" cy="-70" r="5" fill="#C9803C" /></g>;
const Tree = ({ x, y, s = 1, c = '#3DAA5C' }: { x: number; y: number; s?: number; c?: string }) => <g transform={`translate(${x} ${y}) scale(${s})`}><rect x="-5" y="-30" width="10" height="32" rx="3" fill="#8A5A34" /><circle cx="0" cy="-50" r="26" fill={c} /><circle cx="-18" cy="-38" r="17" fill={c} /><circle cx="18" cy="-38" r="17" fill={c} /><circle cx="-8" cy="-58" r="9" fill="#fff" opacity=".18" /></g>;

export function HomeIsland() {
  return <Land top="#8FD16A" edge="#5FAE49" cliff="#C98F56">
    <Palm x={-112} y={6} s={1.15} />
    <g><path d="M-62 0 V-86 Q-62 -96 -52 -96 H54 Q64 -96 64 -86 V6 Q0 20 -62 0Z" fill="#FFFDF7" /><path d="M64 6 V-86 Q64 -96 54 -96 L44 -96 V10Z" fill="#DDE8F2" /><path d="M-40 -96 A40 42 0 0 1 40 -96Z" fill="#FFFDF7" /><path d="M8 -136 A40 42 0 0 1 40 -96 H16Z" fill="#DDE8F2" /><circle cx="0" cy="-143" r="6" fill="#1F6FC9" />
      <path d="M-16 11 V-34 A16 18 0 0 1 16 -34 V12Z" fill="#1F6FC9" /><path d="M0 -50 V12" stroke="#174F94" strokeWidth="2.500" /><g fill="#FFC530"><circle cx="-5" cy="-16" r="2.200" /><circle cx="5" cy="-16" r="2.200" /></g><g fill="#174F94"><circle cx="-9" cy="-32" r="1.600" /><circle cx="9" cy="-32" r="1.600" /><circle cx="-9" cy="-4" r="1.600" /><circle cx="9" cy="-4" r="1.600" /></g>
      <g><rect x="-50" y="-66" width="22" height="24" rx="11" fill="#1F6FC9" /><rect x="28" y="-66" width="22" height="24" rx="11" fill="#1F6FC9" /><path d="M-50 -48 h22 M-39 -66 v24 M28 -48 h22 M39 -66 v24" stroke="#FFFDF7" strokeWidth="2.500" /></g>
      <g fill="#E8378C"><circle cx="58" cy="-90" r="13" /><circle cx="68" cy="-74" r="11" /><circle cx="44" cy="-98" r="10" /><circle cx="70" cy="-56" r="9" /><circle cx="64" cy="-40" r="7" /></g><g fill="#FF7FB8"><circle cx="54" cy="-94" r="4" /><circle cx="70" cy="-78" r="4" /><circle cx="68" cy="-58" r="3.500" /></g></g>
    <Tree x={112} y={14} s={0.8} c="#4DB36A" />
  </Land>;
}
const ART: Record<IslandId, () => ReactNode> = {
  vocabulary: () => <Land top="#FFD873" edge="#E5AE3B" cliff="#B9702F">
    <g transform="translate(0 -18)"><path d="M0 20 Q-52 -6 -104 12 V-72 Q-52 -92 0 -64Z" fill="#FFFDF7" /><path d="M0 20 Q52 -6 104 12 V-72 Q52 -92 0 -64Z" fill="#EFF4FA" /><path d="M-104 12 V22 Q-52 4 0 32 Q52 4 104 22 V12 Q52 -6 0 20 Q-52 -6 -104 12Z" fill="#E8378C" /><g fontWeight="800" fontSize="44" textAnchor="middle"><text x="-52" y="-16" fill="#1F86C9">A</text><text x="50" y="-16" fill="#3DAA5C">ض</text></g></g>
    <g transform="translate(112 24) rotate(12)"><rect x="-10" y="-84" width="20" height="66" fill="#F2703D" /><path d="M-10 -18 L0 4 L10 -18Z" fill="#F7E3B4" /><path d="M-4 -5 L0 4 L4 -5Z" fill="#28335A" /><rect x="-10" y="-96" width="20" height="13" rx="5" fill="#FF9FC4" /></g>
    <g transform="translate(-118 26)"><rect x="-20" y="-38" width="38" height="38" rx="7" fill="#1FA3B8" /><text y="-10" textAnchor="middle" fontWeight="800" fontSize="28" fill="#fff">é</text></g></Land>,
  science: () => <Land top="#8ED9C4" edge="#4FB39B" cliff="#7B8AA6">
    <g transform="translate(-58 6)"><path d="M-18 0 L-10 -88 H10 L18 0Z" fill="#FFFDF7" /><g className="spin" style={{ transformOrigin: '0 -88px' }}>{[0, 90, 180, 270].map((a) => <path key={a} d="M-4 -92 L-10 -148 H10 L4 -92Z" fill="#F2703D" transform={`rotate(${a} 0 -88)`} />)}</g><circle cy="-88" r="7" fill="#28335A" /></g>
    <g transform="translate(58 14)"><path d="M-42 0 V-46 A42 42 0 0 1 42 -46 V0 H18 V-46 A18 18 0 0 0 -18 -46 V0Z" fill="#D93A3A" /><path d="M-42 0 V-18 H-18 V0Z M18 0 V-18 H42 V0Z" fill="#E9EEF5" /><path d="M-52 12 l-8 10 M0 16 v12 M52 12 l8 10" stroke="#FFC530" strokeWidth="5" strokeLinecap="round" /></g></Land>,
  animals: () => <Land top="#C7D66B" edge="#94AB3E" cliff="#A8693B">
    <g transform="translate(-96 8)"><path d="M-5 0 Q0 -40 -16 -70 M2 -30 Q12 -50 26 -66" stroke="#8A5A34" strokeWidth="9" fill="none" strokeLinecap="round" /><ellipse cx="4" cy="-80" rx="58" ry="18" fill="#4B9444" /><ellipse cx="-6" cy="-90" rx="36" ry="12" fill="#61AD55" /></g>
    <g transform="translate(40 14)" fill="#8FA3BD"><ellipse cx="0" cy="-46" rx="46" ry="33" /><rect x="-36" y="-32" width="18" height="34" rx="7" /><rect x="-8" y="-30" width="17" height="34" rx="7" fill="#7C91AD" /><rect x="18" y="-32" width="18" height="34" rx="7" /><circle cx="48" cy="-66" r="25" /><path d="M68 -62 Q86 -40 74 -14 Q90 -14 84 -28" stroke="#8FA3BD" strokeWidth="11" fill="none" strokeLinecap="round" /><ellipse cx="34" cy="-68" rx="17" ry="22" fill="#A9BBD1" /><circle cx="56" cy="-72" r="3.500" fill="#1D2B53" /></g>
    <Tree x={-128} y={34} s={0.5} c="#61AD55" /></Land>,
  space: () => <Land top="#B9BFDC" edge="#8E95BC" cliff="#5B5F8F" sand="#D9DCEE">
    <ellipse cx="-92" cy="2" rx="28" ry="11" fill="#8E95BC" /><ellipse cx="96" cy="20" rx="20" ry="8" fill="#8E95BC" /><ellipse cx="86" cy="-24" rx="14" ry="6" fill="#8E95BC" />
    <g transform="translate(0 8)"><path d="M-46 6 H46 L36 -8 H-36Z" fill="#4A4F7D" /><path d="M-22 -14 Q-34 -80 0 -132 Q34 -80 22 -14Z" fill="#FFFDF7" /><path d="M-14 -100 Q-8 -118 0 -132 Q8 -118 14 -100 Q0 -108 -14 -100Z" fill="#E8378C" /><circle cy="-72" r="12" fill="#7FD6FF" stroke="#28335A" strokeWidth="4" /><path d="M-24 -44 L-44 -10 L-22 -16Z M24 -44 L44 -10 L22 -16Z" fill="#E8378C" /></g>
    <g transform="translate(112 -76)"><circle r="16" fill="#FFC530" /><ellipse rx="28" ry="7" fill="none" stroke="#F2703D" strokeWidth="4" transform="rotate(-18)" /></g></Land>,
  geography: () => <Land top="#9CD67B" edge="#66AE4F" cliff="#A8693B">
    <g transform="translate(-18 6)"><path d="M-34 0 H34 L22 -12 H-22Z" fill="#8A5A34" /><path d="M-52 -66 A54 54 0 0 0 40 -24" stroke="#C98A2B" strokeWidth="7" fill="none" /><circle cy="-66" r="46" fill="#3D9BE0" /><path d="M-30 -96 Q-6 -104 0 -86 Q-4 -72 -22 -70 Q-40 -76 -30 -96Z M8 -76 Q34 -84 40 -64 Q30 -38 14 -44 Q2 -60 8 -76Z M-24 -52 Q-10 -56 -8 -44 Q-14 -30 -22 -36Z" fill="#5FC46C" /><path d="M-34 -92 Q-22 -110 -2 -110" stroke="#fff" strokeWidth="5" opacity=".6" fill="none" strokeLinecap="round" /></g>
    <g transform="translate(96 18)"><path d="M-22 0 Q-8 -40 -4 -96 H4 Q8 -40 22 0 H12 Q0 -18 -12 0Z" fill="#7A6A8E" /><path d="M-13 -34 H13 M-8 -62 H8" stroke="#7A6A8E" strokeWidth="5" /></g>
    <g transform="translate(-116 14)"><path d="M0 0 V-62" stroke="#8A5A34" strokeWidth="5" /><path className="flag-wave" d="M2 -62 Q18 -70 34 -62 V-38 Q18 -46 2 -38Z" fill="#E8378C" /></g></Land>,
  brain: () => <Land top="#F3A6CC" edge="#D374A6" cliff="#8E5AA8">
    <g transform="translate(-44 12)"><rect x="-64" y="-58" width="112" height="60" rx="8" fill="#3B8F55" /><path d="M-52 -46 H36 V-10 H-52 V-34 H18 V-22 H-34" stroke="#CDEFB9" strokeWidth="6" fill="none" strokeLinejoin="round" /></g>
    <g transform="translate(78 10)"><path d="M-14 -8 H14 V8 H-14Z" fill="#7A8794" /><path d="M-14 -8 Q-16 -26 -28 -38 A38 38 0 1 1 28 -38 Q16 -26 14 -8Z" fill="#FFD95A" /><path d="M-8 -10 V-34 L0 -44 L8 -34 V-10" stroke="#F2703D" strokeWidth="4" fill="none" /></g>
    <g transform="translate(-6 -76) rotate(-10)"><path d="M-22 -22 h14 a9 9 0 1 1 16 0 h14 v14 a9 9 0 1 1 0 16 v14 h-44z" fill="#1FA3B8" /></g></Land>,
  creativity: () => <Land top="#FFC2A1" edge="#EE8F66" cliff="#9C5A86">
    <g fill="none" strokeWidth="11"><path d="M-104 4 A84 84 0 0 1 64 4" stroke="#E8378C" /><path d="M-93 4 A73 73 0 0 1 53 4" stroke="#FFC530" /><path d="M-82 4 A62 62 0 0 1 42 4" stroke="#3DAA5C" /><path d="M-71 4 A51 51 0 0 1 31 4" stroke="#1F86C9" /></g>
    <g transform="translate(-20 18)"><rect x="-24" y="-38" width="48" height="40" rx="6" fill="#FFFDF7" /><path d="M-24 -30 Q-12 -14 -4 -30 Q4 -10 12 -30 Q18 -22 24 -30 V-38 H-24Z" fill="#7B4FC9" /></g>
    <g transform="translate(104 20) rotate(16)"><rect x="-7" y="-92" width="14" height="58" rx="5" fill="#C98A2B" /><rect x="-9" y="-40" width="18" height="15" fill="#B8C4D4" /><path d="M-9 -26 Q-14 -8 0 6 Q14 -8 9 -26Z" fill="#E8378C" /></g></Land>,
  lab: () => <Land top="#A9E3EC" edge="#67BDCB" cliff="#55708F">
    <g transform="translate(-52 8)"><path d="M-14 -108 H14 V-66 L44 -8 Q48 4 34 4 H-34 Q-48 4 -44 -8 L-14 -66Z" fill="#fff" opacity=".85" /><path d="M-28 -38 H28 L42 -8 Q46 2 34 2 H-34 Q-46 2 -42 -8Z" fill="#3DAA5C" /><rect x="-19" y="-114" width="38" height="10" rx="5" fill="#7A8794" /><g className="bubbles" fill="#3DAA5C"><circle cx="0" cy="-124" r="7" /><circle cx="14" cy="-138" r="5" /><circle cx="-10" cy="-146" r="4" /></g><circle cx="-12" cy="-20" r="5" fill="#fff" opacity=".6" /><circle cx="10" cy="-12" r="4" fill="#fff" opacity=".6" /></g>
    <g transform="translate(58 10)"><rect x="-44" y="-52" width="88" height="54" rx="6" fill="#FFFDF7" /><path d="M-50 -50 L0 -84 L50 -50Z" fill="#F2703D" /><rect x="-12" y="-32" width="24" height="34" rx="4" fill="#1F6FC9" /><circle cx="-28" cy="-28" r="7" fill="#7FD6FF" /><circle cx="28" cy="-28" r="7" fill="#7FD6FF" /></g></Land>,
};
export const IslandArt = ({ id }: { id: IslandId }) => <>{ART[id]()}</>;

export const THEME: Record<IslandId, { sky: string; hill: string; ground: string; accent: string }> = {
  vocabulary: { sky: '#FFF0C2', hill: '#FFD873', ground: '#E9B244', accent: '#C46A12' },
  science: { sky: '#D3F4EC', hill: '#8ED9C4', ground: '#4FB39B', accent: '#1B7A66' },
  animals: { sky: '#FDEBC0', hill: '#C7D66B', ground: '#94AB3E', accent: '#5F7422' },
  space: { sky: '#262B5E', hill: '#5B5F8F', ground: '#8E95BC', accent: '#4A4F9D' },
  geography: { sky: '#CBEBFF', hill: '#9CD67B', ground: '#66AE4F', accent: '#2C7A3B' },
  brain: { sky: '#FFE3F0', hill: '#F3A6CC', ground: '#D374A6', accent: '#A93C78' },
  creativity: { sky: '#FFE9DA', hill: '#FFC2A1', ground: '#EE8F66', accent: '#B94E22' },
  lab: { sky: '#DDF5F9', hill: '#A9E3EC', ground: '#67BDCB', accent: '#1F7587' },
};
