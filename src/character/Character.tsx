import { tr } from '../i18n';
import { memo, useId, type ReactNode } from 'react';
import type { Emotion, Look, Pose } from '../state/types';
import './character.css';

/** Mix a hex colour towards black (amount < 0) or white (amount > 0). */
export function shade(hex: string, amount: number): string {
  const n = parseInt(hex.slice(1), 16);
  const to = amount < 0 ? 0 : 255, a = Math.abs(amount);
  const c = [n >> 16, (n >> 8) & 255, n & 255].map((v) => Math.round(v + (to - v) * a));
  return `#${c.map((v) => v.toString(16).padStart(2, '0')).join('')}`;
}

const FACE: Record<string, string> = {
  round: 'M120 38 C166 38 188 70 188 106 C188 146 158 172 120 172 C82 172 52 146 52 106 C52 70 74 38 120 38Z',
  oval: 'M120 34 C162 34 180 68 180 106 C180 150 152 178 120 178 C88 178 60 150 60 106 C60 68 78 34 120 34Z',
  square: 'M120 38 C168 38 184 60 184 104 C184 152 168 172 120 172 C72 172 56 152 56 104 C56 60 72 38 120 38Z',
  heart: 'M120 38 C170 38 190 66 188 100 C185 142 146 176 120 177 C94 176 55 142 52 100 C50 66 70 38 120 38Z',
  wide: 'M120 40 C172 40 194 74 194 110 C194 150 160 170 120 170 C80 170 46 150 46 110 C46 74 68 40 120 40Z',
};

interface Props {
  look: Look;
  emotion?: Emotion;
  pose?: Pose;
  talking?: boolean;
  flip?: boolean;
  /** Crop to head and shoulders, for avatars. */
  bust?: boolean;
  className?: string;
  title?: string;
}

/**
 * The one and only character. Every screen draws the teacher through this component from the saved
 * `look`, which is what keeps the appearance identical everywhere.
 */
