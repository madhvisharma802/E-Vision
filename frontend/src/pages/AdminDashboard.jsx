import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';

const AdminDashboard = () => {
    const [user, setUser] = useState(null);
    const [stations, setStations] = useState([]);
    const [users, setUsers] = useState([]);
    const navigate = useNavigate();

    useEffect(() => {
        const userData = localStorage.getItem('user');
        if (!userData || JSON.parse(userData).role !== 'admin') navigate('/');
        setUser(JSON.parse(userData));
        fetchStations();
        fetchUsers();
    }, []);

    const fetchStations = async () => {
        const res = await fetch('http://localhost:5000/api/user/stations');
        setStations(await res.json());
    };
    const fetchUsers = async () => {
        const token = localStorage.getItem('token');
        const res = await fetch('http://localhost:5000/api/admin/users', { headers: { 'Authorization': `Bearer ${token}` } });
        setUsers(await res.json());
    };
    const deleteStation = async (id) => {
        if (confirm('Delete this station?')) {
            const token = localStorage.getItem('token');
            await fetch(`http://localhost:5000/api/admin/stations/${id}`, { method: 'DELETE', headers: { 'Authorization': `Bearer ${token}` } });
            fetchStations();
        }
    };

    return (
        <div>
            <nav className="bg-gray-900 p-4 flex justify-between"><div className="text-xl font-bold text-green-400">👑 E-VISION ADMIN</div><button onClick={() => { localStorage.clear(); navigate('/'); }} className="bg-red-500/20 text-red-400 px-4 py-2 rounded">Logout</button></nav>
            <div className="p-6"><h2 className="text-2xl font-bold mb-4">Dashboard</h2>
            <div className="grid md:grid-cols-2 gap-6"><div className="bg-gray-800 rounded-xl p-6"><h3 className="text-xl font-bold mb-3">📊 Stations ({stations.length})</h3><div className="space-y-2 max-h-96 overflow-y-auto">{stations.map(s => <div key={s.id} className="flex justify-between items-center p-2 bg-gray-700 rounded"><div><strong>{s.name}</strong><br/><span className="text-sm text-gray-400">{s.city} | ₹{s.price}/kWh</span></div><button onClick={() => deleteStation(s.id)} className="bg-red-500/20 text-red-400 px-3 py-1 rounded text-sm">Delete</button></div>)}</div></div>
            <div className="bg-gray-800 rounded-xl p-6"><h3 className="text-xl font-bold mb-3">👥 Users ({users.length})</h3><div className="space-y-2">{users.map(u => <div key={u.id} className="p-2 bg-gray-700 rounded"><strong>{u.name}</strong><br/><span className="text-sm text-gray-400">{u.email} | {u.role}</span></div>)}</div></div></div></div>
        </div>
    );
};
export default AdminDashboard;