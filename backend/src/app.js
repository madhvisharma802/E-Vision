const express = require('express');
const cors = require('cors');
const jwt = require('jsonwebtoken');

const app = express();
app.use(cors());
app.use(express.json());

const SECRET_KEY = 'evision-secret-key-2024';

// ============ USERS DATA ============
const users = [
    { id: 1, email: 'admin@evision.com', password: 'admin123', name: 'Admin User', role: 'admin' },
    { id: 2, email: 'user@test.com', password: 'user123', name: 'Test User', role: 'user' },
    { id: 3, email: 'owner@evision.com', password: 'owner123', name: 'Owner User', role: 'owner' }
];

// ============ STATIONS DATA (Uttarakhand - 15 stations) ============
const stations = [
    { id: 1, name: 'Dehradun EV Hub', lat: 30.3165, lng: 78.0322, city: 'Dehradun', address: 'Rajpur Road', price: 8.5, slots: 6, available: 4, rating: 4.5 },
    { id: 2, name: 'GreenCharge', lat: 30.3284, lng: 78.0329, city: 'Dehradun', address: 'Clock Tower', price: 7.5, slots: 4, available: 2, rating: 4.2 },
    { id: 3, name: 'Tata Power', lat: 30.3419, lng: 78.0248, city: 'Dehradun', address: 'ISBT Road', price: 9.0, slots: 5, available: 3, rating: 4.7 },
    { id: 4, name: 'Ather Grid', lat: 30.1060, lng: 78.2922, city: 'Rishikesh', address: 'Tapovan', price: 9.0, slots: 4, available: 2, rating: 4.8 },
    { id: 5, name: 'ChargeZone', lat: 30.1144, lng: 78.3263, city: 'Rishikesh', address: 'Laxman Jhula', price: 8.0, slots: 3, available: 1, rating: 4.0 },
    { id: 6, name: 'Haridwar EV Station', lat: 29.9674, lng: 78.1446, city: 'Haridwar', address: 'Jwalapur', price: 8.0, slots: 4, available: 2, rating: 4.3 },
    { id: 7, name: 'Fortum', lat: 29.9552, lng: 78.1700, city: 'Haridwar', address: 'Har Ki Pauri', price: 7.0, slots: 3, available: 1, rating: 3.9 },
    { id: 8, name: 'Roorkee EV Plaza', lat: 29.8650, lng: 77.8921, city: 'Roorkee', address: 'Civil Lines', price: 8.5, slots: 4, available: 3, rating: 4.6 },
    { id: 9, name: 'Jio-bp', lat: 29.8680, lng: 77.8950, city: 'Roorkee', address: 'IIT Gate', price: 9.0, slots: 3, available: 2, rating: 4.7 },
    { id: 10, name: 'Mussoorie EV Point', lat: 30.4598, lng: 78.0646, city: 'Mussoorie', address: 'Mall Road', price: 9.5, slots: 2, available: 2, rating: 4.4 },
    { id: 11, name: 'Nainital EV Hub', lat: 29.3919, lng: 79.4542, city: 'Nainital', address: 'Mallital', price: 8.8, slots: 3, available: 1, rating: 4.5 },
    { id: 12, name: 'Almora EV Station', lat: 29.5970, lng: 79.6661, city: 'Almora', address: 'Mall Road', price: 8.0, slots: 2, available: 2, rating: 4.2 },
    { id: 13, name: 'Pithoragarh EV Point', lat: 29.5833, lng: 80.2167, city: 'Pithoragarh', address: 'Main Market', price: 8.5, slots: 2, available: 2, rating: 4.0 },
    { id: 14, name: 'Rudrapur EV Station', lat: 28.9833, lng: 79.4000, city: 'Rudrapur', address: 'Kashipur Road', price: 7.5, slots: 3, available: 3, rating: 4.1 },
    { id: 15, name: 'Haldwani EV Hub', lat: 29.2225, lng: 79.5286, city: 'Haldwani', address: 'Kumaon University Road', price: 8.2, slots: 4, available: 2, rating: 4.3 }
];