export const Character = memo(function Character({ look, emotion, pose = 'idle', talking = false, flip = false, bust = false, className = '', title }: Props) {
  const uid = useId().replace(/[^a-zA-Z0-9]/g, '');
  const mood = emotion ?? look.expression;
  const c = {
    skin: look.skin, skinD: shade(look.skin, -0.14), skinL: shade(look.skin, 0.2),
    hair: look.hairColor, hairD: shade(look.hairColor, -0.25), hairL: shade(look.hairColor, 0.18),
    cloth: look.outfitColor, clothD: shade(look.outfitColor, -0.18), clothL: shade(look.outfitColor, 0.3),
    shoe: look.shoeColor, shoeD: shade(look.shoeColor, -0.25),
  };
  const o = outfit(look.outfit, c);
  const rightArm = <g className="c-arm c-arm-r">{arm(154, 1, o.sleeve, o.sleeveLong, c.skin, c.skinD, o.glove)}</g>;
  return (
    <svg
      className={`char pose-${pose} ${talking ? 'is-talking' : ''} ${className}`}
      viewBox={bust ? '16 -18 208 208' : '0 -30 240 370'}
      role="img" aria-label={title ?? tr('Your teacher')}
    >
      <defs>
        <clipPath id={`face${uid}`}><path d={FACE[look.face] ?? FACE.round} /></clipPath>
      </defs>
      <g transform={flip ? 'translate(240 0) scale(-1 1)' : undefined}>
        {!bust && <ellipse className="c-shadow" cx="120" cy="326" rx="58" ry="9" fill="#1D2B53" opacity=".18" />}
        <g className="c-all">
          {look.extra === 'wings' && <Wings />}
          {(look.extra === 'cape' || look.outfit === 'hero') && <path className="c-cape" d="M88 178 Q60 240 54 296 Q86 284 120 296 Q154 284 186 296 Q180 240 152 178Z" fill={look.outfit === 'hero' ? '#FFC530' : '#D93A3A'} />}
          {look.extra === 'backpack' && <g><rect x="74" y="180" width="92" height="70" rx="22" fill="#B9702F" /><rect x="74" y="180" width="92" height="70" rx="22" fill="none" stroke="#8a4f1d" strokeWidth="3" /></g>}
          <g className="c-headback"><HairBack id={look.hair} c={c} /></g>

          <g className="c-leg c-leg-l">{leg(100, o.legs, look.shoes, c)}</g>
          <g className="c-leg c-leg-r">{leg(140, o.legs, look.shoes, c)}</g>

          <g className="c-body">
            <g className="c-arm c-arm-l">{arm(86, -1, o.sleeve, o.sleeveLong, c.skin, c.skinD, o.glove)}</g>
            <rect x="107" y="160" width="26" height="24" rx="10" fill={c.skinD} />
            {o.torso}
            {look.extra === 'backpack' && <g fill="none" stroke="#8a4f1d" strokeWidth="7" strokeLinecap="round"><path d="M98 180 Q92 206 95 232" /><path d="M142 180 Q148 206 145 232" /></g>}
            {look.extra === 'scarf' && <g fill="#E8378C"><rect x="92" y="170" width="56" height="16" rx="8" /><rect x="132" y="178" width="15" height="42" rx="6" transform="rotate(-8 139 178)" /><path d="M133 206 l14 -2" stroke="#fff" strokeWidth="4" /></g>}
            {look.extra === 'medal' && <g><path d="M106 178 L120 208 L134 178" fill="none" stroke="#D93A3A" strokeWidth="5" /><circle cx="120" cy="215" r="11" fill="#FFC530" stroke="#C98A00" strokeWidth="2.5" /><path d="M120 208.500l2 4.300 4.700.6-3.400 3.200.9 4.600-4.200-2.300-4.200 2.300.9-4.600-3.400-3.200 4.700-.6z" fill="#fff" /></g>}
            {look.extra === 'bowtie' && <path d="M120 184 L102 175 V195Z M120 184 L138 175 V195Z" fill="#D93A3A" stroke="#9c2020" strokeWidth="2" strokeLinejoin="round" />}
            {pose !== 'think' && rightArm}
          </g>

          <g className="c-head">
            {look.hair !== 'hijab' && <g fill={c.skin}><circle cx="53" cy="112" r="12" /><circle cx="187" cy="112" r="12" /><circle cx="53" cy="112" r="6" fill={c.skinD} /><circle cx="187" cy="112" r="6" fill={c.skinD} /></g>}
            <path d={FACE[look.face] ?? FACE.round} fill={c.skin} />
            <g clipPath={`url(#face${uid})`}>
              <ellipse cx="120" cy="186" rx="70" ry="26" fill={c.skinD} opacity=".35" />
              <ellipse cx="77" cy="131" rx="13" ry="8.500" fill="#F0567A" opacity=".32" />
              <ellipse cx="163" cy="131" rx="13" ry="8.500" fill="#F0567A" opacity=".32" />
            </g>
            <Brows id={look.brows} mood={mood} color={look.hair === 'none' || look.hair === 'hijab' ? '#4A2D1C' : c.hairD} />
            <Eyes id={look.eyes} color={look.eyeColor} mood={mood} />
            <path d="M115 124 Q120 129 125 124" fill="none" stroke={c.skinD} strokeWidth="4" strokeLinecap="round" />
            <Mouth mood={mood} talking={talking} />
            <HairFront id={look.hair} c={c} />
            <Eyewear id={look.eyewear} />
            <Headwear id={look.headwear} c={c} />
          </g>
          {/* When thinking, the hand comes up in front of the chin. */}
          {pose === 'think' && rightArm}
        </g>
      </g>
    </svg>
  );
});

type C = { skin: string; skinD: string; skinL: string; hair: string; hairD: string; hairL: string; cloth: string; clothD: string; clothL: string; shoe: string; shoeD: string };

