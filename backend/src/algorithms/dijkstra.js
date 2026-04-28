function dijkstra(graph, start, end = null) {
    const distances = {};
    const previous = {};
    const visited = new Set();
    const nodes = Object.keys(graph);
    for (const node of nodes) { distances[node] = Infinity; previous[node] = null; }
    distances[start] = 0;
    while (true) {
        let current = null;
        let minDist = Infinity;
        for (const node of nodes) {
            if (!visited.has(node) && distances[node] < minDist) { minDist = distances[node]; current = node; }
        }
        if (current === null) break;
        if (end && current === end) break;
        visited.add(current);
        for (const neighbor in graph[current]) {
            const newDist = distances[current] + graph[current][neighbor];
            if (newDist < distances[neighbor]) { distances[neighbor] = newDist; previous[neighbor] = current; }
        }
    }
    if (end) {
        const path = [];
        let current = end;
        while (current !== null) { path.unshift(current); current = previous[current]; }
        return { distance: distances[end], path };
    }
    return { distances, previous };
}
function buildGraphFromStations(stations, haversine) {
    const graph = {};
    stations.forEach(s => { graph[s.id] = {}; });
    for (let i = 0; i < stations.length; i++) {
        for (let j = i + 1; j < stations.length; j++) {
            const dist = haversine(stations[i].lat, stations[i].lng, stations[j].lat, stations[j].lng);
            graph[stations[i].id][stations[j].id] = dist;
            graph[stations[j].id][stations[i].id] = dist;
        }
    }
    return graph;
}
module.exports = { dijkstra, buildGraphFromStations };