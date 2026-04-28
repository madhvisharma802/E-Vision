import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';

const OwnerDashboard = () => {
    const [user, setUser] = useState(null);
    const [stations, setStations] = useState([]);
    const navigate = useNavigate();

    useEffect(() => {
        const userData = localStorage.getItem('user');
        if (!userData) navigate('/');
        setUser(JSON.parse(userData));
        fetchStations();
    }, []);

    const fetchStations = async () => {
        const token = localStorage.getItem('token');
        const res = await fetch('http://localhost:5000/api/owner/stations', { headers: { 'Authorization': `Bearer ${token}` } });
        setStations(await res.json());
    };

    return (
        <div>
            <nav className="bg-gray-900 p-4 flex justify-between"><div className="text-xl font-bold text-green-400">🏪 E-VISION OWNER</div><button onClick={() => { localStorage.clear(); navigate('/'); }} className="bg-red-500/20 text-red-400 px-4 py-2 rounded">Logout</button></nav>
            <div className="p-6"><h2 className="text-2xl font-bold mb-4">My Stations</h2>
            <div className="grid md:grid-cols-2 gap-4">{stations.map(s => <div key={s.id} className="bg-gray-800 rounded-xl p-4"><h3 className="font-bold">{s.name}</h3><p>📍 {s.city} | {s.address}</p><p>💰 ₹{s.price}/kWh | ⭐ {s.rating}/5</p><p>🔌 {s.available}/{s.slots} slots available</p></div>)}</div></div>
        </div>
    );
};
export default OwnerDashboard;