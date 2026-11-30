import React, { useEffect } from 'react';
import { MapContainer, TileLayer, Marker, Popup, useMap, useMapEvents } from 'react-leaflet';
import 'leaflet/dist/leaflet.css';
import L from 'leaflet';
import { Link } from 'react-router-dom';

const FALLBACK_IMAGE = 'https://images.unsplash.com/photo-1560518883-ce09059eeffa?auto=format&fit=crop&w=400&q=80';

// Create a self-contained inline SVG map pin icon (100% reliable, zero external image requests)
const createSvgPinIcon = (color = '#0d9488', size = 32) => {
  const width = size;
  const height = Math.round(size * 1.35);

  const svgHtml = `
    <div style="
      width: ${width}px;
      height: ${height}px;
      display: flex;
      align-items: center;
      justify-content: center;
      filter: drop-shadow(0 4px 6px rgba(0, 0, 0, 0.4));
      cursor: pointer;
      transform-origin: bottom center;
    ">
      <svg viewBox="0 0 24 32" width="${width}" height="${height}" fill="none" xmlns="http://www.w3.org/2000/svg">
        <path d="M12 0C5.37258 0 0 5.37258 0 12C0 19.8 12 32 12 32C12 32 24 19.8 24 12C24 5.37258 18.6274 0 12 0Z" fill="${color}"/>
        <circle cx="12" cy="11.5" r="7.5" fill="#ffffff"/>
        <path d="M8.5 13.5V10.5L12 7.5L15.5 10.5V13.5H13V11.5H11V13.5H8.5Z" fill="${color}"/>
      </svg>
    </div>
  `;

  return L.divIcon({
    className: 'custom-map-pin',
    html: svgHtml,
    iconSize: [width, height],
    iconAnchor: [width / 2, height],
    popupAnchor: [0, -height],
  });
};

// Teal marker for listing locations
const customIcon = createSvgPinIcon('#0d9488', 34);

// Navy marker for selected location / single property
const primaryIcon = createSvgPinIcon('#1e3a5f', 38);

// Helper component to recenter map dynamically when coordinates change
const ChangeView = ({ center, zoom }) => {
  const map = useMap();
  useEffect(() => {
    if (center && center[0] && center[1]) {
      map.setView(center, zoom || map.getZoom());
    }
  }, [center, zoom, map]);
  return null;
};

// Helper component for interactive location selection in agent forms
const LocationPickerEvent = ({ onLocationSelect }) => {
  useMapEvents({
    click(e) {
      if (onLocationSelect) {
        onLocationSelect(e.latlng.lat, e.latlng.lng);
      }
    },
  });
  return null;
};

