import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';

const HomePage = () => {
    const [showLogin, setShowLogin] = useState(false);
    const [showRegister, setShowRegister] = useState(false);
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [name, setName] = useState('');
    const [error, setError] = useState('');
    const [successMsg, setSuccessMsg] = useState('');
    const navigate = useNavigate();

    const API_URL = 'http://localhost:5000';

    const handleLogin = async (e) => {
        e.preventDefault();
        setError('');
        try {
            const res = await fetch(`${API_URL}/api/auth/login`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ email, password })
            });
            const data = await res.json();
            if (data.success) {
                localStorage.setItem('token', data.token);
                localStorage.setItem('user', JSON.stringify(data.user));
                if (data.user.role === 'admin') navigate('/admin');
                else if (data.user.role === 'owner') navigate('/owner');
                else navigate('/dashboard');
            } else {
                setError(data.error || 'Invalid email or password');
            }
        } catch (err) {
            setError('Unable to connect to server. Make sure backend is running on port 5000');
        }
    };

    const handleRegister = async (e) => {
        e.preventDefault();
        setError('');
        setSuccessMsg('');
        try {
            const res = await fetch(`${API_URL}/api/auth/register`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ email, password, name })
            });
            const data = await res.json();
            if (data.success) {
                setSuccessMsg('Account created successfully! Please login.');
                setEmail('');
                setPassword('');
                setName('');
                setShowRegister(false);
                setShowLogin(true);
            } else {
                setError(data.error || 'Registration failed');
            }
        } catch (err) {
            setError('Unable to connect to server');
        }
    };

    const uttarakhandCities = [
        'Dehradun', 'Rishikesh', 'Haridwar', 'Roorkee', 'Mussoorie',
        'Nainital', 'Almora', 'Pithoragarh', 'Rudrapur', 'Haldwani',
        'Kashipur', 'Kotdwar', 'Tehri', 'Uttarkashi', 'Champawat'
    ];

    return (
        <div className="min-h-screen bg-white">
            {/* Hero Section */}
            <div className="bg-gradient-to-br from-green-50 to-white py-16">
                <div className="container mx-auto px-4 text-center">
                    <div className="text-6xl mb-4">⚡</div>
                    <h1 className="text-5xl font-bold text-gray-800 mb-3">E-VISION</h1>
                    <p className="text-xl text-gray-600 mb-6">Uttarakhand's Smart EV Charging Network</p>
                    <div className="flex flex-wrap gap-2 justify-center mb-8">
                        {uttarakhandCities.map(city => (
                            <span key={city} className="px-3 py-1 bg-green-100 rounded-full text-sm text-green-700">📍 {city}</span>
                        ))}
                    </div>
                    <div className="flex gap-4 justify-center">
                        <button onClick={() => setShowLogin(true)} className="px-8 py-3 bg-green-600 text-white font-semibold rounded-lg hover:bg-green-700">Login</button>
                        <button onClick={() => setShowRegister(true)} className="px-8 py-3 border-2 border-green-600 text-green-600 font-semibold rounded-lg hover:bg-green-50">Register</button>
                    </div>
                </div>
            </div>

            {/* Quote Section */}
            <div className="bg-green-600 py-12">
                <div className="container mx-auto px-4 text-center">
                    <p className="text-white text-2xl italic">"The future of mobility is electric. Charge smarter, not harder."</p>
                    <p className="text-green-200 mt-3">— E-Vision Team</p>
                </div>
            </div>

            {/* Login Modal */}
            {showLogin && (
                <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50" onClick={() => setShowLogin(false)}>
                    <div className="bg-white rounded-2xl p-8 w-96" onClick={e => e.stopPropagation()}>
                        <h2 className="text-2xl font-bold mb-4 text-center text-gray-800">Welcome Back</h2>
                        <form onSubmit={handleLogin}>
                            <input 
                                type="email" 
                                placeholder="Email Address" 
                                className="w-full p-3 mb-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500" 
                                value={email} 
                                onChange={e => setEmail(e.target.value)} 
                                required 
                            />
                            <input 
                                type="password" 
                                placeholder="Password" 
                                className="w-full p-3 mb-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500" 
                                value={password} 
                                onChange={e => setPassword(e.target.value)} 
                                required 
                            />
                            {error && <p className="text-red-500 text-sm mb-3">{error}</p>}
                            <button type="submit" className="w-full p-3 bg-green-600 text-white rounded-lg font-semibold hover:bg-green-700">Login</button>
                        </form>
                        <p className="text-center text-gray-500 text-sm mt-4">
                            Don't have an account?{' '}
                            <button onClick={() => { setShowLogin(false); setShowRegister(true); }} className="text-green-600 hover:underline">Register here</button>
                        </p>
                    </div>
                </div>
            )}

            {/* Register Modal */}
            {showRegister && (
                <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50" onClick={() => setShowRegister(false)}>
                    <div className="bg-white rounded-2xl p-8 w-96" onClick={e => e.stopPropagation()}>
                        <h2 className="text-2xl font-bold mb-4 text-center text-gray-800">Create Account</h2>
                        <form onSubmit={handleRegister}>
                            <input 
                                type="text" 
                                placeholder="Full Name" 
                                className="w-full p-3 mb-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500" 
                                value={name} 
                                onChange={e => setName(e.target.value)} 
                                required 
                            />
                            <input 
                                type="email" 
                                placeholder="Email Address" 
                                className="w-full p-3 mb-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500" 
                                value={email} 
                                onChange={e => setEmail(e.target.value)} 
                                required 
                            />
                            <input 
                                type="password" 
                                placeholder="Password" 
                                className="w-full p-3 mb-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500" 
                                value={password} 
                                onChange={e => setPassword(e.target.value)} 
                                required 
                            />
                            {error && <p className="text-red-500 text-sm mb-3">{error}</p>}
                            {successMsg && <p className="text-green-600 text-sm mb-3">{successMsg}</p>}
                            <button type="submit" className="w-full p-3 bg-green-600 text-white rounded-lg font-semibold hover:bg-green-700">Create Account</button>
                        </form>
                        <p className="text-center text-gray-500 text-sm mt-4">
                            Already have an account?{' '}
                            <button onClick={() => { setShowRegister(false); setShowLogin(true); }} className="text-green-600 hover:underline">Login here</button>
                        </p>
                    </div>
                </div>
            )}
        </div>
    );
};

export default HomePage;