/* ---------- limbs ---------- */
function arm(x: number, side: 1 | -1, sleeve: string, long: boolean, skin: string, skinD: string, glove?: string) {
  const ex = x + side * 13, ey = 236;
  return (
    <g>
      <path d={`M${x} 190 Q${x + side * 12} 210 ${ex} ${ey}`} stroke={skin} strokeWidth="17" strokeLinecap="round" fill="none" />
      <path d={long ? `M${x} 190 Q${x + side * 12} 210 ${ex - side} ${ey - 6}` : `M${x} 190 L${x + side * 6} 205`} stroke={sleeve} strokeWidth="21" strokeLinecap="round" fill="none" />
      <circle cx={ex} cy={ey + 3} r="10.500" fill={glove ?? skin} />
      <path d={`M${ex - side * 6} ${ey - 1} q${-side * 7} 1 ${-side * 5} 7`} stroke={glove ?? skinD} strokeWidth="5" strokeLinecap="round" fill="none" />
    </g>
  );
}
function leg(x: number, legs: { color: string; long: boolean }, shoes: string, c: C) {
  return (
    <g>
      <rect x={x - 10} y="244" width="20" height="68" rx="10" fill={c.skin} />
      <rect x={x - 12} y="240" width="24" height={legs.long ? 66 : 32} rx="9" fill={legs.color} />
      {shoes === 'sneakers' && <g><path d={`M${x - 14} 322 v-14 q0 -9 12 -9 h6 q14 4 14 16 v7z`} fill={c.shoe} /><rect x={x - 16} y="318" width="36" height="8" rx="4" fill="#fff" /><path d={`M${x - 3} 306 h9 M${x - 2} 311 h11`} stroke="#fff" strokeWidth="2.500" strokeLinecap="round" /></g>}
      {shoes === 'boots' && <g><path d={`M${x - 14} 322 v-36 q14 -6 27 0 v18 q7 4 7 18z`} fill={c.shoe} /><rect x={x - 15} y="283" width="29" height="9" rx="4.500" fill={c.shoeD} /><rect x={x - 15} y="319" width="36" height="7" rx="3" fill={c.shoeD} /></g>}
      {shoes === 'sandals' && <g><ellipse cx={x + 2} cy="315" rx="15" ry="9" fill={c.skin} /><rect x={x - 14} y="319" width="33" height="7" rx="3.500" fill={c.shoeD} /><path d={`M${x - 11} 312 q13 -10 26 2`} stroke={c.shoe} strokeWidth="6" fill="none" strokeLinecap="round" /></g>}
      {shoes === 'rocket' && <g><path className="c-flame" d={`M${x - 9} 324 q10 26 20 0z`} fill="#FF8A1F" /><path d={`M${x - 15} 322 v-34 q15 -8 29 0 v16 q8 4 8 18z`} fill="#DDE6F0" /><rect x={x - 15} y="296" width="29" height="8" fill={c.shoe} /><rect x={x - 16} y="318" width="39" height="8" rx="4" fill="#5B6B85" /></g>}
    </g>
  );
}

