
"use client";

interface Location {
  lat: number;
  lng: number;
}

interface ExportRideMapProps {
  route: Location[];
}

const WIDTH = 900;
const HEIGHT = 430;
const PADDING = 85;

export default function ExportRideMap({
  route,
}: ExportRideMapProps) {
  if (route.length === 0) {
    return (
      <div className="flex h-full items-center justify-center bg-[#0B1220] text-sm text-[#8995A8]">
        Data koordinat GPS tidak tersedia.
      </div>
    );
  }

  const latitudes = route.map((point) => point.lat);
  const longitudes = route.map((point) => point.lng);

  const minLat = Math.min(...latitudes);
  const maxLat = Math.max(...latitudes);
  const minLng = Math.min(...longitudes);
  const maxLng = Math.max(...longitudes);

  const latRange = maxLat - minLat || 0.0001;
  const lngRange = maxLng - minLng || 0.0001;

  const aspectRatio = (WIDTH - PADDING * 2) / (HEIGHT - PADDING * 2);
  const geographicRatio =
    (lngRange * Math.cos(((minLat + maxLat) / 2) * Math.PI / 180)) /
    latRange;

  let scaleX = 1;
  let scaleY = 1;

  if (geographicRatio > aspectRatio) {
    scaleY = aspectRatio / geographicRatio;
  } else {
    scaleX = geographicRatio / aspectRatio;
  }

  const points = route.map((point) => {
    const normalizedX = (point.lng - minLng) / lngRange;
    const normalizedY = 1 - (point.lat - minLat) / latRange;

    return {
      x:
        PADDING +
        (WIDTH - PADDING * 2) *
          (0.5 + (normalizedX - 0.5) * scaleX),
      y:
        PADDING +
        (HEIGHT - PADDING * 2) *
          (0.5 + (normalizedY - 0.5) * scaleY),
    };
  });

  const routePath = points
    .map((point, index) =>
      `${index === 0 ? "M" : "L"} ${point.x} ${point.y}`
    )
    .join(" ");

  const start = points[0];
  const finish = points[points.length - 1];

  const gridLines = [];

  for (let x = 0; x <= WIDTH; x += 60) {
    gridLines.push(
      <line
        key={`vertical-${x}`}
        x1={x}
        y1="0"
        x2={x}
        y2={HEIGHT}
        stroke="#263750"
        strokeWidth="1"
        opacity="0.35"
      />
    );
  }

  for (let y = 0; y <= HEIGHT; y += 60) {
    gridLines.push(
      <line
        key={`horizontal-${y}`}
        x1="0"
        y1={y}
        x2={WIDTH}
        y2={y}
        stroke="#263750"
        strokeWidth="1"
        opacity="0.35"
      />
    );
  }

  return (
    <div className="relative h-full w-full overflow-hidden bg-[#0B1220]">
      <svg
        viewBox={`0 0 ${WIDTH} ${HEIGHT}`}
        className="h-full w-full"
        xmlns="http://www.w3.org/2000/svg"
      >
        <defs>
          <linearGradient id="route-gradient" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#60A5FA" />
            <stop offset="100%" stopColor="#1677FF" />
          </linearGradient>

          <filter
            id="route-glow"
            x="-50%"
            y="-50%"
            width="200%"
            height="200%"
          >
            <feGaussianBlur stdDeviation="7" />
          </filter>

          <radialGradient id="map-light">
            <stop offset="0%" stopColor="#15345C" stopOpacity="0.7" />
            <stop offset="100%" stopColor="#0B1220" stopOpacity="0" />
          </radialGradient>
        </defs>

        <rect
          width={WIDTH}
          height={HEIGHT}
          fill="#0B1220"
        />

        <ellipse
          cx="450"
          cy="210"
          rx="420"
          ry="300"
          fill="url(#map-light)"
        />

        {gridLines}

        {/* Decorative contour lines */}
        <g
          fill="none"
          stroke="#315078"
          strokeWidth="1.5"
          opacity="0.18"
        >
          <path d="M-40 100 C120 30 180 180 340 110 S600 20 940 130" />
          <path d="M-40 125 C120 55 180 205 340 135 S600 45 940 155" />
          <path d="M-40 300 C130 220 240 370 400 290 S690 220 940 320" />
          <path d="M-40 325 C130 245 240 395 400 315 S690 245 940 345" />
        </g>

        {/* GPS route glow */}
        {points.length > 1 && (
          <path
            d={routePath}
            fill="none"
            stroke="#3185FF"
            strokeWidth="18"
            strokeLinecap="round"
            strokeLinejoin="round"
            opacity="0.35"
            filter="url(#route-glow)"
          />
        )}

        {/* GPS route outline */}
        {points.length > 1 && (
          <path
            d={routePath}
            fill="none"
            stroke="#081426"
            strokeWidth="11"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        )}

        {/* Main GPS route */}
        {points.length > 1 && (
          <path
            d={routePath}
            fill="none"
            stroke="url(#route-gradient)"
            strokeWidth="6"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        )}

        {/* Start marker */}
        <circle
          cx={start.x}
          cy={start.y}
          r="17"
          fill="#22C55E"
          opacity="0.16"
        />
        <circle
          cx={start.x}
          cy={start.y}
          r="9"
          fill="#22C55E"
          stroke="white"
          strokeWidth="3"
        />

        {/* Finish marker */}
        {points.length > 1 && (
          <>
            <circle
              cx={finish.x}
              cy={finish.y}
              r="17"
              fill="#EF4444"
              opacity="0.16"
            />
            <circle
              cx={finish.x}
              cy={finish.y}
              r="9"
              fill="#EF4444"
              stroke="white"
              strokeWidth="3"
            />
          </>
        )}

        {/* Single-point marker */}
        {points.length === 1 && (
          <text
            x={start.x}
            y={start.y - 28}
            fill="#FFFFFF"
            fontSize="15"
            fontWeight="bold"
            textAnchor="middle"
          >
            GPS POINT
          </text>
        )}
      </svg>

      <div className="absolute left-5 top-5 rounded-lg border border-[#263750] bg-[#101C30]/90 px-3 py-2">
        <p className="text-[10px] font-bold tracking-[0.2em] text-[#60A5FA]">
          GPS ROUTE
        </p>
        <p className="mt-1 text-xs text-white">
          {route.length.toLocaleString("id-ID")} recorded points
        </p>
      </div>

      <div className="absolute bottom-5 right-5 flex gap-4 rounded-lg border border-[#263750] bg-[#101C30]/90 px-4 py-3">
        <div className="flex items-center gap-2">
          <span className="h-2.5 w-2.5 rounded-full bg-green-500" />
          <span className="text-[10px] font-bold tracking-wider text-white">
            START
          </span>
        </div>

        <div className="flex items-center gap-2">
          <span className="h-2.5 w-2.5 rounded-full bg-red-500" />
          <span className="text-[10px] font-bold tracking-wider text-white">
            FINISH
          </span>
        </div>
      </div>
    </div>
  );
}
