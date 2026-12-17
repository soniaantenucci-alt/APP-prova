import React, { useCallback, useRef, useState } from 'react';
import { Eye, EyeOff, Grid3X3, Ruler, Trash2, Undo2, Check } from 'lucide-react';
import {
  GridPoint,
  SHAPE_DEFINITIONS,
  ShapeKind,
  classifyPolygonName,
  formatNum,
  polygonAreaCm2,
  polygonPerimeterCm,
} from '../data/shapes';
import { ShapeFormulaCards } from './ShapeFormulaCards';

const GRID_COLS = 22; // 0..22 cm
const GRID_ROWS = 14; // 0..14 cm
const CELL_PX = 32;
const PAD_PX = 24;
const VIEWBOX_W = GRID_COLS * CELL_PX + PAD_PX * 2; // 752
const VIEWBOX_H = GRID_ROWS * CELL_PX + PAD_PX * 2; // 496

type ActiveHandle =
  | 'squareSize'
  | 'rectCorner'
  | 'triBase'
  | 'triApex'
  | 'paraBase'
  | 'paraTop'
  | 'rhombusV'
  | 'rhombusH'
  | 'trapBaseB'
  | 'trapTop'
  | { freeIndex: number }
  | null;

export const ShapesAreaView: React.FC = () => {
  const [shape, setShape] = useState<ShapeKind>('rettangolo');
  const [showHeightGuides, setShowHeightGuides] = useState<boolean>(true);
  const [showUnitSquares, setShowUnitSquares] = useState<boolean>(true);
  const [showPerimeterSides, setShowPerimeterSides] = useState<boolean>(true);

  // Guided shape parameters (in cm grid units)
  const [squareSide, setSquareSide] = useState<number>(5);
  const [rectB, setRectB] = useState<number>(8);
  const [rectH, setRectH] = useState<number>(5);
  const [triB, setTriB] = useState<number>(8);
  const [triH, setTriH] = useState<number>(6);
  const [triApexOffset, setTriApexOffset] = useState<number>(4);
  const [paraB, setParaB] = useState<number>(8);
  const [paraH, setParaH] = useState<number>(5);
  const [paraSlant, setParaSlant] = useState<number>(3);
  const [rhombusD, setRhombusD] = useState<number>(10); // horizontal
  const [rhombusd, setRhombusd] = useState<number>(6); // vertical
  const [trapB, setTrapB] = useState<number>(10);
  const [trapb, setTrapb] = useState<number>(6);
  const [trapH, setTrapH] = useState<number>(5);

  // Free polygon builder state
  const [freePoints, setFreePoints] = useState<GridPoint[]>([
    { x: 5, y: 10 },
    { x: 14, y: 10 },
    { x: 14, y: 5 },
    { x: 9, y: 3 },
    { x: 5, y: 6 },
  ]);
  const [freeClosed, setFreeClosed] = useState<boolean>(true);
  const [hoverGridPt, setHoverGridPt] = useState<GridPoint | null>(null);

  const [dragHandle, setDragHandle] = useState<ActiveHandle>(null);
  const svgRef = useRef<SVGSVGElement | null>(null);

  const toPx = (cm: GridPoint) => ({
    x: PAD_PX + cm.x * CELL_PX,
    y: PAD_PX + cm.y * CELL_PX,
  });

  const clientToGrid = useCallback((clientX: number, clientY: number): GridPoint => {
    const svg = svgRef.current;
    if (!svg) return { x: 0, y: 0 };
    const rect = svg.getBoundingClientRect();
    const sx = ((clientX - rect.left) / rect.width) * VIEWBOX_W;
    const sy = ((clientY - rect.top) / rect.height) * VIEWBOX_H;
    const gx = Math.max(0, Math.min(GRID_COLS, Math.round((sx - PAD_PX) / CELL_PX)));
    const gy = Math.max(0, Math.min(GRID_ROWS, Math.round((sy - PAD_PX) / CELL_PX)));
    return { x: gx, y: gy };
  }, []);

  // Compute vertices in grid cm for the active guided shape
  const getGuidedVertices = (): GridPoint[] => {
    switch (shape) {
      case 'quadrato': {
        const ox = 6;
        const oy = 11;
        return [
          { x: ox, y: oy },
          { x: ox + squareSide, y: oy },
          { x: ox + squareSide, y: oy - squareSide },
          { x: ox, y: oy - squareSide },
        ];
      }
      case 'rettangolo': {
        const ox = 5;
        const oy = 11;
        return [
          { x: ox, y: oy },
          { x: ox + rectB, y: oy },
          { x: ox + rectB, y: oy - rectH },
          { x: ox, y: oy - rectH },
        ];
      }
      case 'triangolo': {
        const ox = 5;
        const oy = 11;
        return [
          { x: ox, y: oy },
          { x: ox + triB, y: oy },
          { x: ox + triApexOffset, y: oy - triH },
        ];
      }
      case 'parallelogramma': {
        const ox = 4;
        const oy = 11;
        return [
          { x: ox, y: oy },
          { x: ox + paraB, y: oy },
          { x: ox + paraB + paraSlant, y: oy - paraH },
          { x: ox + paraSlant, y: oy - paraH },
        ];
      }
      case 'rombo': {
        const cx = 11;
        const cy = 7;
        const rx = rhombusD / 2;
        const ry = rhombusd / 2;
        return [
          { x: cx, y: cy - ry },
          { x: cx + rx, y: cy },
          { x: cx, y: cy + ry },
          { x: cx - rx, y: cy },
        ];
      }
      case 'trapezio': {
        const ox = 4;
        const oy = 11;
        const inset = (trapB - trapb) / 2;
        return [
          { x: ox, y: oy },
          { x: ox + trapB, y: oy },
          { x: ox + inset + trapb, y: oy - trapH },
          { x: ox + inset, y: oy - trapH },
        ];
      }
      case 'libero':
        return freePoints;
    }
  };

  const vertices = getGuidedVertices();

  // Compute area, perimeter, and step-by-step substitution text
  const computeMetrics = () => {
    switch (shape) {
      case 'quadrato': {
        const area = squareSide * squareSide;
        const perim = squareSide * 4;
        return {
          area,
          perim,
          areaCalc: `${squareSide} × ${squareSide} = ${area} cm²`,
          perimCalc: `${squareSide} × 4 = ${perim} cm`,
        };
      }
      case 'rettangolo': {
        const area = rectB * rectH;
        const perim = (rectB + rectH) * 2;
        return {
          area,
          perim,
          areaCalc: `${rectB} × ${rectH} = ${area} cm²`,
          perimCalc: `(${rectB} + ${rectH}) × 2 = ${perim} cm`,
        };
      }
      case 'triangolo': {
        const area = (triB * triH) / 2;
        const s1 = triB;
        const s2 = Math.hypot(triB - triApexOffset, triH);
        const s3 = Math.hypot(triApexOffset, triH);
        const perim = s1 + s2 + s3;
        return {
          area,
          perim,
          areaCalc: `(${triB} × ${triH}) : 2 = ${formatNum(area)} cm²`,
          perimCalc: `${formatNum(s1)} + ${formatNum(s2)} + ${formatNum(s3)} = ${formatNum(perim)} cm`,
        };
      }
      case 'parallelogramma': {
        const area = paraB * paraH;
        const slantSide = Math.hypot(paraSlant, paraH);
        const perim = (paraB + slantSide) * 2;
        return {
          area,
          perim,
          areaCalc: `${paraB} × ${paraH} = ${area} cm²`,
          perimCalc: `(${paraB} + ${formatNum(slantSide)}) × 2 = ${formatNum(perim)} cm`,
        };
      }
      case 'rombo': {
        const area = (rhombusD * rhombusd) / 2;
        const side = Math.hypot(rhombusD / 2, rhombusd / 2);
        const perim = side * 4;
        return {
          area,
          perim,
          areaCalc: `(${rhombusD} × ${rhombusd}) : 2 = ${formatNum(area)} cm²`,
          perimCalc: `${formatNum(side)} × 4 = ${formatNum(perim)} cm`,
        };
      }
      case 'trapezio': {
        const area = ((trapB + trapb) * trapH) / 2;
        const side = Math.hypot((trapB - trapb) / 2, trapH);
        const perim = trapB + trapb + side * 2;
        return {
          area,
          perim,
          areaCalc: `((${trapB} + ${trapb}) × ${trapH}) : 2 = ${formatNum(area)} cm²`,
          perimCalc: `${trapB} + ${trapb} + ${formatNum(side)} + ${formatNum(side)} = ${formatNum(perim)} cm`,
        };
      }
      case 'libero': {
        const area = freeClosed ? polygonAreaCm2(freePoints) : 0;
        const perim = polygonPerimeterCm(freePoints, freeClosed);
        return {
          area,
          perim,
          areaCalc: freeClosed
            ? `${formatNum(area)} cm² (${classifyPolygonName(freePoints.length)})`
            : 'Chiudi il poligono per calcolare l’area',
          perimCalc: `${formatNum(perim)} cm`,
        };
      }
    }
  };

  const metrics = computeMetrics();
  const activeDef = SHAPE_DEFINITIONS.find((d) => d.id === shape)!;

  // Pointer handlers for dragging vertices or clicking freehand grid points
  const handleSvgPointerDown = (e: React.PointerEvent<SVGSVGElement>) => {
    if (shape !== 'libero' || freeClosed) return;
    const g = clientToGrid(e.clientX, e.clientY);

    // Clicking first vertex when >= 3 points closes the polygon
    if (freePoints.length >= 3 && g.x === freePoints[0].x && g.y === freePoints[0].y) {
      setFreeClosed(true);
      return;
    }

    // Avoid duplicate consecutive point
    const last = freePoints[freePoints.length - 1];
    if (last && last.x === g.x && last.y === g.y) return;

    setFreePoints((prev) => [...prev, g]);
  };

  const startHandleDrag = (
    e: React.PointerEvent<Element>,
    handle: Exclude<ActiveHandle, null>
  ) => {
    e.stopPropagation();
    (e.currentTarget as Element).setPointerCapture(e.pointerId);
    setDragHandle(handle);
  };

  const handleSvgPointerMove = (e: React.PointerEvent<SVGSVGElement>) => {
    const g = clientToGrid(e.clientX, e.clientY);
    if (shape === 'libero' && !freeClosed) {
      setHoverGridPt(g);
    } else if (hoverGridPt) {
      setHoverGridPt(null);
    }

    if (!dragHandle) return;

    if (typeof dragHandle === 'object' && 'freeIndex' in dragHandle) {
      setFreePoints((prev) =>
        prev.map((pt, i) => (i === dragHandle.freeIndex ? g : pt))
      );
      return;
    }

    switch (dragHandle) {
      case 'squareSize': {
        const nextSide = Math.max(1, Math.min(10, Math.max(g.x - 6, 11 - g.y)));
        setSquareSide(nextSide);
        break;
      }
      case 'rectCorner': {
        setRectB(Math.max(1, Math.min(14, g.x - 5)));
        setRectH(Math.max(1, Math.min(10, 11 - g.y)));
        break;
      }
      case 'triBase': {
        const nextB = Math.max(2, Math.min(14, g.x - 5));
        setTriB(nextB);
        setTriApexOffset((prev) => Math.min(prev, nextB));
        break;
      }
      case 'triApex': {
        setTriH(Math.max(1, Math.min(10, 11 - g.y)));
        setTriApexOffset(Math.max(0, Math.min(14, g.x - 5)));
        break;
      }
      case 'paraBase': {
        setParaB(Math.max(2, Math.min(12, g.x - 4)));
        break;
      }
      case 'paraTop': {
        setParaH(Math.max(1, Math.min(9, 11 - g.y)));
        setParaSlant(Math.max(0, Math.min(6, g.x - 4)));
        break;
      }
      case 'rhombusH': {
        const halfD = Math.max(1, Math.min(9, Math.abs(g.x - 11)));
        setRhombusD(halfD * 2);
        break;
      }
      case 'rhombusV': {
        const halfd = Math.max(1, Math.min(6, Math.abs(7 - g.y)));
        setRhombusd(halfd * 2);
        break;
      }
      case 'trapBaseB': {
        const nextB = Math.max(4, Math.min(14, g.x - 4));
        setTrapB(nextB);
        if (trapb > nextB) setTrapb(nextB);
        break;
      }
      case 'trapTop': {
        const nextH = Math.max(1, Math.min(9, 11 - g.y));
        setTrapH(nextH);
        const center = 4 + trapB / 2;
        const halfTop = Math.max(1, Math.min(Math.floor(trapB / 2), Math.round(Math.abs(g.x - center))));
        setTrapb(halfTop * 2);
        break;
      }
    }
  };

  const handleSvgPointerUp = () => {
    setDragHandle(null);
  };

  const svgPointsAttr = vertices
    .map((pt) => {
      const p = toPx(pt);
      return `${p.x},${p.y}`;
    })
    .join(' ');

  // Render draggable handle helper
  const renderHandle = (
    pt: GridPoint,
    handle: Exclude<ActiveHandle, null>,
    label: string
  ) => {
    const p = toPx(pt);
    return (
      <g
        key={label}
        onPointerDown={(e) => startHandleDrag(e, handle)}
        className="cursor-grab active:cursor-grabbing"
      >
        <circle cx={p.x} cy={p.y} r="20" fill="transparent" />
        <circle
          cx={p.x}
          cy={p.y}
          r="8.5"
          fill="#FFFFFF"
          stroke="#EA580C"
          strokeWidth="3"
        />
        <circle cx={p.x} cy={p.y} r="3" fill="#EA580C" />
      </g>
    );
  };

  return (
    <div className="space-y-6">
      {/* Header & Shape Selector */}
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
        <div className="max-w-2xl">
          <h1 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 text-balance">
            Costruisci forme e calcola l’area
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            Scegli una figura e trascina i vertici arancioni sulla griglia in centimetri, oppure disegna un poligono libero.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-1.5 p-1 bg-slate-200/75 rounded-xl self-start lg:self-auto">
          {SHAPE_DEFINITIONS.map((item) => {
            const active = shape === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setShape(item.id)}
                className={`px-3 py-2 min-h-[38px] text-xs font-semibold rounded-lg transition-colors whitespace-nowrap ${
                  active
                    ? 'bg-white text-slate-900 shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {item.name}
              </button>
            );
          })}
        </div>
      </div>

      {/* Two-Zone Sandbox */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left: Interactive Grid Canvas */}
        <div className="lg:col-span-7 xl:col-span-8 bg-white border border-slate-200 rounded-2xl overflow-hidden shadow-xs select-none">
          <div className="flex flex-wrap items-center justify-between gap-3 px-4 py-3 border-b border-slate-100 bg-slate-50/70">
            <div className="flex items-center gap-2 text-xs text-slate-600">
              <span className="font-semibold text-slate-800">Griglia metrica</span>
              <span aria-hidden="true">·</span>
              <span>1 quadretto = 1 cm × 1 cm (1 cm²)</span>
            </div>
            <div className="text-xs text-slate-600">
              {shape === 'libero'
                ? freeClosed
                  ? 'Trascina qualsiasi vertice per modificare il poligono'
                  : 'Fai clic sui punti della griglia, poi chiudi sul primo punto'
                : 'Trascina i cerchi arancioni per cambiare le dimensioni'}
            </div>
          </div>

          <svg
            ref={svgRef}
            viewBox={`0 0 ${VIEWBOX_W} ${VIEWBOX_H}`}
            className={`w-full h-auto block touch-none bg-[#F8FAFC] ${
              shape === 'libero' && !freeClosed ? 'cursor-crosshair' : ''
            }`}
            onPointerDown={handleSvgPointerDown}
            onPointerMove={handleSvgPointerMove}
            onPointerUp={handleSvgPointerUp}
            role="img"
            aria-label={`Lavagna per ${activeDef.name}, area ${formatNum(metrics.area)} centimetri quadrati`}
          >
            <defs>
              <pattern
                id="cmGrid"
                width={CELL_PX}
                height={CELL_PX}
                x={PAD_PX}
                y={PAD_PX}
                patternUnits="userSpaceOnUse"
              >
                <path
                  d={`M ${CELL_PX} 0 L 0 0 0 ${CELL_PX}`}
                  fill="none"
                  stroke="#CBD5E1"
                  strokeWidth="1"
                />
              </pattern>

              {/* Clip path for displaying 1cm² unit squares inside the polygon */}
              <clipPath id="shapeUnitClip">
                {(shape !== 'libero' || freeClosed) && vertices.length >= 3 && (
                  <polygon points={svgPointsAttr} />
                )}
              </clipPath>
            </defs>

            {/* Full grid background */}
            <rect
              x={PAD_PX}
              y={PAD_PX}
              width={GRID_COLS * CELL_PX}
              height={GRID_ROWS * CELL_PX}
              fill="#FFFFFF"
              stroke="#CBD5E1"
              strokeWidth="1"
            />
            <rect
              x={PAD_PX}
              y={PAD_PX}
              width={GRID_COLS * CELL_PX}
              height={GRID_ROWS * CELL_PX}
              fill="url(#cmGrid)"
            />

            {/* Geopiano dots in free mode */}
            {shape === 'libero' &&
              Array.from({ length: GRID_COLS + 1 }).map((_, col) =>
                Array.from({ length: GRID_ROWS + 1 }).map((__, row) => {
                  const p = toPx({ x: col, y: row });
                  return (
                    <circle
                      key={`dot-${col}-${row}`}
                      cx={p.x}
                      cy={p.y}
                      r="2"
                      fill="#94A3B8"
                      opacity="0.5"
                      className="pointer-events-none"
                    />
                  );
                })
              )}

            {/* Filled shape */}
            {(shape !== 'libero' || freeClosed) && vertices.length >= 3 && (
              <>
                <polygon
                  points={svgPointsAttr}
                  fill="rgba(2, 132, 199, 0.14)"
                  stroke="none"
                />

                {/* Highlighted unit squares (1 cm²) clipped inside shape */}
                {showUnitSquares && (
                  <g clipPath="url(#shapeUnitClip)" className="pointer-events-none">
                    <rect
                      x={PAD_PX}
                      y={PAD_PX}
                      width={GRID_COLS * CELL_PX}
                      height={GRID_ROWS * CELL_PX}
                      fill="url(#cmGrid)"
                      stroke="#0284C7"
                      opacity="0.55"
                    />
                  </g>
                )}

                <polygon
                  points={svgPointsAttr}
                  fill="none"
                  stroke={showPerimeterSides ? '#EA580C' : '#0284C7'}
                  strokeWidth={showPerimeterSides ? '3.5' : '3'}
                  strokeLinejoin="round"
                />

                {/* Per-edge perimeter length labels */}
                {showPerimeterSides && (() => {
                  let signedSum = 0;
                  for (let i = 0; i < vertices.length; i++) {
                    const p1 = vertices[i];
                    const p2 = vertices[(i + 1) % vertices.length];
                    signedSum += p1.x * p2.y - p2.x * p1.y;
                  }
                  const sign = signedSum >= 0 ? 1 : -1;

                  return vertices.map((v1, i) => {
                    const v2 = vertices[(i + 1) % vertices.length];
                    const lenCm = Math.hypot(v2.x - v1.x, v2.y - v1.y);
                    if (lenCm < 0.01) return null;

                    const p1 = toPx(v1);
                    const p2 = toPx(v2);
                    const dx = p2.x - p1.x;
                    const dy = p2.y - p1.y;
                    const pxLen = Math.hypot(dx, dy);
                    // Outward normal vector in SVG screen space
                    const nx = (sign * dy) / pxLen;
                    const ny = (sign * -dx) / pxLen;
                    const mx = (p1.x + p2.x) / 2 + nx * 18;
                    const my = (p1.y + p2.y) / 2 + ny * 18;

                    return (
                      <g
                        key={`edge-lbl-${i}`}
                        transform={`translate(${mx}, ${my})`}
                        className="pointer-events-none"
                      >
                        <rect
                          x="-24"
                          y="-10"
                          width="48"
                          height="20"
                          rx="6"
                          fill="rgba(255, 255, 255, 0.92)"
                          stroke="#FDBA74"
                          strokeWidth="1"
                        />
                        <text
                          x="0"
                          y="0.5"
                          textAnchor="middle"
                          dominantBaseline="central"
                          className="font-mono text-[10.5px] font-semibold fill-orange-800 tabular-nums"
                        >
                          {formatNum(lenCm)} cm
                        </text>
                      </g>
                    );
                  });
                })()}
              </>
            )}

            {/* Unclosed polyline for free mode */}
            {shape === 'libero' && !freeClosed && freePoints.length > 0 && (
              <>
                <polyline
                  points={svgPointsAttr}
                  fill="none"
                  stroke="#0284C7"
                  strokeWidth="3"
                  strokeLinejoin="round"
                />
                {hoverGridPt && (
                  <line
                    x1={toPx(freePoints[freePoints.length - 1]).x}
                    y1={toPx(freePoints[freePoints.length - 1]).y}
                    x2={toPx(hoverGridPt).x}
                    y2={toPx(hoverGridPt).y}
                    stroke="#0284C7"
                    strokeWidth="2"
                    strokeDasharray="5 4"
                    className="pointer-events-none"
                  />
                )}
                {freePoints.map((pt, i) => {
                  const p = toPx(pt);
                  const isStart = i === 0 && freePoints.length >= 3;
                  return (
                    <circle
                      key={`free-pt-${i}`}
                      cx={p.x}
                      cy={p.y}
                      r={isStart ? 8 : 5}
                      fill={isStart ? '#059669' : '#0284C7'}
                      stroke="#FFFFFF"
                      strokeWidth="2"
                    />
                  );
                })}
              </>
            )}

            {/* Height / Diagonal guides & dimension labels */}
            {showHeightGuides && !showPerimeterSides && shape === 'quadrato' && (
              <g className="pointer-events-none font-mono text-xs font-semibold fill-slate-800">
                <text
                  x={toPx({ x: 6 + squareSide / 2, y: 11 }).x}
                  y={toPx({ x: 6, y: 11 }).y + 18}
                  textAnchor="middle"
                >
                  l = {squareSide} cm
                </text>
              </g>
            )}

            {showHeightGuides && !showPerimeterSides && shape === 'rettangolo' && (
              <g className="pointer-events-none font-mono text-xs font-semibold fill-slate-800">
                <text
                  x={toPx({ x: 5 + rectB / 2, y: 11 }).x}
                  y={toPx({ x: 5, y: 11 }).y + 18}
                  textAnchor="middle"
                >
                  b = {rectB} cm
                </text>
                <text
                  x={toPx({ x: 5, y: 11 - rectH / 2 }).x - 10}
                  y={toPx({ x: 5, y: 11 - rectH / 2 }).y}
                  textAnchor="end"
                  dominantBaseline="central"
                >
                  h = {rectH} cm
                </text>
              </g>
            )}

            {showHeightGuides && shape === 'triangolo' && (
              <g className="pointer-events-none">
                <line
                  x1={toPx({ x: 5 + triApexOffset, y: 11 - triH }).x}
                  y1={toPx({ x: 5 + triApexOffset, y: 11 - triH }).y}
                  x2={toPx({ x: 5 + triApexOffset, y: 11 }).x}
                  y2={toPx({ x: 5 + triApexOffset, y: 11 }).y}
                  stroke="#059669"
                  strokeWidth="2"
                  strokeDasharray="5 4"
                />
                <text
                  x={toPx({ x: 5 + triApexOffset, y: 11 - triH / 2 }).x + 8}
                  y={toPx({ x: 5 + triApexOffset, y: 11 - triH / 2 }).y}
                  className="font-mono text-xs font-semibold fill-emerald-700"
                >
                  h = {triH} cm
                </text>
                <text
                  x={toPx({ x: 5 + triB / 2, y: 11 }).x}
                  y={toPx({ x: 5, y: 11 }).y + 18}
                  textAnchor="middle"
                  className="font-mono text-xs font-semibold fill-slate-800"
                >
                  b = {triB} cm
                </text>
              </g>
            )}

            {showHeightGuides && shape === 'parallelogramma' && (
              <g className="pointer-events-none">
                <line
                  x1={toPx({ x: 4 + paraSlant, y: 11 - paraH }).x}
                  y1={toPx({ x: 4 + paraSlant, y: 11 - paraH }).y}
                  x2={toPx({ x: 4 + paraSlant, y: 11 }).x}
                  y2={toPx({ x: 4 + paraSlant, y: 11 }).y}
                  stroke="#059669"
                  strokeWidth="2"
                  strokeDasharray="5 4"
                />
                <text
                  x={toPx({ x: 4 + paraSlant, y: 11 - paraH / 2 }).x + 8}
                  y={toPx({ x: 4 + paraSlant, y: 11 - paraH / 2 }).y}
                  className="font-mono text-xs font-semibold fill-emerald-700"
                >
                  h = {paraH} cm
                </text>
                <text
                  x={toPx({ x: 4 + paraB / 2, y: 11 }).x}
                  y={toPx({ x: 4, y: 11 }).y + 18}
                  textAnchor="middle"
                  className="font-mono text-xs font-semibold fill-slate-800"
                >
                  b = {paraB} cm
                </text>
              </g>
            )}

            {showHeightGuides && shape === 'rombo' && (
              <g className="pointer-events-none">
                <line
                  x1={toPx(vertices[3]).x}
                  y1={toPx(vertices[3]).y}
                  x2={toPx(vertices[1]).x}
                  y2={toPx(vertices[1]).y}
                  stroke="#059669"
                  strokeWidth="2"
                  strokeDasharray="5 4"
                />
                <line
                  x1={toPx(vertices[0]).x}
                  y1={toPx(vertices[0]).y}
                  x2={toPx(vertices[2]).x}
                  y2={toPx(vertices[2]).y}
                  stroke="#4F46E5"
                  strokeWidth="2"
                  strokeDasharray="5 4"
                />
                <text
                  x={toPx({ x: 11 + rhombusD / 4, y: 7 }).x}
                  y={toPx({ x: 11, y: 7 }).y - 8}
                  textAnchor="middle"
                  className="font-mono text-xs font-semibold fill-emerald-700"
                >
                  D = {rhombusD} cm
                </text>
                <text
                  x={toPx({ x: 11, y: 7 - rhombusd / 4 }).x + 8}
                  y={toPx({ x: 11, y: 7 - rhombusd / 4 }).y}
                  className="font-mono text-xs font-semibold fill-indigo-700"
                >
                  d = {rhombusd} cm
                </text>
              </g>
            )}

            {showHeightGuides && shape === 'trapezio' && (
              <g className="pointer-events-none">
                <line
                  x1={toPx(vertices[3]).x}
                  y1={toPx(vertices[3]).y}
                  x2={toPx({ x: vertices[3].x, y: 11 }).x}
                  y2={toPx({ x: vertices[3].x, y: 11 }).y}
                  stroke="#059669"
                  strokeWidth="2"
                  strokeDasharray="5 4"
                />
                <text
                  x={toPx(vertices[3]).x + 8}
                  y={toPx({ x: vertices[3].x, y: 11 - trapH / 2 }).y}
                  className="font-mono text-xs font-semibold fill-emerald-700"
                >
                  h = {trapH} cm
                </text>
                <text
                  x={toPx({ x: 4 + trapB / 2, y: 11 }).x}
                  y={toPx({ x: 4, y: 11 }).y + 18}
                  textAnchor="middle"
                  className="font-mono text-xs font-semibold fill-slate-800"
                >
                  B = {trapB} cm
                </text>
                <text
                  x={toPx({ x: 4 + trapB / 2, y: 11 - trapH }).x}
                  y={toPx({ x: 4, y: 11 - trapH }).y - 10}
                  textAnchor="middle"
                  className="font-mono text-xs font-semibold fill-slate-800"
                >
                  b = {trapb} cm
                </text>
              </g>
            )}

            {/* Draggable vertices */}
            {shape === 'quadrato' &&
              renderHandle(vertices[2], 'squareSize', 'squareSize')}
            {shape === 'rettangolo' &&
              renderHandle(vertices[2], 'rectCorner', 'rectCorner')}
            {shape === 'triangolo' && (
              <>
                {renderHandle(vertices[1], 'triBase', 'triBase')}
                {renderHandle(vertices[2], 'triApex', 'triApex')}
              </>
            )}
            {shape === 'parallelogramma' && (
              <>
                {renderHandle(vertices[1], 'paraBase', 'paraBase')}
                {renderHandle(vertices[3], 'paraTop', 'paraTop')}
              </>
            )}
            {shape === 'rombo' && (
              <>
                {renderHandle(vertices[0], 'rhombusV', 'rhombusV')}
                {renderHandle(vertices[1], 'rhombusH', 'rhombusH')}
              </>
            )}
            {shape === 'trapezio' && (
              <>
                {renderHandle(vertices[1], 'trapBaseB', 'trapBaseB')}
                {renderHandle(vertices[2], 'trapTop', 'trapTop')}
              </>
            )}
            {shape === 'libero' &&
              freeClosed &&
              freePoints.map((pt, idx) =>
                renderHandle(pt, { freeIndex: idx }, `free-${idx}`)
              )}
          </svg>
        </div>

        {/* Right: Area & Perimeter Live Readout + Controls */}
        <div className="lg:col-span-5 xl:col-span-4 space-y-5">
          {/* Live Area & Perimeter Card */}
          <section className="bg-white border border-slate-200 rounded-2xl p-5 shadow-xs space-y-4">
            <div className="flex items-center justify-between text-xs text-slate-500">
              <span>Misura in tempo reale</span>
              <span>{activeDef.name}</span>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className="p-3.5 bg-sky-50/70 border border-sky-200 rounded-xl">
                <p className="text-xs font-medium text-sky-900">Area (A · interno)</p>
                <p className="font-mono text-2xl font-bold tabular-nums text-sky-800 mt-1">
                  {formatNum(metrics.area)}{' '}
                  <span className="text-sm font-semibold">cm²</span>
                </p>
              </div>
              <div className="p-3.5 bg-orange-50/70 border border-orange-200 rounded-xl">
                <p className="text-xs font-medium text-orange-900">Perimetro (2p · contorno)</p>
                <p className="font-mono text-2xl font-bold tabular-nums text-orange-800 mt-1">
                  {formatNum(metrics.perim)}{' '}
                  <span className="text-sm font-semibold">cm</span>
                </p>
              </div>
            </div>

            {/* Step-by-step formula breakdown */}
            <div className="pt-3 border-t border-slate-100 space-y-2 text-sm">
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs text-slate-500">Formula area</span>
                <span className="font-mono text-xs font-semibold text-slate-800">
                  {activeDef.formulaText}
                </span>
              </div>
              <p className="font-mono text-sm font-semibold tabular-nums text-sky-700 bg-slate-50 border border-slate-200/80 rounded-lg px-3 py-2">
                {metrics.areaCalc}
              </p>

              <div className="flex items-center justify-between gap-2 pt-1">
                <span className="text-xs text-slate-500">Formula perimetro</span>
                <span className="font-mono text-xs font-semibold text-slate-800">
                  {activeDef.perimeterFormulaText}
                </span>
              </div>
              <p className="font-mono text-xs font-semibold tabular-nums text-slate-700 bg-slate-50 border border-slate-200/80 rounded-lg px-3 py-2">
                {metrics.perimCalc}
              </p>
            </div>

            <p className="text-xs text-slate-600 leading-relaxed pt-1">
              {activeDef.tip}
            </p>
          </section>

          {/* Shape-specific Dimension Sliders or Free Polygon Controls */}
          <section className="bg-white border border-slate-200 rounded-2xl p-5 shadow-xs space-y-4">
            <p className="text-xs font-semibold text-slate-700">
              {shape === 'libero' ? 'Controlli poligono libero' : 'Modifica le misure (cm)'}
            </p>

            {shape === 'quadrato' && (
              <DimensionSlider
                label="Lato (l)"
                value={squareSide}
                min={1}
                max={10}
                onChange={setSquareSide}
              />
            )}

            {shape === 'rettangolo' && (
              <div className="space-y-3">
                <DimensionSlider
                  label="Base (b)"
                  value={rectB}
                  min={1}
                  max={14}
                  onChange={setRectB}
                />
                <DimensionSlider
                  label="Altezza (h)"
                  value={rectH}
                  min={1}
                  max={10}
                  onChange={setRectH}
                />
              </div>
            )}

            {shape === 'triangolo' && (
              <div className="space-y-3">
                <DimensionSlider
                  label="Base (b)"
                  value={triB}
                  min={2}
                  max={14}
                  onChange={(v) => {
                    setTriB(v);
                    setTriApexOffset((prev) => Math.min(prev, v));
                  }}
                />
                <DimensionSlider
                  label="Altezza (h)"
                  value={triH}
                  min={1}
                  max={10}
                  onChange={setTriH}
                />
              </div>
            )}

            {shape === 'parallelogramma' && (
              <div className="space-y-3">
                <DimensionSlider
                  label="Base (b)"
                  value={paraB}
                  min={2}
                  max={12}
                  onChange={setParaB}
                />
                <DimensionSlider
                  label="Altezza (h)"
                  value={paraH}
                  min={1}
                  max={9}
                  onChange={setParaH}
                />
              </div>
            )}

            {shape === 'rombo' && (
              <div className="space-y-3">
                <DimensionSlider
                  label="Diagonale orizzontale (D)"
                  value={rhombusD}
                  min={2}
                  max={18}
                  step={2}
                  onChange={setRhombusD}
                />
                <DimensionSlider
                  label="Diagonale verticale (d)"
                  value={rhombusd}
                  min={2}
                  max={12}
                  step={2}
                  onChange={setRhombusd}
                />
              </div>
            )}

            {shape === 'trapezio' && (
              <div className="space-y-3">
                <DimensionSlider
                  label="Base maggiore (B)"
                  value={trapB}
                  min={4}
                  max={14}
                  onChange={(v) => {
                    setTrapB(v);
                    if (trapb > v) setTrapb(v);
                  }}
                />
                <DimensionSlider
                  label="Base minore (b)"
                  value={trapb}
                  min={2}
                  max={trapB}
                  onChange={setTrapb}
                />
                <DimensionSlider
                  label="Altezza (h)"
                  value={trapH}
                  min={1}
                  max={9}
                  onChange={setTrapH}
                />
              </div>
            )}

            {shape === 'libero' && (
              <div className="space-y-2.5">
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    disabled={freeClosed || freePoints.length === 0}
                    onClick={() => setFreePoints((prev) => prev.slice(0, -1))}
                    className="min-h-[40px] px-3 py-2 text-xs font-semibold rounded-lg border border-slate-200 bg-white text-slate-700 hover:bg-slate-50 disabled:opacity-45 disabled:pointer-events-none inline-flex items-center justify-center gap-1.5 whitespace-nowrap"
                  >
                    <Undo2 className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>Annulla punto</span>
                  </button>

                  <button
                    type="button"
                    disabled={freeClosed || freePoints.length < 3}
                    onClick={() => setFreeClosed(true)}
                    className="min-h-[40px] px-3 py-2 text-xs font-semibold rounded-lg bg-emerald-600 text-white hover:bg-emerald-700 disabled:opacity-45 disabled:pointer-events-none inline-flex items-center justify-center gap-1.5 whitespace-nowrap"
                  >
                    <Check className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>Chiudi figura</span>
                  </button>
                </div>

                <button
                  type="button"
                  onClick={() => {
                    setFreePoints([]);
                    setFreeClosed(false);
                  }}
                  className="w-full min-h-[40px] px-3 py-2 text-xs font-semibold rounded-lg border border-slate-200 bg-slate-50 text-slate-700 hover:bg-slate-100 inline-flex items-center justify-center gap-1.5 whitespace-nowrap"
                >
                  <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Disegna un nuovo poligono</span>
                </button>
              </div>
            )}

            {/* Visual helpers */}
            <div className="grid grid-cols-2 gap-2 pt-2 border-t border-slate-100">
              <button
                type="button"
                onClick={() => setShowUnitSquares((v) => !v)}
                className={`min-h-[40px] px-3 py-2 text-xs font-semibold rounded-lg border transition-colors inline-flex items-center justify-center gap-1.5 whitespace-nowrap ${
                  showUnitSquares
                    ? 'bg-sky-600 text-white border-sky-600'
                    : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50'
                }`}
              >
                <Grid3X3 className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Quadretti cm²</span>
              </button>

              <button
                type="button"
                onClick={() => setShowPerimeterSides((v) => !v)}
                className={`min-h-[40px] px-3 py-2 text-xs font-semibold rounded-lg border transition-colors inline-flex items-center justify-center gap-1.5 whitespace-nowrap ${
                  showPerimeterSides
                    ? 'bg-orange-600 text-white border-orange-600'
                    : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50'
                }`}
              >
                <Ruler className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Lati perimetro</span>
              </button>

              {shape !== 'libero' && (
                <button
                  type="button"
                  onClick={() => setShowHeightGuides((v) => !v)}
                  className={`col-span-2 min-h-[40px] px-3 py-2 text-xs font-semibold rounded-lg border transition-colors inline-flex items-center justify-center gap-1.5 whitespace-nowrap ${
                    showHeightGuides
                      ? 'bg-slate-900 text-white border-slate-900'
                      : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50'
                  }`}
                >
                  {showHeightGuides ? (
                    <Eye className="w-3.5 h-3.5" aria-hidden="true" />
                  ) : (
                    <EyeOff className="w-3.5 h-3.5" aria-hidden="true" />
                  )}
                  <span>Altezze e diagonali guida</span>
                </button>
              )}
            </div>
          </section>
        </div>
      </div>

      {/* Interactive Step-by-Step Formula Cards */}
      <ShapeFormulaCards
        activeShape={shape}
        dimensions={{
          squareSide,
          rectB,
          rectH,
          triB,
          triH,
          triApexOffset,
          paraB,
          paraH,
          paraSlant,
          rhombusD,
          rhombusd,
          trapB,
          trapb,
          trapH,
        }}
        onSelectShape={(next) => setShape(next)}
      />
    </div>
  );
};

interface DimensionSliderProps {
  label: string;
  value: number;
  min: number;
  max: number;
  step?: number;
  onChange: (next: number) => void;
}

const DimensionSlider: React.FC<DimensionSliderProps> = ({
  label,
  value,
  min,
  max,
  step = 1,
  onChange,
}) => {
  return (
    <div>
      <div className="flex items-center justify-between text-xs mb-1">
        <span className="font-medium text-slate-700">{label}</span>
        <span className="font-mono font-semibold tabular-nums text-sky-700">
          {value} cm
        </span>
      </div>
      <input
        type="range"
        min={min}
        max={max}
        step={step}
        value={value}
        onChange={(e) => onChange(Number(e.target.value))}
        className="w-full angle-slider"
      />
    </div>
  );
};