/* ---------- clothes ---------- */
const TORSO = 'M96 174 Q120 184 144 174 Q160 176 162 194 L160 250 Q120 260 80 250 L78 194 Q80 176 96 174Z';
function outfit(id: string, c: C): { torso: ReactNode; sleeve: string; sleeveLong: boolean; legs: { color: string; long: boolean }; glove?: string } {
  const jeans = { color: '#3A5A8C', long: true };
  switch (id) {
    case 'hoodie': return { sleeve: c.cloth, sleeveLong: true, legs: jeans, torso: <g><path d={TORSO} fill={c.cloth} /><path d="M92 174 Q120 204 148 174 Q152 190 120 198 Q88 190 92 174Z" fill={c.clothD} /><path d="M98 226 h44 l6 22 h-56z" fill={c.clothD} /><path d="M112 192 v16 M128 192 v16" stroke="#fff" strokeWidth="3.500" strokeLinecap="round" /></g> };
    case 'dress': return { sleeve: c.cloth, sleeveLong: false, legs: { color: c.skin, long: false }, torso: <g><path d="M98 174 Q120 186 142 174 Q156 176 156 194 L152 216 Q170 252 176 274 Q120 292 64 274 Q70 252 88 216 L84 194 Q84 176 98 174Z" fill={c.cloth} /><path d="M88 214 Q120 224 152 214 l2 9 Q120 232 86 223Z" fill={c.clothD} /><path d="M66 268 Q120 286 174 268" stroke={c.clothL} strokeWidth="5" fill="none" /><g fill={c.clothL}><circle cx="98" cy="246" r="4" /><circle cx="122" cy="252" r="4" /><circle cx="146" cy="244" r="4" /></g></g> };
    case 'football': return { sleeve: c.cloth, sleeveLong: false, legs: { color: '#FFFDF7', long: false }, torso: <g><path d={TORSO} fill={c.cloth} /><path d="M104 177 L120 194 L136 177" fill="none" stroke="#fff" strokeWidth="5" /><text x="120" y="236" textAnchor="middle" fontSize="38" fontWeight="800" fill="#fff" stroke={c.clothD} strokeWidth="1">8</text></g> };
    case 'scientist': return { sleeve: '#F7FAFF', sleeveLong: true, legs: { color: '#28335A', long: true }, torso: <g><path d={TORSO} fill={c.cloth} /><path d="M96 174 Q80 176 78 194 L76 272 Q96 278 112 274 L116 200Z M144 174 Q160 176 162 194 L164 272 Q144 278 128 274 L124 200Z" fill="#F7FAFF" stroke="#CBD6E6" strokeWidth="2.500" /><rect x="136" y="212" width="18" height="16" rx="3" fill="#E4ECF7" /><path d="M141 214 v-9 M147 214 v-7" stroke="#D93A3A" strokeWidth="3" strokeLinecap="round" /></g> };
    case 'jebba': return { sleeve: c.cloth, sleeveLong: false, legs: { color: '#FFFDF7', long: true }, torso: <g><path d="M96 174 Q120 184 144 174 Q162 176 166 196 L172 286 Q120 298 68 286 L74 196 Q78 176 96 174Z" fill={c.cloth} /><path d="M108 178 L120 224 L132 178" fill="none" stroke="#FFD873" strokeWidth="4" strokeLinejoin="round" /><path d="M120 224 v24 M82 200 l-6 74 M158 200 l6 74" stroke="#FFD873" strokeWidth="3" /><g fill="#FFD873"><circle cx="120" cy="192" r="2.600" /><circle cx="120" cy="201" r="2.600" /><circle cx="120" cy="210" r="2.600" /></g></g> };
    case 'astronaut': return { sleeve: '#F1F5FB', sleeveLong: true, glove: c.cloth, legs: { color: '#F1F5FB', long: true }, torso: <g><path d={TORSO} fill="#F1F5FB" stroke="#C5D1E3" strokeWidth="2.500" /><rect x="88" y="170" width="64" height="15" rx="7.500" fill={c.cloth} /><rect x="100" y="200" width="40" height="28" rx="6" fill="#28335A" /><circle cx="110" cy="209" r="4" fill="#FF5A5A" /><circle cx="121" cy="209" r="4" fill="#FFC530" /><circle cx="132" cy="209" r="4" fill="#4BD37B" /><rect x="106" y="217" width="28" height="5" rx="2.500" fill="#7FD6FF" /><path d="M80 240 Q120 250 160 240" stroke={c.cloth} strokeWidth="6" fill="none" /></g> };
    case 'hero': return { sleeve: c.cloth, sleeveLong: true, glove: '#FFC530', legs: { color: c.cloth, long: true }, torso: <g><path d={TORSO} fill={c.cloth} /><path d="M80 238 Q120 248 160 238 l0 12 Q120 260 80 250Z" fill="#FFC530" /><circle cx="120" cy="207" r="18" fill="#FFC530" /><path d="M120 194l3.900 8.200 9 1.200-6.600 6.200 1.700 8.900-8-4.400-8 4.400 1.700-8.900-6.600-6.200 9-1.200z" fill={c.clothD} /></g> };
    case 'wizard': return { sleeve: c.clothD, sleeveLong: true, legs: { color: '#28335A', long: true }, torso: <g><path d="M96 174 Q120 184 144 174 Q162 176 164 196 L178 292 Q120 306 62 292 L76 196 Q78 176 96 174Z" fill={c.cloth} /><path d="M80 230 Q120 242 160 230 l1 9 Q120 252 79 239Z" fill="#FFC530" /><g fill="#FFE9A8"><path d="M98 262l2.500 5 5.500.8-4 3.800 1 5.400-5-2.600-5 2.600 1-5.400-4-3.800 5.500-.8z" /><circle cx="142" cy="270" r="4" /><circle cx="146" cy="208" r="3.500" /><circle cx="96" cy="206" r="3" /></g></g> };
    case 'explorer': return { sleeve: c.cloth, sleeveLong: false, legs: { color: '#8A6A45', long: false }, torso: <g><path d={TORSO} fill={c.cloth} /><path d="M96 174 L82 178 L80 250 Q92 254 104 255 L108 198Z M144 174 L158 178 L160 250 Q148 254 136 255 L132 198Z" fill="#D9B77E" /><rect x="84" y="218" width="16" height="15" rx="3" fill="#B98F52" /><rect x="140" y="218" width="16" height="15" rx="3" fill="#B98F52" /><path d="M84 223 h16 M140 223 h16" stroke="#8A6A45" strokeWidth="2.500" /></g> };
    default: return { sleeve: c.cloth, sleeveLong: false, legs: jeans, torso: <g><path d={TORSO} fill={c.cloth} /><path d="M98 175 Q120 194 142 175" stroke={c.clothD} strokeWidth="5" fill="none" /><path d="M120 200l5 10.500 11.500 1.500-8.400 8 2.100 11.400-10.200-5.600-10.200 5.600 2.100-11.400-8.400-8 11.500-1.500z" fill={c.clothL} /></g> };
  }
}

