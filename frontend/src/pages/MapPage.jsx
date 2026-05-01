import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { MapContainer, TileLayer, Marker, Popup, useMap } from 'react-leaflet';
import MarkerClusterGroup from 'react-leaflet-cluster';
import { Icon } from 'leaflet';
import { complaintsAPI } from '../services/api';

const STATUS_COLORS = { pending: '#F59E0B', in_progress: '#3B82F6', resolved: '#10B981', escalated: '#EF4444' };
const DUMMY_MAP = [
  { id: 'm1', complaint_id: 'CFC-M1', title: 'Pothole on Main St', status: 'in_progress', latitude: 22.7196, longitude: 75.8577 },
  { id: 'm2', complaint_id: 'CFC-M2', title: 'Water Leak', status: 'pending', latitude: 22.7210, longitude: 75.8600 },
  { id: 'm3', complaint_id: 'CFC-M3', title: 'Garbage Dump', status: 'resolved', latitude: 22.7150, longitude: 75.8500 },
];

const createIcon = (color) => new Icon({
  iconUrl: `data:image/svg+xml;base64,${btoa(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="${color}" stroke="white" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"></path><circle cx="12" cy="10" r="3" fill="white"></circle></svg>`)}`,
  iconSize: [32, 32], iconAnchor: [16, 32], popupAnchor: [0, -32]
});

function MapEffect({ center }) {
  const map = useMap();
  useEffect(() => { if (center) map.flyTo(center, 13); }, [center, map]);
  return null;
}

export default function MapPage() {
  const navigate = useNavigate();
  const [complaints, setComplaints] = useState(DUMMY_MAP);
  const [status, setStatus] = useState('');
  const [center, setCenter] = useState([22.7196, 75.8577]);

  useEffect(() => {
    const load = async () => {
      try { const { data } = await complaintsAPI.getMapComplaints(status ? { status } : {}); if (data?.length) setComplaints(data); } catch { setComplaints(status ? DUMMY_MAP.filter(c => c.status === status) : DUMMY_MAP); }
    };
    load();
  }, [status]);

  useEffect(() => {
    navigator.geolocation.getCurrentPosition((pos) => setCenter([pos.coords.latitude, pos.coords.longitude]), () => {}, { enableHighAccuracy: true });
  }, []);

  return (
    <div className="flex flex-col h-[calc(100vh-8rem)]">
      <header className="mb-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4 animate-slide-up">
        <h2 className="text-3xl font-bold text-white tracking-tight">Live Map</h2>
        <div className="glass-panel p-1.5 rounded-xl inline-flex gap-1">
          {[{ id: '', label: 'All' }, { id: 'pending', label: 'Pending' }, { id: 'in_progress', label: 'In Progress' }, { id: 'resolved', label: 'Resolved' }, { id: 'escalated', label: 'Escalated' }].map((s) => (
            <button key={s.id} onClick={() => setStatus(s.id)} className={`px-4 py-1.5 rounded-lg text-sm font-bold transition-all ${status === s.id ? 'bg-primary text-white shadow-glow-primary' : 'text-slate-400 hover:text-white hover:bg-white/5'}`}>{s.label}</button>
          ))}
        </div>
      </header>

      <div className="flex-1 relative rounded-3xl overflow-hidden shadow-2xl border border-white/10 animate-slide-up" style={{ animationDelay: '0.1s' }}>
        <MapContainer center={center} zoom={13} className="w-full h-full z-0">
          <TileLayer url="https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png" attribution="&copy; OpenStreetMap &copy; CARTO" />
          <MapEffect center={center} />
          <MarkerClusterGroup chunkedLoading maxClusterRadius={40}>
            {complaints.filter(c => c.latitude && c.longitude).map((c) => (
              <Marker key={c.id} position={[c.latitude, c.longitude]} icon={createIcon(STATUS_COLORS[c.status] || '#94a3b8')}>
                <Popup>
                  <div className="p-1">
                    <p className="font-bold text-white text-sm mb-1">{c.title}</p>
                    <p className="text-xs text-slate-400 mb-2 font-mono">{c.complaint_id}</p>
                    <span className="inline-block px-2 py-0.5 rounded bg-white/10 text-[10px] uppercase font-bold tracking-wider text-slate-300 mb-3">{c.status?.replace('_', ' ')}</span>
                    <button onClick={() => navigate(`/complaints/${c.id}`)} className="block w-full py-1.5 bg-primary/20 text-primary border border-primary/30 rounded font-semibold text-xs text-center hover:bg-primary/40 transition-colors">View Details</button>
                  </div>
                </Popup>
              </Marker>
            ))}
          </MarkerClusterGroup>
        </MapContainer>

        <div className="absolute bottom-6 right-6 z-[400] glass-panel p-4 rounded-2xl flex flex-col gap-2">
          <p className="text-xs font-bold uppercase tracking-widest text-slate-400 mb-1 border-b border-white/10 pb-2">Legend</p>
          {Object.entries(STATUS_COLORS).map(([k, color]) => (
            <div key={k} className="flex items-center gap-2">
              <span className="w-3 h-3 rounded-full shadow-[0_0_8px_currentColor]" style={{ backgroundColor: color, color: color }} />
              <span className="text-xs font-medium text-slate-200 capitalize">{k.replace('_', ' ')}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
