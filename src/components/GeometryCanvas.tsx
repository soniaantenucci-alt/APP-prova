import React, { useRef, useState, useCallback, useEffect } from 'react';
import { Move, RotateCw } from 'lucide-react';
import { classifyAngle, degToRad, normalizeAngle360 } from '../data/angles';

export interface ProtractorState {
  visible: boolean;
  x: number;
  y: number;
  rotation: number; // math degrees (0 = baseline pointing right, counterclockwise)
  fullCircle: boolean;
}

interface GeometryCanvasProps {
  baseAngle: number;
  amplitude: number;
  snapStep: number;
  showGrid: boolean;
  hideMeasurement?: boolean;
  lockRays?: boolean;
  protractor: ProtractorState;
  onChangeAngles: (nextBaseAngle: number, nextAmplitude: number) => void;
  onChangeProtractor: (next: ProtractorState) => void;
}

const VIEWBOX_W = 760;
const VIEWBOX_H = 520;
const VERTEX_X = 380;
const VERTEX_Y = 290;
const RAY_LENGTH = 205;
const PROTRACTOR_R = 165;

type DragTarget = 'rayA' | 'rayB' | 'protractorMove' | 'protractorRotate' | null;

export const GeometryCanvas: React.FC<GeometryCanvasProps> = ({
  baseAngle,
  amplitude,
  snapStep,
  showGrid,
  hideMeasurement = false,
  lockRays = false,
  protractor,
  onChangeAngles,
  onChangeProtractor,
}) => {
  const svgRef = useRef<SVGSVGElement | null>(null);
  const [dragTarget, setDragTarget] = useState<DragTarget>(null);
  const dragOffsetRef = useRef<{ dx: number; dy: number }>({ dx: 0, dy: 0 });
  const prevRawRayRef = useRef<number>(0);

  const classification = classifyAngle(amplitude);
  const rayBAngle = baseAngle + amplitude;

  const clientToSvg = useCallback((clientX: number, clientY: number) => {
    const svg = svgRef.current;
    if (!svg) return { x: VERTEX_X, y: VERTEX_Y };
    const rect = svg.getBoundingClientRect();
    const x = ((clientX - rect.left) / rect.width) * VIEWBOX_W;
    const y = ((clientY - rect.top) / rect.height) * VIEWBOX_H;
    return { x, y };
  }, []);

  const pointToMathDeg = (x: number, y: number, originX: number, originY: number) => {
    const dx = x - originX;
    const dy = originY - y; // invert SVG Y so counterclockwise is positive
    return normalizeAngle360((Math.atan2(dy, dx) * 180) / Math.PI);
  };

  const applySnap = useCallback(
    (deg: number) => {
      if (snapStep <= 1) return Math.round(deg);
      return Math.round(deg / snapStep) * snapStep;
    },
    [snapStep]
  );

  const handlePointerDown = (
    e: React.PointerEvent<Element>,
    target: Exclude<DragTarget, null>
  ) => {
    e.stopPropagation();
    (e.currentTarget as Element).setPointerCapture(e.pointerId);
    const pt = clientToSvg(e.clientX, e.clientY);

    if (target === 'protractorMove') {
      dragOffsetRef.current = {
        dx: pt.x - protractor.x,
        dy: pt.y - protractor.y,
      };
    } else if (target === 'rayB') {
      prevRawRayRef.current = normalizeAngle360(rayBAngle);
    } else if (target === 'rayA') {
      prevRawRayRef.current = normalizeAngle360(baseAngle);
    }

    setDragTarget(target);
  };

  const handlePointerMove = (e: React.PointerEvent<SVGSVGElement>) => {
    if (!dragTarget) return;
    const pt = clientToSvg(e.clientX, e.clientY);

    if (dragTarget === 'rayB' && !lockRays) {
      const rawDeg = pointToMathDeg(pt.x, pt.y, VERTEX_X, VERTEX_Y);
      const snappedDeg = applySnap(rawDeg);
      const diffFromBase = normalizeAngle360(snappedDeg - normalizeAngle360(baseAngle));

      // Smooth clamp at 0° / 360° so dragging across the baseline doesn't wrap abruptly
      let nextAmp = diffFromBase;
      if (amplitude >= 270 && diffFromBase < 90) {
        nextAmp = 360;
      } else if (amplitude <= 90 && diffFromBase > 270) {
        nextAmp = 0;
      }
      prevRawRayRef.current = snappedDeg;
      onChangeAngles(baseAngle, Math.max(0, Math.min(360, nextAmp)));
    } else if (dragTarget === 'rayA' && !lockRays) {
      const rawDeg = pointToMathDeg(pt.x, pt.y, VERTEX_X, VERTEX_Y);
      const snappedBase = applySnap(rawDeg);
      const currentRayB = normalizeAngle360(baseAngle + amplitude);
      const rawAmp = normalizeAngle360(currentRayB - snappedBase);

      prevRawRayRef.current = snappedBase;
      if (amplitude >= 270 && rawAmp < 90) {
        onChangeAngles(currentRayB, 360);
      } else if (amplitude <= 90 && rawAmp > 270) {
        onChangeAngles(currentRayB, 0);
      } else {
        onChangeAngles(snappedBase, Math.max(0, Math.min(360, rawAmp)));
      }
    } else if (dragTarget === 'protractorMove') {
      let nx = pt.x - dragOffsetRef.current.dx;
      let ny = pt.y - dragOffsetRef.current.dy;
      // Magnetic snap to vertex O when close
      const distToVertex = Math.hypot(nx - VERTEX_X, ny - VERTEX_Y);
      if (distToVertex < 14) {
        nx = VERTEX_X;
        ny = VERTEX_Y;
      }
      nx = Math.max(70, Math.min(VIEWBOX_W - 70, nx));
      ny = Math.max(70, Math.min(VIEWBOX_H - 70, ny));
      onChangeProtractor({ ...protractor, x: nx, y: ny });
    } else if (dragTarget === 'protractorRotate') {
      const rawDeg = pointToMathDeg(pt.x, pt.y, protractor.x, protractor.y);
      let nextRot = Math.round(rawDeg);
      // Gentle magnetic snap to 0° or to semiretta a
      const normBase = normalizeAngle360(baseAngle);
      if (Math.abs(normalizeAngle360(nextRot - normBase)) < 3 || Math.abs(normalizeAngle360(nextRot - normBase) - 360) < 3) {
        nextRot = normBase;
      } else if (nextRot < 3 || nextRot > 357) {
        nextRot = 0;
      }
      onChangeProtractor({ ...protractor, rotation: nextRot });
    }
  };

  const handlePointerUp = () => {
    setDragTarget(null);
  };

  useEffect(() => {
    const onWindowUp = () => setDragTarget(null);
    window.addEventListener('pointerup', onWindowUp);
    return () => window.removeEventListener('pointerup', onWindowUp);
  }, []);

  // Compute ray endpoints in SVG space (remember SVG Y is inverted relative to math Y)
  const mathToSvgPoint = (mathDeg: number, radius: number, cx = VERTEX_X, cy = VERTEX_Y) => {
    const r = degToRad(mathDeg);
    return {
      x: cx + radius * Math.cos(r),
      y: cy - radius * Math.sin(r),
    };
  };

  const endA = mathToSvgPoint(baseAngle, RAY_LENGTH);
  const endB = mathToSvgPoint(rayBAngle, RAY_LENGTH);
  const handleA = mathToSvgPoint(baseAngle, RAY_LENGTH - 32);
  const handleB = mathToSvgPoint(rayBAngle, RAY_LENGTH - 32);

  // Label positions for 'a' and 'b'
  const labelA = mathToSvgPoint(baseAngle - 7, RAY_LENGTH + 18);
  const labelB = mathToSvgPoint(rayBAngle + 7, RAY_LENGTH + 18);

  // Vertex O label opposite bisector so it never collides
  const bisectorDeg = baseAngle + amplitude / 2;
  const vertexLabelPt = mathToSvgPoint(bisectorDeg + 180, 24);

  // Sector & arc paths
  const sectorRadius = 72;
  const arcStart = mathToSvgPoint(baseAngle, sectorRadius);
  const arcEnd = mathToSvgPoint(rayBAngle, sectorRadius);
  const largeArcFlag = amplitude > 180 ? 1 : 0;

  const buildSectorPath = () => {
    if (amplitude <= 0) return '';
    if (amplitude >= 360) {
      return `M ${VERTEX_X} ${VERTEX_Y} m -${sectorRadius}, 0 a ${sectorRadius},${sectorRadius} 0 1,0 ${sectorRadius * 2},0 a ${sectorRadius},${sectorRadius} 0 1,0 -${sectorRadius * 2},0`;
    }
    return `M ${VERTEX_X} ${VERTEX_Y} L ${arcStart.x} ${arcStart.y} A ${sectorRadius} ${sectorRadius} 0 ${largeArcFlag} 0 ${arcEnd.x} ${arcEnd.y} Z`;
  };

  const buildArcPath = () => {
    if (amplitude <= 0) return '';
    if (amplitude >= 360) {
      return `M ${arcStart.x} ${arcStart.y} A ${sectorRadius} ${sectorRadius} 0 1 0 ${arcStart.x - 0.01} ${arcStart.y}`;
    }
    return `M ${arcStart.x} ${arcStart.y} A ${sectorRadius} ${sectorRadius} 0 ${largeArcFlag} 0 ${arcEnd.x} ${arcEnd.y}`;
  };

  // Right angle square marker path at 90°
  const buildRightAngleSquare = () => {
    const size = 26;
    const p1 = mathToSvgPoint(baseAngle, size);
    const p2 = mathToSvgPoint(baseAngle + 45, size * Math.SQRT2);
    const p3 = mathToSvgPoint(baseAngle + 90, size);
    return `M ${p1.x} ${p1.y} L ${p2.x} ${p2.y} L ${p3.x} ${p3.y}`;
  };

  const badgeRadius = amplitude < 35 ? 115 : 102;
  const badgePt = mathToSvgPoint(bisectorDeg, badgeRadius);

  // Build protractor ticks
  const protractorMaxDeg = protractor.fullCircle ? 360 : 180;
  const protractorTicks: React.ReactNode[] = [];
  for (let d = 0; d <= protractorMaxDeg; d++) {
    if (protractor.fullCircle && d === 360) continue;
    const isMajor = d % 10 === 0;
    const isMed = d % 5 === 0 && !isMajor;
    const innerR = isMajor ? PROTRACTOR_R - 18 : isMed ? PROTRACTOR_R - 12 : PROTRACTOR_R - 7;
    const rad = degToRad(d);
    const x1 = PROTRACTOR_R * Math.cos(rad);
    const y1 = -PROTRACTOR_R * Math.sin(rad);
    const x2 = innerR * Math.cos(rad);
    const y2 = -innerR * Math.sin(rad);

    protractorTicks.push(
      <line
        key={`tick-${d}`}
        x1={x1}
        y1={y1}
        x2={x2}
        y2={y2}
        stroke={isMajor ? '#0F172A' : '#475569'}
        strokeWidth={isMajor ? 1.5 : isMed ? 1 : 0.6}
        opacity={isMajor ? 0.9 : 0.65}
      />
    );

    if (isMajor) {
      const labelR = PROTRACTOR_R - 30;
      const lx = labelR * Math.cos(rad);
      const ly = -labelR * Math.sin(rad);
      // Keep text readable upright relative to tick
      const textRotate = 90 - d;
      protractorTicks.push(
        <text
          key={`lbl-${d}`}
          x={lx}
          y={ly}
          textAnchor="middle"
          dominantBaseline="central"
          transform={`rotate(${textRotate}, ${lx}, ${ly})`}
          className="font-mono text-[9.5px] font-semibold fill-slate-800 select-none pointer-events-none"
        >
          {d}
        </text>
      );
    }
  }

  return (
    <div className="relative w-full bg-white border border-slate-200 rounded-2xl overflow-hidden shadow-xs select-none">
      {/* Subtle top instruction bar inside stage */}
      <div className="flex flex-wrap items-center justify-between gap-3 px-4 py-3 border-b border-slate-100 bg-slate-50/70">
        <div className="flex items-center gap-2 text-xs text-slate-600">
          <span className="font-semibold text-slate-800">Lavagna interattiva</span>
          <span aria-hidden="true">·</span>
          <span>
            {lockRays
              ? 'Trascina e ruota il goniometro per misurare'
              : 'Trascina i cerchi colorati sulle semirette a e b'}
          </span>
        </div>
        {protractor.visible && (
          <div className="flex items-center gap-3 text-xs text-slate-600">
            <span className="inline-flex items-center gap-1">
              <Move className="w-3.5 h-3.5 text-sky-600" aria-hidden="true" />
              Sposta centro
            </span>
            <span aria-hidden="true">·</span>
            <span className="inline-flex items-center gap-1">
              <RotateCw className="w-3.5 h-3.5 text-sky-600" aria-hidden="true" />
              Ruota da 0°
            </span>
          </div>
        )}
      </div>

      <svg
        ref={svgRef}
        viewBox={`0 0 ${VIEWBOX_W} ${VIEWBOX_H}`}
        className="w-full h-auto block touch-none bg-[#F8FAFC]"
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        role="img"
        aria-label={
          hideMeasurement
            ? 'Lavagna interattiva con angolo da misurare'
            : `Angolo di ${Math.round(amplitude)} gradi, ${classification.title}`
        }
      >
        <defs>
          {/* Graph paper grid */}
          <pattern id="minorGrid" width="20" height="20" patternUnits="userSpaceOnUse">
            <path d="M 20 0 L 0 0 0 20" fill="none" stroke="#E2E8F0" strokeWidth="0.6" />
          </pattern>
          <pattern id="majorGrid" width="100" height="100" patternUnits="userSpaceOnUse">
            <rect width="100" height="100" fill="url(#minorGrid)" />
            <path d="M 100 0 L 0 0 0 100" fill="none" stroke="#CBD5E1" strokeWidth="1" />
          </pattern>

          <marker
            id="arrowA"
            viewBox="0 0 10 10"
            refX="7"
            refY="5"
            markerWidth="6"
            markerHeight="6"
            orient="auto-start-reverse"
          >
            <path d="M 0 1.5 L 9 5 L 0 8.5 z" fill="#0F172A" />
          </marker>
          <marker
            id="arrowB"
            viewBox="0 0 10 10"
            refX="7"
            refY="5"
            markerWidth="6"
            markerHeight="6"
            orient="auto-start-reverse"
          >
            <path d="M 0 1.5 L 9 5 L 0 8.5 z" fill="#EA580C" />
          </marker>
        </defs>

        {/* Background grid */}
        {showGrid && <rect width={VIEWBOX_W} height={VIEWBOX_H} fill="url(#majorGrid)" />}

        {/* Faint reference axes through vertex */}
        {showGrid && (
          <g opacity="0.45" className="pointer-events-none">
            <line
              x1={VERTEX_X - 240}
              y1={VERTEX_Y}
              x2={VERTEX_X + 240}
              y2={VERTEX_Y}
              stroke="#94A3B8"
              strokeWidth="1"
              strokeDasharray="4 4"
            />
            <line
              x1={VERTEX_X}
              y1={VERTEX_Y - 220}
              x2={VERTEX_X}
              y2={VERTEX_Y + 200}
              stroke="#94A3B8"
              strokeWidth="1"
              strokeDasharray="4 4"
            />
          </g>
        )}

        {/* Angle sector shading */}
        {amplitude > 0 && (
          <path
            d={buildSectorPath()}
            fill={classification.softFill}
            className="pointer-events-none transition-colors duration-150"
          />
        )}

        {/* Right angle square symbol when 90° */}
        {Math.round(amplitude) === 90 && (
          <path
            d={buildRightAngleSquare()}
            fill="rgba(5, 150, 105, 0.22)"
            stroke="#059669"
            strokeWidth="2.5"
            className="pointer-events-none"
          />
        )}

        {/* Angle arc stroke */}
        {Math.round(amplitude) >= 360 ? (
          <circle
            cx={VERTEX_X}
            cy={VERTEX_Y}
            r={sectorRadius}
            fill="none"
            stroke={classification.color}
            strokeWidth="3"
            className="pointer-events-none"
          />
        ) : amplitude > 0 && Math.round(amplitude) !== 90 ? (
          <path
            d={buildArcPath()}
            fill="none"
            stroke={classification.color}
            strokeWidth="3"
            strokeLinecap="round"
            className="pointer-events-none"
          />
        ) : null}

        {/* Ray a (base ray) */}
        <line
          x1={VERTEX_X}
          y1={VERTEX_Y}
          x2={endA.x}
          y2={endA.y}
          stroke="#0F172A"
          strokeWidth="3.5"
          strokeLinecap="round"
          markerEnd="url(#arrowA)"
        />

        {/* Ray b (movable ray) */}
        <line
          x1={VERTEX_X}
          y1={VERTEX_Y}
          x2={endB.x}
          y2={endB.y}
          stroke="#EA580C"
          strokeWidth="3.5"
          strokeLinecap="round"
          markerEnd="url(#arrowB)"
        />

        {/* Labels a, b, O */}
        <text
          x={labelA.x}
          y={labelA.y}
          textAnchor="middle"
          dominantBaseline="central"
          className="font-display text-sm font-bold fill-slate-900 select-none pointer-events-none"
        >
          a
        </text>
        <text
          x={labelB.x}
          y={labelB.y}
          textAnchor="middle"
          dominantBaseline="central"
          className="font-display text-sm font-bold fill-orange-600 select-none pointer-events-none"
        >
          b
        </text>
        <text
          x={vertexLabelPt.x}
          y={vertexLabelPt.y}
          textAnchor="middle"
          dominantBaseline="central"
          className="font-display text-sm font-bold fill-slate-800 select-none pointer-events-none"
        >
          O
        </text>

        {/* Live degree badge along bisector */}
        <g
          transform={`translate(${badgePt.x}, ${badgePt.y})`}
          className="pointer-events-none"
        >
          <rect
            x="-32"
            y="-15"
            width="64"
            height="30"
            rx="8"
            fill="#FFFFFF"
            stroke={hideMeasurement ? '#94A3B8' : classification.color}
            strokeWidth="1.75"
          />
          <text
            x="0"
            y="1"
            textAnchor="middle"
            dominantBaseline="central"
            className="font-mono text-sm font-semibold tabular-nums"
            fill={hideMeasurement ? '#475569' : '#0F172A'}
          >
            {hideMeasurement ? '?°' : `${Math.round(amplitude)}°`}
          </text>
        </g>

        {/* Vertex O dot */}
        <circle
          cx={VERTEX_X}
          cy={VERTEX_Y}
          r="6"
          fill="#FFFFFF"
          stroke="#0F172A"
          strokeWidth="3"
          className="pointer-events-none"
        />

        {/* Draggable Handle for Ray A */}
        {!lockRays && (
          <g
            onPointerDown={(e) => handlePointerDown(e, 'rayA')}
            className="cursor-grab active:cursor-grabbing"
          >
            {/* Invisible large >=44px touch target */}
            <circle cx={handleA.x} cy={handleA.y} r="24" fill="transparent" />
            <circle
              cx={handleA.x}
              cy={handleA.y}
              r={dragTarget === 'rayA' ? 12 : 10}
              fill="#FFFFFF"
              stroke="#0F172A"
              strokeWidth="3"
            />
            <circle cx={handleA.x} cy={handleA.y} r="3.5" fill="#0F172A" />
          </g>
        )}

        {/* Draggable Handle for Ray B */}
        {!lockRays && (
          <g
            onPointerDown={(e) => handlePointerDown(e, 'rayB')}
            className="cursor-grab active:cursor-grabbing"
          >
            {/* Invisible large >=44px touch target */}
            <circle cx={handleB.x} cy={handleB.y} r="24" fill="transparent" />
            <circle
              cx={handleB.x}
              cy={handleB.y}
              r={dragTarget === 'rayB' ? 13 : 11}
              fill="#FFFFFF"
              stroke="#EA580C"
              strokeWidth="3.5"
            />
            <circle cx={handleB.x} cy={handleB.y} r="4" fill="#EA580C" />
          </g>
        )}

        {/* Virtual Transparent Protractor (Goniometro) */}
        {protractor.visible && (
          <g
            transform={`translate(${protractor.x}, ${protractor.y}) rotate(${-protractor.rotation})`}
          >
            {/* Acrylic body */}
            {protractor.fullCircle ? (
              <circle
                cx="0"
                cy="0"
                r={PROTRACTOR_R}
                fill="rgba(224, 242, 254, 0.45)"
                stroke="#0284C7"
                strokeWidth="1.75"
                className="cursor-move"
                onPointerDown={(e) => handlePointerDown(e, 'protractorMove')}
              />
            ) : (
              <path
                d={`M ${-PROTRACTOR_R} 0 A ${PROTRACTOR_R} ${PROTRACTOR_R} 0 0 1 ${PROTRACTOR_R} 0 L ${PROTRACTOR_R} 18 L ${-PROTRACTOR_R} 18 Z`}
                fill="rgba(224, 242, 254, 0.48)"
                stroke="#0284C7"
                strokeWidth="1.75"
                className="cursor-move"
                onPointerDown={(e) => handlePointerDown(e, 'protractorMove')}
              />
            )}

            {/* Inner cutout ring */}
            {protractor.fullCircle ? (
              <circle
                cx="0"
                cy="0"
                r={PROTRACTOR_R - 46}
                fill="rgba(255, 255, 255, 0.18)"
                stroke="#7DD3FC"
                strokeWidth="1"
                className="pointer-events-none"
              />
            ) : (
              <path
                d={`M ${-(PROTRACTOR_R - 48)} 0 A ${PROTRACTOR_R - 48} ${PROTRACTOR_R - 48} 0 0 1 ${PROTRACTOR_R - 48} 0 Z`}
                fill="rgba(255, 255, 255, 0.2)"
                stroke="#7DD3FC"
                strokeWidth="1"
                className="pointer-events-none"
              />
            )}

            {/* Baseline (0° - 180°) */}
            <line
              x1={-PROTRACTOR_R}
              y1="0"
              x2={PROTRACTOR_R}
              y2="0"
              stroke="#0284C7"
              strokeWidth="1.25"
              strokeDasharray="3 3"
              className="pointer-events-none"
            />
            <line
              x1="0"
              y1={-PROTRACTOR_R}
              x2="0"
              y2={protractor.fullCircle ? PROTRACTOR_R : 18}
              stroke="#0284C7"
              strokeWidth="1"
              strokeDasharray="3 3"
              opacity="0.6"
              className="pointer-events-none"
            />

            {/* Ticks & numbers */}
            <g className="pointer-events-none">{protractorTicks}</g>

            {/* Center drag crosshair */}
            <g
              onPointerDown={(e) => handlePointerDown(e, 'protractorMove')}
              className="cursor-move"
            >
              <circle cx="0" cy="0" r="22" fill="transparent" />
              <circle
                cx="0"
                cy="0"
                r="8"
                fill="rgba(255,255,255,0.9)"
                stroke="#0284C7"
                strokeWidth="2"
              />
              <line x1="-5" y1="0" x2="5" y2="0" stroke="#0284C7" strokeWidth="1.5" />
              <line x1="0" y1="-5" x2="0" y2="5" stroke="#0284C7" strokeWidth="1.5" />
            </g>

            {/* Protractor rotation handle at 0° edge */}
            <g
              transform={`translate(${PROTRACTOR_R + 20}, 0)`}
              onPointerDown={(e) => handlePointerDown(e, 'protractorRotate')}
              className="cursor-grab active:cursor-grabbing"
            >
              <line
                x1="-20"
                y1="0"
                x2="-8"
                y2="0"
                stroke="#0284C7"
                strokeWidth="2"
              />
              <circle cx="0" cy="0" r="22" fill="transparent" />
              <circle
                cx="0"
                cy="0"
                r="11"
                fill="#0284C7"
                stroke="#FFFFFF"
                strokeWidth="2.5"
              />
              <path
                d="M -3.5 -2 A 4 4 0 1 1 2 3.5"
                fill="none"
                stroke="#FFFFFF"
                strokeWidth="1.6"
                strokeLinecap="round"
              />
            </g>
          </g>
        )}
      </svg>
    </div>
  );
};