/* ---------- face ---------- */
function Eyes({ id, color, mood }: { id: string; color: string; mood: Emotion }) {
  const smile = mood === 'excited';
  if (smile) return <g fill="none" stroke="#1D2B53" strokeWidth="6.500" strokeLinecap="round"><path d="M80 111 Q92 94 104 111" /><path d="M136 111 Q148 94 160 111" /></g>;
  const r = { round: [12, 14], big: [16, 18], almond: [15, 11], sleepy: [13, 13], lash: [13, 15], dot: [7, 8] }[id] ?? [12, 14];
  const [dx, dy] = mood === 'thinking' ? [4, -5] : [0, 0];
  const wide = mood === 'surprised' ? 1.15 : 1;
  const eye = (cx: number, side: 1 | -1) => (
    <g transform={`translate(${cx} 108)`}>
      {id === 'dot' ? <><ellipse rx={r[0] * wide} ry={r[1] * wide} fill={shade(color, -0.45)} /><circle cx={-2 + dx / 2} cy={-3 + dy / 2} r="2.600" fill="#fff" /></> : <>
        <ellipse rx={r[0] * wide} ry={r[1] * wide} fill="#fff" stroke="#1D2B53" strokeWidth="1.800" />
        <circle cx={dx} cy={dy + 1} r={Math.min(r[0], r[1]) * 0.74} fill={color} />
        <circle cx={dx} cy={dy + 1} r={Math.min(r[0], r[1]) * 0.42} fill="#14182B" />
        <circle cx={dx - 3.500} cy={dy - 3} r={Math.min(r[0], r[1]) * 0.25} fill="#fff" />
        <circle cx={dx + 3.500} cy={dy + 4} r="1.700" fill="#fff" opacity=".8" />
        <path d={`M${-r[0] - 1} ${-r[1] * 0.35} Q0 ${-r[1] * 1.45} ${r[0] + 1} ${-r[1] * 0.35}`} fill="none" stroke="#1D2B53" strokeWidth="4" strokeLinecap="round" />
        {id === 'lash' && <path d={side < 0 ? 'M-12 -8 l-7 -5 M-8 -13 l-5 -7' : 'M12 -8 l7 -5 M8 -13 l5 -7'} stroke="#1D2B53" strokeWidth="3" strokeLinecap="round" />}
      </>}
    </g>
  );
  const lid = id === 'sleepy' || mood === 'cool' || mood === 'calm';
  return (
    <g className="c-eyes">
      {eye(92, -1)}{mood === 'cheeky' ? <path d="M136 108 Q148 118 160 106" fill="none" stroke="#1D2B53" strokeWidth="6" strokeLinecap="round" /> : eye(148, 1)}
      {lid && id !== 'dot' && <g className="c-lids" stroke="#1D2B53" strokeWidth="3.500" strokeLinecap="round"><path d={`M${92 - r[0]} 103 h${r[0] * 2}`} /><path d={`M${148 - r[0]} 103 h${r[0] * 2}`} /></g>}
    </g>
  );
}
function Brows({ id, mood, color }: { id: string; mood: Emotion; color: string }) {
  const w = { soft: 5, thick: 9, arched: 5, straight: 5.5, short: 7 }[id] ?? 5;
  const d = { soft: 'M-13 2 Q0 -6 13 1', thick: 'M-14 3 Q0 -6 14 1', arched: 'M-14 5 Q2 -12 14 2', straight: 'M-13 0 L13 0', short: 'M-7 0 Q0 -3 7 0' }[id] ?? 'M-13 2 Q0 -6 13 1';
  const lift = { surprised: -9, excited: -6, thinking: -2, caring: -2, cool: 3, happy: 0, calm: 0, cheeky: -2 }[mood];
  const tilt = { surprised: 0, excited: 0, thinking: -8, caring: -14, cool: 8, happy: 0, calm: -4, cheeky: -6 }[mood];
  return <g fill="none" stroke={color} strokeWidth={w} strokeLinecap="round">
    <path d={d} transform={`translate(92 ${84 + lift}) rotate(${tilt})`} />
    <path d={d} transform={`translate(148 ${84 + lift - (mood === 'thinking' || mood === 'cheeky' ? 6 : 0)}) scale(-1 1) rotate(${tilt})`} />
  </g>;
}
function Mouth({ mood, talking }: { mood: Emotion; talking: boolean }) {
  if (talking) return <g className="c-talk"><path d="M104 140 Q120 136 136 140 Q134 160 120 160 Q106 160 104 140Z" fill="#7A1F35" /><path d="M111 153 Q120 147 129 153 Q125 159 120 159 Q115 159 111 153Z" fill="#FF7D92" /></g>;
  const line = { fill: 'none', stroke: '#7A1F35', strokeWidth: 5, strokeLinecap: 'round' as const };
  switch (mood) {
    case 'excited': return <g><path d="M98 138 Q120 144 142 138 Q140 164 120 164 Q100 164 98 138Z" fill="#7A1F35" /><path d="M102 140 Q120 145 138 140 l-1 6 Q120 150 103 146Z" fill="#fff" /><path d="M108 156 Q120 148 132 156 Q127 163 120 163 Q113 163 108 156Z" fill="#FF7D92" /></g>;
    case 'surprised': return <ellipse cx="120" cy="149" rx="9" ry="11" fill="#7A1F35" />;
    case 'cool': return <path d="M106 146 Q124 152 138 140" {...line} />;
    case 'calm': return <path d="M108 145 Q120 152 132 145" {...line} />;
    case 'cheeky': return <g><path d="M102 141 Q120 160 138 141" {...line} /><path d="M118 151 q1 13 9 12 q8 -2 5 -15z" fill="#FF7D92" stroke="#7A1F35" strokeWidth="2.500" /></g>;
    case 'thinking': return <path d="M110 148 Q118 143 130 147" {...line} />;
    case 'caring': return <path d="M106 143 Q120 154 134 143" {...line} />;
    default: return <g><path d="M101 139 Q120 145 139 139 Q136 159 120 159 Q104 159 101 139Z" fill="#7A1F35" /><path d="M104 141 Q120 146 136 141 l-1 5 Q120 150 105 146Z" fill="#fff" /></g>;
  }
}

