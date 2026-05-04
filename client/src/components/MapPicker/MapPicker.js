import { useEffect, useState } from 'react';
import { MapContainer, TileLayer, Marker, useMapEvents } from 'react-leaflet';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';

// Fix default marker icons broken by webpack
delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
    iconRetinaUrl: require('leaflet/dist/images/marker-icon-2x.png'),
    iconUrl: require('leaflet/dist/images/marker-icon.png'),
    shadowUrl: require('leaflet/dist/images/marker-shadow.png'),
});

function ClickHandler({ onPick }) {
    useMapEvents({
        click(e) {
            onPick(e.latlng.lat, e.latlng.lng);
        }
    });
    return null;
}

function MapPicker({ onLocationSelect }) {
    const [marker, setMarker] = useState(null)
    const [address, setAddress] = useState('')
    const [loading, setLoading] = useState(false)

    const handlePick = async (lat, lng) => {
        setMarker({ lat, lng })
        setLoading(true)
        setAddress('')
        try {
            const res = await fetch(
                `https://nominatim.openstreetmap.org/reverse?lat=${lat}&lon=${lng}&format=json`,
                { headers: { 'Accept-Language': 'en' } }
            )
            const data = await res.json()
            const place = data.display_name || `${lat.toFixed(5)}, ${lng.toFixed(5)}`
            setAddress(place)
        } catch {
            setAddress(`${lat.toFixed(5)}, ${lng.toFixed(5)}`)
        } finally {
            setLoading(false)
        }
    }

    const handleConfirm = () => {
        if (address) onLocationSelect(address)
    }

    return (
        <div>
            <p className="text-muted small mb-2">
                Click anywhere on the map to set the job location.
            </p>
            <div style={{ height: '300px', borderRadius: '8px', overflow: 'hidden', border: '1px solid #dee2e6' }}>
                <MapContainer
                    center={[23.8103, 90.4125]}
                    zoom={12}
                    style={{ height: '100%', width: '100%' }}>
                    <TileLayer
                        url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                        attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
                    />
                    <ClickHandler onPick={handlePick} />
                    {marker && <Marker position={[marker.lat, marker.lng]} />}
                </MapContainer>
            </div>

            {loading && <p className="text-muted small mt-2">Getting address...</p>}

            {address && !loading && (
                <div className="mt-2 p-2 bg-light rounded border d-flex justify-content-between align-items-center gap-2">
                    <span className="small text-truncate">{address}</span>
                    <button
                        type="button"
                        className="btn btn-success btn-sm flex-shrink-0"
                        onClick={handleConfirm}>
                        Use this location
                    </button>
                </div>
            )}
        </div>
    )
}

export default MapPicker;
