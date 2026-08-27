import { MapContainer, TileLayer, Marker, Popup } from "react-leaflet";
import { useEffect, useState } from "react";
import { LatLngExpression } from "leaflet";
import L from "leaflet";
import "leaflet/dist/leaflet.css";

/* FIX MARKER ICON FOR MOBILE */

delete (L.Icon.Default.prototype as any)._getIconUrl;

L.Icon.Default.mergeOptions({
  iconRetinaUrl:
    "https://unpkg.com/leaflet@1.7.1/dist/images/marker-icon-2x.png",
  iconUrl:
    "https://unpkg.com/leaflet@1.7.1/dist/images/marker-icon.png",
  shadowUrl:
    "https://unpkg.com/leaflet@1.7.1/dist/images/marker-shadow.png",
});

/* DISTANCE CALCULATION */

function getDistance(
  lat1: number,
  lon1: number,
  lat2: number,
  lon2: number
) {
  const R = 6371;

  const dLat = ((lat2 - lat1) * Math.PI) / 180;
  const dLon = ((lon2 - lon1) * Math.PI) / 180;

  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos((lat1 * Math.PI) / 180) *
      Math.cos((lat2 * Math.PI) / 180) *
      Math.sin(dLon / 2) *
      Math.sin(dLon / 2);

  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));

  return R * c;
}

const MapView = ({ skills }: any) => {

  const [position, setPosition] = useState<LatLngExpression | null>(null);
  const [nearbySkills, setNearbySkills] = useState<any[]>([]);

  useEffect(() => {

    if (!navigator.geolocation) {
      console.log("Geolocation not supported");
      return;
    }

    navigator.geolocation.getCurrentPosition(

      (pos) => {

        const lat = pos.coords.latitude;
        const lng = pos.coords.longitude;

        setPosition([lat, lng]);

        /* FILTER SKILLS WITHIN 5KM */

        const filtered = skills.filter((skill: any) => {

          if (!skill.lat || !skill.lng) return false;

          const distance = getDistance(lat, lng, skill.lat, skill.lng);

          return distance <= 5;

        });

        setNearbySkills(filtered);

      },

      (error) => {
        console.log("Location error:", error);
      }

    );

  }, [skills]);

  if (!position)
    return (
      <div className="text-center py-4 text-sm">
        Getting your location...
      </div>
    );

  return (

    <MapContainer
      center={position}
      zoom={13}
      scrollWheelZoom={false}
      style={{
        height: "100%",
        width: "100%",
        borderRadius: "12px"
      }}
    >

      <TileLayer
        attribution="&copy; OpenStreetMap contributors"
        url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
      />

      {/* USER LOCATION */}

      <Marker position={position}>
        <Popup>You are here 📍</Popup>
      </Marker>

      {/* NEARBY SKILL PROVIDERS */}

      {nearbySkills.map((skill: any) => (

        skill.lat && skill.lng && (

          <Marker
            key={skill.id}
            position={[skill.lat, skill.lng]}
          >

            <Popup>

              <strong>{skill.title}</strong>

              <br />

              {skill.location}

              <br />

              ₹{skill.pricePerHour}/hr

            </Popup>

          </Marker>

        )

      ))}

    </MapContainer>

  );

};

export default MapView;