/* ---------- hair ---------- */
function HairBack({ id, c }: { id: string; c: C }) {
  switch (id) {
    case 'long': return <path d="M46 100 Q38 34 120 26 Q202 34 194 100 L200 214 Q176 228 156 212 L84 212 Q64 228 40 214Z" fill={c.hairD} />;
    case 'wavy': return <path d="M46 100 Q36 30 120 24 Q204 30 194 100 Q212 122 198 146 Q216 170 200 194 Q206 226 176 226 L64 226 Q34 226 40 194 Q24 170 42 146 Q28 122 46 100Z" fill={c.hairD} />;
    case 'bob': return <path d="M44 104 Q36 30 120 26 Q204 30 196 104 L198 158 Q180 178 160 166 L80 166 Q60 178 42 158Z" fill={c.hairD} />;
    case 'ponytail': return <g className="c-tail"><path d="M168 54 Q222 40 222 104 Q222 156 198 182 Q200 142 184 112 Q170 88 168 54Z" fill={c.hairD} /><circle cx="176" cy="60" r="9" fill="#E8378C" /></g>;
    case 'braids': return <g fill={c.hair} stroke={c.hairD} strokeWidth="3">{[44, 196].map((x) => <g key={x}>{[128, 150, 172, 194].map((y) => <ellipse key={y} cx={x} cy={y} rx="13" ry="14" />)}<path d={`M${x - 8} 210 h16 l3 16 h-22z`} /><rect x={x - 9} y="204" width="18" height="8" rx="4" fill="#FFC530" stroke="none" /></g>)}</g>;
    case 'buns': return <g fill={c.hair} stroke={c.hairD} strokeWidth="3"><circle cx="66" cy="38" r="25" /><circle cx="174" cy="38" r="25" /><path d="M54 34 q12 -12 24 0 M162 34 q12 -12 24 0" fill="none" /></g>;
    case 'afro': return <g fill={c.hairD}><circle cx="120" cy="78" r="88" /><circle cx="44" cy="106" r="32" /><circle cx="196" cy="106" r="32" /></g>;
    case 'hijab': return <path d="M42 104 Q38 20 120 18 Q202 20 198 104 Q204 170 176 204 L64 204 Q36 170 42 104Z" fill={c.hairD} />;
    default: return null;
  }
}
const CAP_HAIR = 'M50 104 Q42 32 120 28 Q198 32 190 104 Q184 82 170 70 Q120 58 70 70 Q56 82 50 104Z';
function HairFront({ id, c }: { id: string; c: C }) {
  const shine = <path d="M78 52 Q100 38 128 40" stroke={c.hairL} strokeWidth="7" strokeLinecap="round" fill="none" opacity=".8" />;
  switch (id) {
    case 'none': return null;
    case 'fade': return <g><path d={CAP_HAIR} fill={c.hair} opacity=".85" /><path d="M66 76 Q120 60 174 76" stroke={c.hairD} strokeWidth="3" fill="none" opacity=".5" /></g>;
    case 'short': return <g><path d="M48 106 Q36 28 118 24 Q206 26 192 106 Q188 88 178 78 Q160 82 146 68 Q128 84 104 70 Q88 86 64 80 Q52 90 48 106Z" fill={c.hair} />{shine}</g>;
    case 'spiky': return <g><path d="M48 106 Q42 82 48 62 L34 48 L60 46 L58 20 L86 32 L98 4 L120 26 L142 4 L154 32 L182 20 L180 46 L206 48 L192 62 Q198 82 192 106 Q188 86 176 76 L160 84 L146 66 L122 82 L100 66 L82 84 L66 76 Q52 88 48 106Z" fill={c.hair} strokeLinejoin="round" stroke={c.hair} strokeWidth="4" />{shine}</g>;
    case 'side': return <g><path d="M48 108 Q34 26 122 22 Q208 26 192 106 Q188 84 176 72 Q120 92 72 64 Q56 84 48 108Z" fill={c.hair} /><path d="M72 64 Q60 40 96 30 Q80 48 92 60 Q120 84 176 72" fill={c.hairD} opacity=".35" />{shine}</g>;
    case 'curly': return <g fill={c.hair}>{[[52, 88, 17], [58, 62, 21], [80, 42, 23], [108, 30, 23], [138, 31, 23], [164, 44, 23], [182, 64, 20], [189, 89, 16], [84, 64, 17], [110, 58, 18], [136, 60, 17], [160, 68, 16]].map(([x, y, r], i) => <circle key={i} cx={x} cy={y} r={r} />)}<g fill="none" stroke={c.hairL} strokeWidth="3.500" strokeLinecap="round" opacity=".7"><path d="M72 40 q8 -9 17 -4 M102 27 q9 -8 17 -2 M134 28 q9 -6 16 1 M60 62 q4 -9 12 -8 M158 46 q9 -4 14 4" /></g></g>;
    case 'afro': return <g fill={c.hair}><path d="M42 98 Q30 8 120 2 Q210 8 198 98 Q186 74 168 70 Q120 60 72 70 Q54 74 42 98Z" /><path d="M76 26 Q100 10 130 14" stroke={c.hairL} strokeWidth="7" strokeLinecap="round" fill="none" opacity=".5" /></g>;
    case 'bob': case 'wavy': return <g><path d="M46 112 Q34 28 120 24 Q206 28 194 112 Q188 92 182 80 Q150 90 120 62 Q90 90 58 80 Q52 92 46 112Z" fill={c.hair} />{shine}</g>;
    case 'long': return <g><path d="M46 124 Q32 28 120 24 Q208 28 194 124 Q186 90 176 72 Q148 72 122 52 Q104 76 64 76 Q54 92 46 124Z" fill={c.hair} />{shine}</g>;
    case 'hijab': return <g><path fillRule="evenodd" d="M42 108 Q38 20 120 18 Q202 20 198 108 Q196 172 152 194 Q120 206 88 194 Q44 172 42 108Z M120 56 Q66 58 62 108 Q64 160 120 169 Q176 160 178 108 Q174 58 120 56Z" fill={c.hair} /><path d="M84 184 Q120 200 158 176" stroke={c.hairD} strokeWidth="4" fill="none" strokeLinecap="round" /><path d="M70 50 Q92 32 124 32" stroke={c.hairL} strokeWidth="6" strokeLinecap="round" fill="none" opacity=".7" /></g>;
    default: return <g><path d="M48 106 Q38 28 120 24 Q202 28 192 106 Q186 84 172 70 Q146 74 120 54 Q94 74 68 70 Q54 84 48 106Z" fill={c.hair} />{shine}</g>;
  }
}