// ============ BOOKINGS DATA ============
let bookings = [];
let nextBookingId = 1;

// ============ REVIEWS DATA ============
let reviews = [];
let nextReviewId = 1;

// ============ QUEUE SYSTEM ============
let stationQueues = {};

// Initialize queues for each station
stations.forEach(station => {
    stationQueues[station.id] = [];
});

// ============ AUTH ROUTES ============
app.post('/api/auth/login', (req, res) => {
    console.log('Login attempt:', req.body);
    const { email, password } = req.body;
    const user = users.find(u => u.email === email && u.password === password);
    if (!user) {
        return res.status(401).json({ success: false, error: 'Invalid email or password' });
    }
    const token = jwt.sign({ userId: user.id, role: user.role }, SECRET_KEY, { expiresIn: '7d' });
    res.json({
        success: true,
        token,
        user: { id: user.id, email: user.email, name: user.name, role: user.role }
    });
});

app.post('/api/auth/register', (req, res) => {
    console.log('Register attempt:', req.body);
    const { email, password, name } = req.body;
    const existingUser = users.find(u => u.email === email);
    if (existingUser) {
        return res.status(400).json({ success: false, error: 'Email already exists' });
    }
    const newUser = { id: users.length + 1, email, password, name, role: 'user' };
    users.push(newUser);
    const token = jwt.sign({ userId: newUser.id, role: newUser.role }, SECRET_KEY, { expiresIn: '7d' });
    res.json({ success: true, token, user: { id: newUser.id, email, name, role: newUser.role } });
});

// ============ TEST API ============
app.get('/api/test', (req, res) => {
    res.json({ message: 'Backend is running!', users: users.length, stations: stations.length });
});

// ============ STATION ROUTES ============
app.get('/api/user/stations', (req, res) => {
    const { city } = req.query;
    let filtered = stations;
    if (city && city !== 'all') filtered = stations.filter(s => s.city === city);
    res.json(filtered);
});

app.get('/api/user/cities', (req, res) => {
    const cities = [...new Set(stations.map(s => s.city))];
    res.json(cities);
});

// Haversine formula for distance calculation
function haversine(lat1, lon1, lat2, lon2) {
    const R = 6371;
    const toRad = (angle) => (angle * Math.PI) / 180;
    const dLat = toRad(lat2 - lat1);
    const dLon = toRad(lon2 - lon1);
    const a = Math.sin(dLat/2) * Math.sin(dLat/2) +
              Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) *
              Math.sin(dLon/2) * Math.sin(dLon/2);
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a));
    return R * c;
}

app.get('/api/user/stations/nearby', (req, res) => {
    const { lat, lng, vehicleType = 'car', battery = 80 } = req.query;
    const ranges = { car: 4.5, scooter: 3.5, bus: 2.0 };
    const maxRange = battery * (ranges[vehicleType] || 4.5);
    
    const results = stations.map(s => ({
        ...s,
        distance: haversine(parseFloat(lat), parseFloat(lng), s.lat, s.lng),
        reachable: haversine(parseFloat(lat), parseFloat(lng), s.lat, s.lng) <= maxRange
    })).sort((a, b) => a.distance - b.distance).slice(0, 5);
    
    res.json({ stations: results, userRange: maxRange });
});

// ============ BOOKING ROUTES ============
app.post('/api/user/bookings', (req, res) => {
    const token = req.headers.authorization?.split(' ')[1];
    if (!token) return res.status(401).json({ error: 'Unauthorized' });
    
    try {
        const decoded = jwt.verify(token, SECRET_KEY);
        const { stationId, date, time, vehicleType } = req.body;
        const station = stations.find(s => s.id === stationId);
        if (!station) return res.status(404).json({ error: 'Station not found' });
        
        // Check if station has available slots
        if (station.available <= 0) {
            return res.status(409).json({ error: 'Station is full. Please join queue.' });
        }
        
        const newBooking = {
            id: nextBookingId++,
            userId: decoded.userId,
            stationId,
            stationName: station.name,
            booking_date: date,
            time_slot: time,
            vehicle_type: vehicleType,
            total_cost: station.price * 5,
            status: 'active'
        };
        bookings.push(newBooking);
        station.available--;
        
        res.status(201).json({ success: true, booking: newBooking });
    } catch {
        res.status(401).json({ error: 'Invalid token' });
    }
});

