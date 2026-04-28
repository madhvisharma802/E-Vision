import React from 'react';
import { MapContainer, TileLayer, Marker, Popup } from 'react-leaflet';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';

delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
    iconRetinaUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon-2x.png',
    iconUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon.png',
    shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-shadow.png',
});

const greenIcon = new L.Icon({
    iconUrl: 'https://raw.githubusercontent.com/pointhi/leaflet-color-markers/master/img/marker-icon-2x-green.png',
    shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/0.7.7/images/marker-shadow.png',
    iconSize: [25, 41],
    iconAnchor: [12, 41],
    popupAnchor: [1, -34],
});

const StationMap = ({ stations, center, zoom = 10 }) => {
    return (
        <MapContainer center={center} zoom={zoom} style={{ height: '400px', width: '100%', borderRadius: '12px' }} className="z-0">
            <TileLayer 
                url="https://{s}.basemaps.cartocdn.com/light_all/{z}/{x}/{y}{r}.png"
                attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
            />
            {stations.map((station) => (
                <Marker key={station.id} position={[station.lat, station.lng]} icon={greenIcon}>
                    <Popup>
                        <div className="p-2 min-w-[180px]">
                            <div className="font-bold text-green-700">⚡ {station.name}</div>
                            <div className="text-sm text-gray-600">📍 {station.city}</div>
                            <div className="text-sm">💰 ₹{station.price}/kWh</div>
                            <div className="text-sm">⭐ {station.rating}/5</div>
                            <div className="text-sm">🔌 {station.available}/{station.slots} slots</div>
                        </div>
                    </Popup>
                </Marker>
            ))}
        </MapContainer>
    );
};

export default StationMap;