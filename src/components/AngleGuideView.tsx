import React from 'react';
import { ArrowRight } from 'lucide-react';
import { ANGLE_CLASSIFICATIONS, GUIDE_ITEMS, degToRad } from '../data/angles';

interface AngleGuideViewProps {
  onTryAngle: (degrees: number) => void;
}

const AngleDiagramThumb: React.FC<{ degrees: number; color: string; softFill: string }> = ({
  degrees,
  color,
  softFill,
}) => {
  const cx = 54;
  const cy = 56;
  const r = 36;
  const rad = degToRad(degrees);
  const ex = cx + r * Math.cos(rad);
  const ey = cy - r * Math.sin(rad);
  const arcR = 16;
  const ax = cx + arcR * Math.cos(rad);
  const ay = cy - arcR * Math.sin(rad);

  return (
    <svg width="108" height="92" viewBox="0 0 108 92" aria-hidden="true" className="shrink-0">
      {degrees > 0 && degrees < 360 && (
        <path
          d={`M ${cx} ${cy} L ${cx + arcR} ${cy} A ${arcR} ${arcR} 0 ${degrees > 180 ? 1 : 0} 0 ${ax} ${ay} Z`}
          fill={softFill}
        />
      )}
      {degrees === 360 && <circle cx={cx} cy={cy} r={arcR} fill={softFill} />}

      {degrees === 90 ? (
        <path
          d={`M ${cx + 10} ${cy} L ${cx + 10} ${cy - 10} L ${cx} ${cy - 10}`}
          fill="none"
          stroke={color}
          strokeWidth="2"
        />
      ) : degrees > 0 && degrees < 360 ? (
        <path
          d={`M ${cx + arcR} ${cy} A ${arcR} ${arcR} 0 ${degrees > 180 ? 1 : 0} 0 ${ax} ${ay}`}
          fill="none"
          stroke={color}
          strokeWidth="2.2"
        />
      ) : degrees === 360 ? (
        <circle cx={cx} cy={cy} r={arcR} fill="none" stroke={color} strokeWidth="2.2" />
      ) : null}

      <line x1={cx} y1={cy} x2={cx + r} y2={cy} stroke="#0F172A" strokeWidth="2.4" strokeLinecap="round" />
      <line x1={cx} y1={cy} x2={ex} y2={ey} stroke={color} strokeWidth="2.4" strokeLinecap="round" />
      <circle cx={cx} cy={cy} r="3" fill="#0F172A" />
    </svg>
  );
};

export const AngleGuideView: React.FC<AngleGuideViewProps> = ({ onTryAngle }) => {
  return (
    <div className="space-y-8">
      <div className="max-w-2xl">
        <h2 className="font-display text-2xl sm:text-3xl font-bold text-slate-900 text-balance">
          Tutti i tipi di angoli della prima media
        </h2>
        <p className="mt-2 text-sm sm:text-base text-slate-600 leading-relaxed">
          Fai clic su qualsiasi scheda per caricare l’angolo sulla lavagna interattiva e provarlo subito con il goniometro.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
        {GUIDE_ITEMS.map(({ kind, sampleDegrees }) => {
          const item = ANGLE_CLASSIFICATIONS[kind];
          return (
            <button
              key={kind}
              type="button"
              onClick={() => onTryAngle(sampleDegrees)}
              className="group text-left bg-white border border-slate-200 hover:border-sky-300 rounded-2xl p-5 shadow-xs transition-all flex flex-col justify-between gap-4 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-500"
            >
              <div className="flex items-start justify-between gap-3">
                <div className="space-y-1">
                  <div className="text-xs text-slate-500 font-mono tabular-nums">
                    {item.rangeLabel} · {item.convexity}
                  </div>
                  <h3 className={`font-display text-xl font-bold ${item.textClass}`}>
                    {item.title}
                  </h3>
                </div>
                <AngleDiagramThumb
                  degrees={sampleDegrees}
                  color={item.color}
                  softFill={item.softFill}
                />
              </div>

              <div className="space-y-2 text-sm text-slate-700 leading-relaxed">
                <p>{item.description}</p>
                <p className="text-xs text-slate-500">{item.realLifeExample}</p>
              </div>

              <div className="pt-3 border-t border-slate-100 flex items-center justify-between text-xs font-semibold text-sky-700">
                <span>Prova con {sampleDegrees}° sulla lavagna</span>
                <ArrowRight
                  className="w-4 h-4 transition-transform group-hover:translate-x-1"
                  aria-hidden="true"
                />
              </div>
            </button>
          );
        })}
      </div>

      {/* Special Angle Pairs Section */}
      <section className="bg-white border border-slate-200 rounded-2xl p-6 shadow-xs">
        <h3 className="font-display text-lg font-bold text-slate-900">
          Coppie speciali di angoli
        </h3>
        <div className="mt-4 grid grid-cols-1 md:grid-cols-3 gap-6 text-sm">
          <div className="space-y-1.5">
            <p className="font-semibold text-slate-900">Angoli Complementari</p>
            <p className="text-slate-600 leading-relaxed">
              Due angoli la cui somma è esattamente <span className="font-mono font-semibold text-slate-900">90°</span> (un angolo retto). Esempio: 30° + 60°.
            </p>
          </div>
          <div className="space-y-1.5">
            <p className="font-semibold text-slate-900">Angoli Supplementari</p>
            <p className="text-slate-600 leading-relaxed">
              Due angoli la cui somma è esattamente <span className="font-mono font-semibold text-slate-900">180°</span> (un angolo piatto). Esempio: 110° + 70°.
            </p>
          </div>
          <div className="space-y-1.5">
            <p className="font-semibold text-slate-900">Angoli Esplementari</p>
            <p className="text-slate-600 leading-relaxed">
              Due angoli la cui somma è esattamente <span className="font-mono font-semibold text-slate-900">360°</span> (un angolo giro). Esempio: 240° + 120°.
            </p>
          </div>
        </div>
      </section>
    </div>
  );
};