app.get('/api/user/bookings', (req, res) => {
    const token = req.headers.authorization?.split(' ')[1];
    if (!token) return res.json([]);
    try {
        const decoded = jwt.verify(token, SECRET_KEY);
        const userBookings = bookings.filter(b => b.userId === decoded.userId);
        res.json(userBookings);
    } catch { res.json([]); }
});

app.delete('/api/user/booking/:id', (req, res) => {
    const token = req.headers.authorization?.split(' ')[1];
    if (!token) return res.status(401).json({ error: 'Unauthorized' });
    try {
        const decoded = jwt.verify(token, SECRET_KEY);
        const bookingId = parseInt(req.params.id);
        const bookingIndex = bookings.findIndex(b => b.id === bookingId && b.userId === decoded.userId);
        if (bookingIndex === -1) return res.status(404).json({ error: 'Booking not found' });
        bookings[bookingIndex].status = 'cancelled';
        const station = stations.find(s => s.id === bookings[bookingIndex].stationId);
        if (station) station.available++;
        res.json({ success: true });
    } catch { res.status(401).json({ error: 'Invalid token' }); }
});

// ============ QUEUE ROUTES ============
app.post('/api/queue/join', (req, res) => {
    const token = req.headers.authorization?.split(' ')[1];
    if (!token) return res.status(401).json({ error: 'Unauthorized' });
    
    try {
        const decoded = jwt.verify(token, SECRET_KEY);
        const { stationId, vehicleType } = req.body;
        const station = stations.find(s => s.id === stationId);
        if (!station) return res.status(404).json({ error: 'Station not found' });
        
        // Check if already in queue
        const alreadyInQueue = stationQueues[stationId].some(q => q.userId === decoded.userId);
        if (alreadyInQueue) {
            return res.status(400).json({ error: 'Already in queue' });
        }
        
        const queueEntry = {
            userId: decoded.userId,
            userName: users.find(u => u.id === decoded.userId)?.name,
            vehicleType,
            joinedAt: new Date(),
            position: stationQueues[stationId].length + 1
        };
        
        stationQueues[stationId].push(queueEntry);
        
        // Calculate wait time (15 min per vehicle)
        const waitTimePerVehicle = 15;
        const estimatedWaitMinutes = stationQueues[stationId].length * waitTimePerVehicle;
        
        res.json({ 
            success: true, 
            queueEntry,
            queueLength: stationQueues[stationId].length,
            estimatedWaitMinutes,
            position: queueEntry.position
        });
    } catch {
        res.status(401).json({ error: 'Invalid token' });
    }
});

app.get('/api/queue/status/:stationId', (req, res) => {
    const { stationId } = req.params;
    const queue = stationQueues[stationId] || [];
    const waitTimePerVehicle = 15;
    res.json({
        stationId: parseInt(stationId),
        queueLength: queue.length,
        queue: queue.map((q, idx) => ({ ...q, position: idx + 1 })),
        estimatedWaitMinutes: queue.length * waitTimePerVehicle
    });
});

app.get('/api/queue/my-status/:stationId', (req, res) => {
    const token = req.headers.authorization?.split(' ')[1];
    if (!token) return res.status(401).json({ error: 'Unauthorized' });
    
    try {
        const decoded = jwt.verify(token, SECRET_KEY);
        const { stationId } = req.params;
        const queue = stationQueues[stationId] || [];
        const myPosition = queue.findIndex(q => q.userId === decoded.userId) + 1;
        
        if (myPosition === 0) {
            return res.json({ inQueue: false });
        }
        
        res.json({
            inQueue: true,
            position: myPosition,
            estimatedWaitMinutes: myPosition * 15,
            totalInQueue: queue.length
        });
    } catch {
        res.status(401).json({ error: 'Invalid token' });
    }
});