/* ---------- accessories ---------- */
function Eyewear({ id }: { id: string }) {
  const ink = '#1D2B53';
  switch (id) {
    case 'glasses': return <g fill="#BFE9FF" fillOpacity=".25" stroke={ink} strokeWidth="4.500"><circle cx="92" cy="109" r="21" /><circle cx="148" cy="109" r="21" /><path d="M113 107 Q120 102 127 107 M71 105 L56 101 M169 105 L184 101" fill="none" /></g>;
    case 'square': return <g fill="#BFE9FF" fillOpacity=".25" stroke="#D93A3A" strokeWidth="5"><rect x="70" y="91" width="43" height="34" rx="8" /><rect x="127" y="91" width="43" height="34" rx="8" /><path d="M113 104 h14 M70 102 L56 100 M170 102 L184 100" fill="none" /></g>;
    case 'sunglasses': return <g><path d="M68 94 h46 q2 32 -22 32 q-24 0 -24 -32Z M126 94 h46 q0 32 -24 32 q-24 0 -22 -32Z" fill={ink} /><path d="M54 98 L68 97 M172 97 L186 98 M112 98 h16" stroke={ink} strokeWidth="5" /><path d="M78 101 l12 14 M136 101 l12 14" stroke="#fff" strokeWidth="4" opacity=".35" strokeLinecap="round" /></g>;
    case 'goggles': return <g transform="translate(0 -44)"><path d="M50 108 Q120 90 190 108" stroke="#6B4226" strokeWidth="11" fill="none" /><g fill="#8FE3FF" stroke="#C98A2B" strokeWidth="7"><circle cx="94" cy="105" r="19" /><circle cx="146" cy="105" r="19" /></g><path d="M86 98 q5 -6 11 -5 M138 98 q5 -6 11 -5" stroke="#fff" strokeWidth="4" fill="none" strokeLinecap="round" /></g>;
    default: return null;
  }
}
function Headwear({ id, c }: { id: string; c: C }) {
  switch (id) {
    case 'cap': return <g><path d="M52 72 Q56 12 120 12 Q184 12 188 72 Q120 52 52 72Z" fill={c.cloth} /><path d="M52 72 Q120 48 188 72 Q214 74 218 84 Q170 72 120 72 Q80 72 52 80Z" fill={c.clothD} /><circle cx="120" cy="13" r="6" fill={c.clothD} /></g>;
    case 'chechia': return <g><path d="M70 60 L76 14 Q120 2 164 14 L170 60 Q120 44 70 60Z" fill="#C8202F" /><path d="M70 60 Q120 44 170 60 l-1 -8 Q120 36 71 52Z" fill="#96121F" /><path d="M120 9 Q160 12 172 34" stroke="#1D2B53" strokeWidth="4" fill="none" /><path d="M166 32 h12 l3 22 h-16z" fill="#1D2B53" /></g>;
    case 'headphones': return <g><path d="M46 106 Q38 10 120 10 Q202 10 194 106" fill="none" stroke="#28335A" strokeWidth="11" /><rect x="34" y="88" width="24" height="44" rx="12" fill="#E8378C" /><rect x="182" y="88" width="24" height="44" rx="12" fill="#E8378C" /></g>;
    case 'bow': return <g transform="translate(166 40) rotate(18)"><path d="M0 0 L-28 -17 Q-34 0 -28 17Z M0 0 L28 -17 Q34 0 28 17Z" fill="#E8378C" stroke="#B01E66" strokeWidth="3" strokeLinejoin="round" /><circle r="8" fill="#B01E66" /></g>;
    case 'flower': return <g transform="translate(172 56)">{[0, 72, 144, 216, 288].map((a) => <ellipse key={a} cx="0" cy="-12" rx="8.500" ry="11" fill="#fff" stroke="#F3C6DB" strokeWidth="1.500" transform={`rotate(${a})`} />)}<circle r="7" fill="#FFC530" /></g>;
    case 'sunhat': return <g><path d="M70 58 Q74 6 120 6 Q166 6 170 58Z" fill="#F1D08A" /><path d="M20 70 Q120 28 220 70 Q120 58 20 70Z" fill="#E3BA66" stroke="#E3BA66" strokeWidth="6" strokeLinejoin="round" /><path d="M71 50 Q120 32 169 50 l1 9 Q120 42 70 59Z" fill="#E8378C" /></g>;
    case 'wizardhat': return <g><path d="M62 60 Q96 20 112 -26 Q150 10 178 60Z" fill="#4B3BA8" /><path d="M36 68 Q120 30 204 68 Q120 58 36 68Z" fill="#37298A" stroke="#37298A" strokeWidth="8" strokeLinejoin="round" /><path d="M124 14l3.500 7.500 8 1-6 5.500 1.500 8-7-4-7 4 1.500-8-6-5.500 8-1z" fill="#FFC530" /><circle cx="98" cy="38" r="4" fill="#FFE9A8" /><circle cx="150" cy="42" r="3.500" fill="#FFE9A8" /></g>;
    case 'crown': return <g><path d="M70 50 L62 4 L92 26 L120 -8 L148 26 L178 4 L170 50 Q120 36 70 50Z" fill="#FFC530" stroke="#D99A00" strokeWidth="4" strokeLinejoin="round" /><circle cx="120" cy="24" r="7" fill="#E8378C" /><circle cx="90" cy="34" r="5" fill="#1FA3B8" /><circle cx="150" cy="34" r="5" fill="#1FA3B8" /></g>;
    default: return null;
  }
}
function Wings() {
  return <g className="c-wings" fill="#E9F7FF" stroke="#A9D9EF" strokeWidth="4" strokeLinejoin="round"><path d="M96 200 Q40 130 8 166 Q14 186 30 192 Q14 204 34 216 Q26 232 52 232 Q76 240 96 224Z" /><path d="M144 200 Q200 130 232 166 Q226 186 210 192 Q226 204 206 216 Q214 232 188 232 Q164 240 144 224Z" /></g>;
}
