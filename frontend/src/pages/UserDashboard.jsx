import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import StationMap from '../components/Map';

const UserDashboard = () => {
    const [user, setUser] = useState(null);
    const [stations, setStations] = useState([]);
    const [filteredStations, setFilteredStations] = useState([]);
    const [cities, setCities] = useState([]);
    const [selectedCity, setSelectedCity] = useState('all');
    const [vehicleType, setVehicleType] = useState('car');
    const [battery, setBattery] = useState(80);
    const [nearbyStations, setNearbyStations] = useState([]);
    const [loading, setLoading] = useState(false);
    const [bookings, setBookings] = useState([]);
    const [reviews, setReviews] = useState([]);
    const [showReviewModal, setShowReviewModal] = useState(false);
    const [selectedStation, setSelectedStation] = useState(null);
    const [rating, setRating] = useState(5);
    const [comment, setComment] = useState('');
    const [activeTab, setActiveTab] = useState('stations');
    const [bookingSuccess, setBookingSuccess] = useState(null);
    const [queueStatus, setQueueStatus] = useState({});
    const [showQueueModal, setShowQueueModal] = useState(false);
    const [queueInfo, setQueueInfo] = useState(null);
    const [myQueueStatus, setMyQueueStatus] = useState({});
    const navigate = useNavigate();

    // Vehicle ranges
    const ranges = { car: 4.5, scooter: 3.5, bus: 2.0 };

    // Fetch all data on load
    useEffect(() => {
        const userData = localStorage.getItem('user');
        if (!userData) {
            navigate('/');
            return;
        }
        setUser(JSON.parse(userData));
        fetchAllStations();
        fetchCities();
        fetchBookings();
        fetchReviews();
    }, []);

    // Fetch ALL stations
    const fetchAllStations = async () => {
        try {
            const res = await fetch('http://localhost:5000/api/user/stations?city=all');
            const data = await res.json();
            setStations(data);
            setFilteredStations(data);
            data.forEach(station => {
                fetchQueueStatus(station.id);
                fetchMyQueueStatus(station.id);
            });
        } catch (error) {
            console.error('Error fetching stations:', error);
        }
    };

    // Fetch cities list
    const fetchCities = async () => {
        try {
            const res = await fetch('http://localhost:5000/api/user/cities');
            const data = await res.json();
            setCities(data);
        } catch (error) {
            console.error('Error fetching cities:', error);
        }
    };

    // Fetch user bookings
    const fetchBookings = async () => {
        try {
            const token = localStorage.getItem('token');
            const res = await fetch('http://localhost:5000/api/user/bookings', {
                headers: { 'Authorization': `Bearer ${token}` }
            });
            const data = await res.json();
            setBookings(data);
        } catch (error) {
            console.error('Error fetching bookings:', error);
        }
    };

    // Fetch reviews
    const fetchReviews = async () => {
        try {
            const res = await fetch('http://localhost:5000/api/reviews');
            const data = await res.json();
            setReviews(data);
        } catch (error) {
            console.error('Error fetching reviews:', error);
        }
    };

    // Fetch queue status for a station
    const fetchQueueStatus = async (stationId) => {
        try {
            const res = await fetch(`http://localhost:5000/api/queue/status/${stationId}`);
            const data = await res.json();
            setQueueStatus(prev => ({ ...prev, [stationId]: data }));
        } catch (error) {
            console.error('Error fetching queue:', error);
        }
    };

    // Fetch my queue status for a station
    const fetchMyQueueStatus = async (stationId) => {
        const token = localStorage.getItem('token');
        try {
            const res = await fetch(`http://localhost:5000/api/queue/my-status/${stationId}`, {
                headers: { 'Authorization': `Bearer ${token}` }
            });
            const data = await res.json();
            setMyQueueStatus(prev => ({ ...prev, [stationId]: data }));
        } catch (error) {
            console.error('Error fetching my queue status:', error);
        }
    };

    // Filter stations when city changes
    useEffect(() => {
        if (selectedCity === 'all') {
            setFilteredStations(stations);
        } else {
            const filtered = stations.filter(s => s.city === selectedCity);
            setFilteredStations(filtered);
        }
    }, [selectedCity, stations]);

    // Find nearby stations using geolocation
    const findNearbyStations = async () => {
        setLoading(true);
        try {
            const position = await new Promise((resolve, reject) => {
                navigator.geolocation.getCurrentPosition(resolve, reject);
            });
            const { latitude, longitude } = position.coords;
            const res = await fetch(`http://localhost:5000/api/user/stations/nearby?lat=${latitude}&lng=${longitude}&vehicleType=${vehicleType}&battery=${battery}`);
            const data = await res.json();
            setNearbyStations(data.stations || []);
        } catch (error) {
            alert('Please enable location access to find nearby stations');
        }
        setLoading(false);
    };

    // Book a station slot
    const bookStation = async (stationId, stationName, price) => {
        const token = localStorage.getItem('token');
        const today = new Date().toISOString().split('T')[0];
        try {
            const res = await fetch('http://localhost:5000/api/user/bookings', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${token}`
                },
                body: JSON.stringify({ stationId, date: today, time: '10:00', vehicleType })
            });
            const data = await res.json();
            if (data.success) {
                setBookingSuccess({ stationName, message: `✅ Booked at ${stationName}!` });
                setTimeout(() => setBookingSuccess(null), 3000);
                fetchBookings();
                fetchAllStations();
            } else if (data.error === 'Station is full. Please join queue.') {
                alert('Station is full! Please join waiting queue.');
            } else {
                alert('Booking failed');
            }
        } catch (error) {
            alert('Booking failed');
        }
    };

    // Join waiting queue
    const joinQueue = async (stationId, stationName) => {
        const token = localStorage.getItem('token');
        try {
            const res = await fetch('http://localhost:5000/api/queue/join', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${token}`
                },
                body: JSON.stringify({ stationId, vehicleType })
            });
            const data = await res.json();
            if (data.success) {
                setQueueInfo({
                    stationName,
                    position: data.position,
                    estimatedWaitMinutes: data.estimatedWaitMinutes,
                    queueLength: data.queueLength
                });
                setShowQueueModal(true);
                fetchAllStations();
                fetchQueueStatus(stationId);
                fetchMyQueueStatus(stationId);
            } else if (data.error === 'Already in queue') {
                alert('You are already in this queue!');
            } else {
                alert('Failed to join queue');
            }
        } catch (error) {
            alert('Failed to join queue');
        }
    };

    // Cancel booking
    const cancelBooking = async (bookingId) => {
        const token = localStorage.getItem('token');
        try {
            await fetch(`http://localhost:5000/api/user/booking/${bookingId}`, {
                method: 'DELETE',
                headers: { 'Authorization': `Bearer ${token}` }
            });
            alert('Booking cancelled');
            fetchBookings();
            fetchAllStations();
        } catch (error) {
            alert('Failed to cancel booking');
        }
    };

    // Leave queue
    const leaveQueue = async (stationId) => {
        const token = localStorage.getItem('token');
        try {
            await fetch(`http://localhost:5000/api/queue/leave/${stationId}`, {
                method: 'DELETE',
                headers: { 'Authorization': `Bearer ${token}` }
            });
            alert('Removed from queue');
            fetchAllStations();
            fetchQueueStatus(stationId);
            fetchMyQueueStatus(stationId);
        } catch (error) {
            alert('Failed to leave queue');
        }
    };

    // Submit review
    const submitReview = async () => {
        const token = localStorage.getItem('token');
        try {
            await fetch('http://localhost:5000/api/reviews', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${token}`
                },
                body: JSON.stringify({ stationId: selectedStation.id, rating, comment })
            });
            setShowReviewModal(false);
            setRating(5);
            setComment('');
            fetchReviews();
            alert('Review submitted!');
        } catch (error) {
            alert('Failed to submit review');
        }
    };

    // Helper functions for UI
    const getWaitTimeText = (available, total) => {
        const percentage = (available / total) * 100;
        if (available === 0) return '🔥 Full - Join Queue';
        if (percentage <= 30) return '🟡 Busy - 15-20 min wait';
        if (percentage <= 60) return '🟢 Moderate - 5-10 min wait';
        return '✅ Available - No wait';
    };

    const getCrowdColor = (available, total) => {
        const percentage = (available / total) * 100;
        if (available === 0) return 'text-red-500';
        if (percentage <= 30) return 'text-yellow-500';
        return 'text-green-500';
    };

    // Decide which stations to display
    const displayStations = nearbyStations.length > 0 ? nearbyStations : filteredStations;

    return (
        <div className="min-h-screen bg-gray-50">
            {/* Success Toast */}
            {bookingSuccess && (
                <div className="fixed top-20 right-4 bg-green-500 text-white px-6 py-3 rounded-lg shadow-lg z-50 animate-pulse">
                    {bookingSuccess.message}
                </div>
            )}

            {/* Queue Modal */}
            {showQueueModal && queueInfo && (
                <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50" onClick={() => setShowQueueModal(false)}>
                    <div className="bg-white rounded-2xl p-6 w-96" onClick={e => e.stopPropagation()}>
                        <div className="text-center">
                            <div className="text-5xl mb-3">🚶</div>
                            <h3 className="text-xl font-bold text-gray-800 mb-2">Added to Queue</h3>
                            <p className="text-gray-600">You've joined the queue at <strong>{queueInfo.stationName}</strong></p>
                            <div className="mt-4 p-4 bg-orange-50 rounded-lg">
                                <p className="text-2xl font-bold text-orange-600">Position #{queueInfo.position}</p>
                                <p className="text-sm text-gray-500 mt-1">Total in queue: {queueInfo.queueLength}</p>
                                <p className="text-sm text-gray-500">Estimated wait: ~{queueInfo.estimatedWaitMinutes} minutes</p>
                            </div>
                            <p className="text-sm text-gray-500 mt-3">We'll notify you when it's your turn!</p>
                            <button 
                                onClick={() => setShowQueueModal(false)} 
                                className="mt-4 w-full p-2 bg-green-600 text-white rounded-lg font-semibold"
                            >
                                Got it
                            </button>
                        </div>
                    </div>
                </div>
            )}

            {/* Navbar */}
            <nav className="bg-white shadow-md p-4 flex justify-between items-center sticky top-0 z-10">
                <div className="text-xl font-bold text-green-600">⚡ E-VISION</div>
                <div className="flex gap-4 items-center">
                    <span className="text-gray-700">👋 {user?.name || 'User'}</span>
                    <button 
                        onClick={() => { localStorage.clear(); navigate('/'); }} 
                        className="bg-red-500 text-white px-4 py-2 rounded-lg hover:bg-red-600 transition"
                    >
                        Logout
                    </button>
                </div>
            </nav>

            {/* Tabs */}
            <div className="flex gap-2 p-4 border-b border-gray-200 bg-white sticky top-16 z-10">
                <button 
                    className={`px-6 py-2 rounded-lg transition ${activeTab === 'stations' ? 'bg-green-600 text-white' : 'bg-gray-100 text-gray-700 hover:bg-gray-200'}`} 
                    onClick={() => setActiveTab('stations')}
                >
                    🔍 Find Stations
                </button>
                <button 
                    className={`px-6 py-2 rounded-lg transition ${activeTab === 'bookings' ? 'bg-green-600 text-white' : 'bg-gray-100 text-gray-700 hover:bg-gray-200'}`} 
                    onClick={() => setActiveTab('bookings')}
                >
                    📋 My Bookings ({bookings.filter(b => b.status === 'active').length})
                </button>
                <button 
                    className={`px-6 py-2 rounded-lg transition ${activeTab === 'reviews' ? 'bg-green-600 text-white' : 'bg-gray-100 text-gray-700 hover:bg-gray-200'}`} 
                    onClick={() => setActiveTab('reviews')}
                >
                    ⭐ Reviews ({reviews.length})
                </button>
            </div>

            <div className="p-6">
                {/* Stations Tab */}
                {activeTab === 'stations' && (
                    <div className="grid lg:grid-cols-3 gap-6">
                        {/* Filters Panel */}
                        <div className="bg-white rounded-xl p-6 shadow-md">
                            <h3 className="text-xl font-bold text-gray-800 mb-4">🔍 Search Filters</h3>
                            
                            <div className="mb-4">
                                <label className="block text-gray-700 font-medium mb-2">📍 Select City</label>
                                <select 
                                    className="w-full p-3 border border-gray-300 rounded-lg bg-white text-gray-800 focus:outline-none focus:ring-2 focus:ring-green-500"
                                    value={selectedCity} 
                                    onChange={e => setSelectedCity(e.target.value)}
                                >
                                    <option value="all">🌍 All Cities ({stations.length} stations)</option>
                                    {cities.map(c => (
                                        <option key={c} value={c}>📍 {c}</option>
                                    ))}
                                </select>
                            </div>
                            
                            <div className="mb-4">
                                <label className="block text-gray-700 font-medium mb-2">🚗 Vehicle Type</label>
                                <select 
                                    className="w-full p-3 border border-gray-300 rounded-lg bg-white text-gray-800 focus:outline-none focus:ring-2 focus:ring-green-500"
                                    value={vehicleType} 
                                    onChange={e => setVehicleType(e.target.value)}
                                >
                                    <option value="car">🚗 Car (4.5 km per %)</option>
                                    <option value="scooter">🛵 Scooter (3.5 km per %)</option>
                                    <option value="bus">🚌 Bus (2 km per %)</option>
                                </select>
                            </div>
                            
                            <div className="mb-4">
                                <label className="block text-gray-700 font-medium mb-2">🔋 Battery Level: {battery}%</label>
                                <input 
                                    type="range" 
                                    min="0" 
                                    max="100" 
                                    value={battery} 
                                    onChange={e => setBattery(parseInt(e.target.value))} 
                                    className="w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer accent-green-600"
                                />
                                <div className="flex justify-between text-xs text-gray-500 mt-1">
                                    <span>0%</span>
                                    <span>25%</span>
                                    <span>50%</span>
                                    <span>75%</span>
                                    <span>100%</span>
                                </div>
                            </div>
                            
                            <div className="mb-4 p-3 bg-green-50 rounded-lg">
                                <p className="text-green-700 font-semibold">⚡ Estimated Range: {(battery * ranges[vehicleType]).toFixed(0)} km</p>
                            </div>
                            
                            <button 
                                onClick={findNearbyStations} 
                                className="w-full p-3 bg-green-600 text-white rounded-lg font-semibold hover:bg-green-700 transition flex items-center justify-center gap-2"
                                disabled={loading}
                            >
                                {loading ? '📍 Finding...' : '📍 Find Nearby Stations'}
                            </button>
                        </div>

                        {/* Map Panel */}
                        <div className="lg:col-span-2">
                            <div className="bg-white rounded-xl p-4 shadow-md">
                                <h3 className="text-lg font-semibold text-gray-800 mb-3">🗺️ Station Map</h3>
                                <StationMap stations={displayStations} center={[30.3165, 78.0322]} />
                                <p className="text-xs text-gray-400 mt-2 text-center">📍 Green markers show charging station locations</p>
                            </div>
                        </div>

                        {/* Stations List */}
                        <div className="lg:col-span-3">
                            <h3 className="text-xl font-bold text-gray-800 mb-4">
                                ⚡ Charging Stations {selectedCity !== 'all' ? `in ${selectedCity}` : ''}
                                <span className="text-sm font-normal text-gray-500 ml-2">({displayStations.length} stations)</span>
                            </h3>
                            
                            {displayStations.length === 0 ? (
                                <div className="text-center py-10 bg-white rounded-xl">
                                    <p className="text-gray-500">No stations found in {selectedCity}.</p>
                                </div>
                            ) : (
                                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                                    {displayStations.map((s, i) => {
                                        const waitTimeText = getWaitTimeText(s.available, s.slots);
                                        const crowdColor = getCrowdColor(s.available, s.slots);
                                        const queueData = queueStatus[s.id];
                                        const myQueue = myQueueStatus[s.id];
                                        
                                        return (
                                            <div key={s.id} className="bg-white rounded-xl p-4 shadow-md border border-gray-200 hover:border-green-500 transition hover:shadow-lg">
                                                <div className="flex justify-between items-start">
                                                    <h4 className="font-bold text-gray-800 text-lg">#{i+1} {s.name}</h4>
                                                    <span className="text-green-600 text-sm font-semibold bg-green-50 px-2 py-1 rounded">
                                                        {s.distance ? `${s.distance.toFixed(1)} km` : s.city}
                                                    </span>
                                                </div>
                                                <p className="text-gray-500 text-sm mt-1">📍 {s.address}</p>
                                                <div className="flex flex-wrap gap-3 mt-2 text-sm">
                                                    <span className="bg-gray-100 px-2 py-1 rounded">💰 ₹{s.price}/kWh</span>
                                                    <span className="bg-gray-100 px-2 py-1 rounded">⭐ {s.rating}/5</span>
                                                    <span className={`${crowdColor} bg-gray-100 px-2 py-1 rounded`}>🔌 {s.available}/{s.slots} slots</span>
                                                </div>
                                                <p className="text-sm mt-2 font-medium">
                                                    🕐 Wait: <span className={crowdColor}>{waitTimeText}</span>
                                                </p>
                                                <div className="mt-2 h-2 bg-gray-200 rounded-full overflow-hidden">
                                                    <div 
                                                        className={`h-full ${s.available === 0 ? 'bg-red-500' : s.available <= 2 ? 'bg-yellow-500' : 'bg-green-500'}`}
                                                        style={{ width: `${(s.available / s.slots) * 100}%` }}
                                                    />
                                                </div>

                                                {/* Queue Info */}
                                                {queueData && queueData.queueLength > 0 && (
                                                    <div className="mt-2 p-2 bg-orange-50 rounded-lg border border-orange-200">
                                                        <div className="flex justify-between text-sm">
                                                            <span className="text-orange-600">👥 Queue: {queueData.queueLength} vehicles</span>
                                                            <span className="text-orange-600">⏱️ Wait: ~{queueData.estimatedWaitMinutes} min</span>
                                                        </div>
                                                        <div className="w-full bg-orange-200 rounded-full h-1.5 mt-1">
                                                            <div className="bg-orange-500 h-1.5 rounded-full" style={{ width: `${Math.min(100, (queueData.queueLength / 10) * 100)}%` }}></div>
                                                        </div>
                                                    </div>
                                                )}

                                                {/* My Queue Status */}
                                                {myQueue && myQueue.inQueue && (
                                                    <div className="mt-2 p-2 bg-blue-50 rounded-lg border border-blue-200">
                                                        <div className="flex justify-between items-center">
                                                            <div>
                                                                <p className="text-sm font-semibold text-blue-600">📌 You're in queue!</p>
                                                                <p className="text-xs text-blue-500">Position #{myQueue.position} • Wait ~{myQueue.estimatedWaitMinutes} min</p>
                                                            </div>
                                                            <button 
                                                                onClick={() => leaveQueue(s.id)} 
                                                                className="text-xs bg-red-500 text-white px-2 py-1 rounded hover:bg-red-600"
                                                            >
                                                                Leave
                                                            </button>
                                                        </div>
                                                    </div>
                                                )}

                                                {/* Action Buttons */}
                                                <div className="mt-3 space-y-2">
                                                    {s.available === 0 ? (
                                                        <button 
                                                            onClick={() => joinQueue(s.id, s.name)} 
                                                            className="w-full p-2 bg-orange-500 text-white rounded-lg font-semibold hover:bg-orange-600 transition"
                                                            disabled={myQueue?.inQueue}
                                                        >
                                                            {myQueue?.inQueue ? '🚶 Already in Queue' : '🚶 Join Waiting Queue'}
                                                        </button>
                                                    ) : (
                                                        <button 
                                                            onClick={() => bookStation(s.id, s.name, s.price)} 
                                                            className="w-full p-2 bg-green-600 text-white rounded-lg font-semibold hover:bg-green-700 transition"
                                                        >
                                                            📅 Book Slot
                                                        </button>
                                                    )}
                                                    <button 
                                                        onClick={() => { setSelectedStation(s); setShowReviewModal(true); }} 
                                                        className="w-full p-2 border border-green-600 text-green-600 rounded-lg font-semibold hover:bg-green-50 transition"
                                                    >
                                                        ⭐ Write Review
                                                    </button>
                                                </div>
                                            </div>
                                        );
                                    })}
                                </div>
                            )}
                        </div>
                    </div>
                )}

                {/* Bookings Tab */}
                {activeTab === 'bookings' && (
                    <div className="bg-white rounded-xl p-6 shadow-md">
                        <h3 className="text-xl font-bold text-gray-800 mb-4">📋 My Bookings</h3>
                        {bookings.length === 0 ? (
                            <p className="text-gray-500 text-center py-8">No bookings yet. Find a station and book your first slot!</p>
                        ) : (
                            <>
                                <div className="mb-4 p-3 bg-green-50 rounded-lg flex justify-between items-center">
                                    <div>
                                        <p className="text-green-700 font-semibold">✅ Active Bookings: {bookings.filter(b => b.status === 'active').length}</p>
                                        <p className="text-gray-500 text-sm">📊 Total Bookings: {bookings.length}</p>
                                    </div>
                                </div>
                                {bookings.filter(b => b.status === 'active').map(b => (
                                    <div key={b.id} className="border border-green-200 rounded-lg p-4 mb-3 bg-green-50">
                                        <div className="flex justify-between items-start">
                                            <div className="flex-1">
                                                <h4 className="font-bold text-gray-800 text-lg">⚡ {b.stationName}</h4>
                                                <div className="grid grid-cols-2 gap-2 mt-2">
                                                    <p className="text-gray-600">📅 {b.booking_date}</p>
                                                    <p className="text-gray-600">⏰ {b.time_slot}</p>
                                                    <p className="text-gray-600">💰 ₹{b.total_cost}</p>
                                                    <p className="text-green-600 font-semibold">✅ Status: Confirmed</p>
                                                </div>
                                            </div>
                                            <button 
                                                onClick={() => cancelBooking(b.id)} 
                                                className="px-4 py-2 bg-red-500 text-white rounded-lg text-sm hover:bg-red-600 transition ml-4"
                                            >
                                                Cancel
                                            </button>
                                        </div>
                                        <div className="mt-3 p-2 bg-white rounded border border-gray-200">
                                            <p className="text-sm text-gray-500">📌 Booking ID: #{b.id}</p>
                                            <p className="text-sm text-gray-500">🔋 Vehicle: {b.vehicle_type || 'Car'}</p>
                                            <p className="text-sm text-green-600">✨ Show this confirmation at the station</p>
                                        </div>
                                    </div>
                                ))}
                                {bookings.filter(b => b.status !== 'active').map(b => (
                                    <div key={b.id} className="border border-gray-200 rounded-lg p-3 mb-2 bg-gray-50">
                                        <h4 className="font-bold text-gray-600">⚡ {b.stationName}</h4>
                                        <p className="text-gray-500 text-sm">📅 {b.booking_date} | Status: <span className="text-red-500">Cancelled</span></p>
                                    </div>
                                ))}
                            </>
                        )}
                    </div>
                )}

                {/* Reviews Tab */}
                {activeTab === 'reviews' && (
                    <div className="bg-white rounded-xl p-6 shadow-md">
                        <h3 className="text-xl font-bold text-gray-800 mb-4">⭐ User Reviews</h3>
                        {reviews.length === 0 ? (
                            <p className="text-gray-500 text-center py-8">No reviews yet. Be the first to review a station!</p>
                        ) : (
                            <div className="space-y-3">
                                {reviews.map(r => (
                                    <div key={r.id} className="border-b border-gray-200 py-3 last:border-0">
                                        <div className="flex items-center gap-2 flex-wrap">
                                            <span className="font-semibold text-gray-800">{r.userName}</span>
                                            <div className="flex text-yellow-500">
                                                {'★'.repeat(r.rating)}{'☆'.repeat(5 - r.rating)}
                                            </div>
                                            <span className="text-xs text-gray-400">{new Date(r.createdAt).toLocaleDateString()}</span>
                                        </div>
                                        <p className="text-gray-600 mt-1">"{r.comment}"</p>
                                        <p className="text-sm text-gray-400 mt-1">📍 {r.stationName}</p>
                                    </div>
                                ))}
                            </div>
                        )}
                    </div>
                )}
            </div>

            {/* Review Modal */}
            {showReviewModal && selectedStation && (
                <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50" onClick={() => setShowReviewModal(false)}>
                    <div className="bg-white rounded-2xl p-6 w-96 max-w-[90%]" onClick={e => e.stopPropagation()}>
                        <h3 className="text-xl font-bold text-gray-800 mb-3">Review {selectedStation.name}</h3>
                        <div className="mb-3">
                            <label className="text-gray-700 block mb-2">Rating</label>
                            <div className="flex gap-2">
                                {[1, 2, 3, 4, 5].map(s => (
                                    <button 
                                        key={s} 
                                        onClick={() => setRating(s)} 
                                        className={`text-3xl transition ${rating >= s ? 'text-yellow-500' : 'text-gray-300 hover:text-yellow-200'}`}
                                    >
                                        ★
                                    </button>
                                ))}
                            </div>
                        </div>
                        <textarea 
                            className="w-full p-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500" 
                            rows="3" 
                            placeholder="Share your experience..." 
                            value={comment} 
                            onChange={e => setComment(e.target.value)}
                        />
                        <div className="flex gap-3 mt-4">
                            <button onClick={submitReview} className="flex-1 p-2 bg-green-600 text-white rounded-lg font-semibold hover:bg-green-700 transition">
                                Submit Review
                            </button>
                            <button onClick={() => setShowReviewModal(false)} className="flex-1 p-2 border border-gray-300 text-gray-700 rounded-lg font-semibold hover:bg-gray-50 transition">
                                Cancel
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default UserDashboard;