const MapComponent = ({
  properties = [],
  singleProperty = null,
  center = [30.3753, 69.3451], // Default Pakistan center
  zoom = 5,
  isPicker = false,
  pickerCoords = null,
  onLocationSelect = null,
  height = '100%',
}) => {
  let mapCenter = center;
  let mapZoom = zoom;

  if (singleProperty && singleProperty.location?.coordinates) {
    const [lng, lat] = singleProperty.location.coordinates;
    if (lat && lng) {
      mapCenter = [lat, lng];
      mapZoom = 15;
    }
  } else if (pickerCoords && pickerCoords.lat && pickerCoords.lng) {
    mapCenter = [pickerCoords.lat, pickerCoords.lng];
    mapZoom = 14;
  } else if (properties.length > 0 && properties[0].location?.coordinates) {
    const [lng, lat] = properties[0].location.coordinates;
    if (lat && lng) {
      mapCenter = [lat, lng];
      mapZoom = 6;
    }
  }

  const formatPrice = (price, listingType) => {
    if (!price && price !== 0) return 'Price on request';
    if (price >= 10000000) return `PKR ${(price / 10000000).toFixed(2)} Cr`;
    if (price >= 100000) return `PKR ${(price / 100000).toFixed(2)} Lac`;
    return `PKR ${price.toLocaleString()}`;
  };

  return (
    <div style={{ height }} className="w-full relative rounded-2xl overflow-hidden border border-slate-200 shadow-xs z-0">
      <MapContainer
        center={mapCenter}
        zoom={mapZoom}
        scrollWheelZoom={true}
        className="w-full h-full"
      >
        <ChangeView center={mapCenter} zoom={mapZoom} />

        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />

        {/* Picker Mode for adding/editing property */}
        {isPicker && (
          <>
            <LocationPickerEvent onLocationSelect={onLocationSelect} />
            {pickerCoords && pickerCoords.lat && pickerCoords.lng && (
              <Marker position={[pickerCoords.lat, pickerCoords.lng]} icon={primaryIcon}>
                <Popup>
                  <div className="p-2 text-center">
                    <p className="font-bold text-xs text-slate-800">Selected Location</p>
                    <p className="text-[11px] text-teal-600 mt-0.5">
                      {pickerCoords.lat.toFixed(4)}, {pickerCoords.lng.toFixed(4)}
                    </p>
                  </div>
                </Popup>
              </Marker>
            )}
          </>
        )}

        {/* Single Property Mode */}
        {singleProperty && singleProperty.location?.coordinates && (
          <Marker
            position={[
              singleProperty.location.coordinates[1],
              singleProperty.location.coordinates[0],
            ]}
            icon={primaryIcon}
          >
            <Popup>
              <div className="w-48 overflow-hidden rounded-lg font-sans">
                <img
                  src={
                    singleProperty.images && singleProperty.images.length > 0
                      ? singleProperty.images[0].url
                      : FALLBACK_IMAGE
                  }
                  onError={(e) => {
                    e.target.src = FALLBACK_IMAGE;
                  }}
                  alt={singleProperty.title}
                  className="w-full h-24 object-cover rounded-t-md mb-2"
                />
                <div className="px-1">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-teal-700 bg-teal-50 px-1.5 py-0.5 rounded">
                    For {singleProperty.listingType}
                  </span>
                  <h4 className="font-bold text-xs text-slate-900 mt-1 line-clamp-1">
                    {singleProperty.title}
                  </h4>
                  <p className="text-slate-900 font-extrabold text-xs mt-0.5">
                    {formatPrice(singleProperty.price, singleProperty.listingType)}
                  </p>
                  <p className="text-[11px] text-slate-500 line-clamp-1 mt-0.5">
                    {singleProperty.address || singleProperty.city}
                  </p>
                </div>
              </div>
            </Popup>
          </Marker>
        )}

        {/* Multi Properties Mode */}
        {!isPicker &&
          !singleProperty &&
          properties.map((prop) => {
            const coords = prop.location?.coordinates;
            if (!coords || coords.length < 2 || !coords[1] || !coords[0]) return null;
            const lat = coords[1];
            const lng = coords[0];

            const image =
              prop.images && prop.images.length > 0 && prop.images[0].url
                ? prop.images[0].url
                : FALLBACK_IMAGE;

            return (
              <Marker key={prop._id} position={[lat, lng]} icon={customIcon}>
                <Popup className="property-map-popup">
                  <div className="w-52 overflow-hidden rounded-xl font-sans">
                    <div className="relative aspect-16/10 w-full overflow-hidden bg-slate-100 rounded-t-lg">
                      <img
                        src={image}
                        onError={(e) => {
                          e.target.src = FALLBACK_IMAGE;
                        }}
                        alt={prop.title}
                        className="w-full h-full object-cover"
                        loading="lazy"
                      />
                      <span className="absolute top-2 left-2 px-2 py-0.5 rounded text-[9px] font-bold uppercase tracking-wider bg-[#0d9488] text-white shadow-xs">
                        For {prop.listingType}
                      </span>
                    </div>

                    <div className="p-2.5">
                      <h4 className="font-bold text-xs text-slate-900 line-clamp-1">
                        {prop.title}
                      </h4>
                      <p className="text-[#1e3a5f] font-extrabold text-sm mt-1">
                        {formatPrice(prop.price, prop.listingType)}
                      </p>
                      <p className="text-[11px] text-slate-500 line-clamp-1 mt-0.5">
                        {prop.city} • {prop.bedrooms ? `${prop.bedrooms} Beds • ` : ''}{prop.area ? `${prop.area} sqft` : ''}
                      </p>
                      <Link
                        to={`/properties/${prop._id}`}
                        className="mt-2.5 block w-full text-center bg-[#1e3a5f] hover:bg-[#12263f] text-white text-xs font-semibold py-1.5 rounded-lg transition"
                      >
                        View Details
                      </Link>
                    </div>
                  </div>
                </Popup>
              </Marker>
            );
          })}
      </MapContainer>
    </div>
  );
};

export default MapComponent;
