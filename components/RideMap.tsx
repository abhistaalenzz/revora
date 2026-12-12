
"use client";

import { useEffect } from "react";
import {
  MapContainer,
  TileLayer,
  Marker,
  Polyline,
  Circle,
  useMap,
} from "react-leaflet";
import L from "leaflet";
import "leaflet/dist/leaflet.css";

interface Location {
  lat: number;
  lng: number;
}

interface RideMapProps {
  position: Location | null;
  route: Location[];
  accuracy: number;
}

const currentLocationIcon = L.divIcon({
  className: "",
  html: `
    <div style="
      width: 18px;
      height: 18px;
      background: #3185FF;
      border: 3px solid white;
      border-radius: 50%;
      box-shadow: 0 0 15px #3185FF;
    "></div>
  `,
  iconSize: [18, 18],
  iconAnchor: [9, 9],
});

function MapController({ position }: { position: Location | null }) {
  const map = useMap();

  useEffect(() => {
    if (position) {
      map.setView([position.lat, position.lng], map.getZoom());
    }
  }, [position, map]);

  return null;
}

export default function RideMap({
  position,
  route,
  accuracy,
}: RideMapProps) {
  const defaultPosition: [number, number] = position
    ? [position.lat, position.lng]
    : [-7.9666, 112.6326];

  const routePositions = route.map(
    (point) => [point.lat, point.lng] as [number, number]
  );

  return (
    <div className="h-full min-h-72 w-full overflow-hidden rounded-2xl">
      <MapContainer
        center={defaultPosition}
        zoom={16}
        scrollWheelZoom={true}
        className="h-full min-h-72 w-full"
      >
        <TileLayer
  attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
  url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
/>

        <MapController position={position} />

        {routePositions.length > 1 && (
          <Polyline
            positions={routePositions}
            pathOptions={{
              color: "#3185FF",
              weight: 5,
              opacity: 0.9,
            }}
          />
        )}

        {position && (
          <>
            <Circle
              center={[position.lat, position.lng]}
              radius={accuracy}
              pathOptions={{
                color: "#3185FF",
                fillColor: "#3185FF",
                fillOpacity: 0.12,
                weight: 1,
              }}
            />

            <Marker
              position={[position.lat, position.lng]}
              icon={currentLocationIcon}
            />
          </>
        )}
      </MapContainer>
    </div>
  );
}