app.delete('/api/queue/leave/:stationId', (req, res) => {
    const token = req.headers.authorization?.split(' ')[1];
    if (!token) return res.status(401).json({ error: 'Unauthorized' });
    
    try {
        const decoded = jwt.verify(token, SECRET_KEY);
        const { stationId } = req.params;
        
        const index = stationQueues[stationId].findIndex(q => q.userId === decoded.userId);
        if (index !== -1) {
            stationQueues[stationId].splice(index, 1);
            // Recalculate positions
            stationQueues[stationId].forEach((q, idx) => { q.position = idx + 1; });
        }
        
        res.json({ success: true, queueLength: stationQueues[stationId].length });
    } catch {
        res.status(401).json({ error: 'Invalid token' });
    }
});

// ============ REVIEWS ROUTES ============
app.get('/api/reviews', (req, res) => {
    res.json(reviews);
});

app.post('/api/reviews', (req, res) => {
    const token = req.headers.authorization?.split(' ')[1];
    if (!token) return res.status(401).json({ error: 'Unauthorized' });
    try {
        const decoded = jwt.verify(token, SECRET_KEY);
        const { stationId, rating, comment } = req.body;
        const station = stations.find(s => s.id === stationId);
        if (!station) return res.status(404).json({ error: 'Station not found' });
        const user = users.find(u => u.id === decoded.userId);
        const newReview = { id: nextReviewId++, userId: decoded.userId, userName: user?.name, stationId, stationName: station.name, rating, comment, createdAt: new Date() };
        reviews.push(newReview);
        res.status(201).json({ success: true, review: newReview });
    } catch { res.status(401).json({ error: 'Invalid token' }); }
});

// ============ ADMIN ROUTES ============
app.get('/api/admin/users', (req, res) => {
    res.json(users.map(u => ({ id: u.id, email: u.email, name: u.name, role: u.role })));
});

app.delete('/api/admin/stations/:id', (req, res) => {
    const id = parseInt(req.params.id);
    const index = stations.findIndex(s => s.id === id);
    if (index !== -1) stations.splice(index, 1);
    res.json({ success: true });
});

// ============ OWNER ROUTES ============
app.get('/api/owner/stations', (req, res) => {
    const token = req.headers.authorization?.split(' ')[1];
    if (!token) return res.status(401).json({ error: 'Unauthorized' });
    try {
        const decoded = jwt.verify(token, SECRET_KEY);
        res.json(stations);
    } catch { res.status(401).json({ error: 'Invalid token' }); }
});

const PORT = 5000;
app.listen(PORT, () => {
    console.log(`🚀 Server running on http://localhost:${PORT}`);
    console.log(`📊 ${stations.length} stations loaded`);
    console.log(`🔐 Login: POST /api/auth/login`);
});
// ============ DEMO DATA (for testing) ============
// Add demo bookings for the logged-in user (userId: 2 is test user)
const demoBookings = [
    { id: 100, userId: 2, stationId: 1, stationName: 'Dehradun EV Hub', booking_date: '2024-01-15', time_slot: '10:00 AM', vehicle_type: 'car', total_cost: 42.5, status: 'completed' },
    { id: 101, userId: 2, stationId: 3, stationName: 'Tata Power', booking_date: '2024-01-20', time_slot: '02:00 PM', vehicle_type: 'car', total_cost: 45.0, status: 'completed' },
    { id: 102, userId: 2, stationId: 5, stationName: 'ChargeZone', booking_date: new Date().toISOString().split('T')[0], time_slot: '11:00 AM', vehicle_type: 'car', total_cost: 40.0, status: 'active' }
];

bookings.push(...demoBookings);
nextBookingId = 103;

// Add demo reviews
const demoReviews = [
    { id: 1, userId: 2, userName: 'Test User', stationId: 1, stationName: 'Dehradun EV Hub', rating: 5, comment: 'Great station! Fast charging and clean environment.', createdAt: new Date() },
    { id: 2, userId: 2, userName: 'Test User', stationId: 3, stationName: 'Tata Power', rating: 4, comment: 'Good service, but a bit crowded.', createdAt: new Date() }
];

reviews.push(...demoReviews);
nextReviewId = 3;