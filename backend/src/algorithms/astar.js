function aStar(graph, start, end, heuristic) {
    const openSet = new Set([start]);
    const cameFrom = {};
    const gScore = {};
    const fScore = {};
    for (const node in graph) { gScore[node] = Infinity; fScore[node] = Infinity; }
    gScore[start] = 0;
    fScore[start] = heuristic(start, end);
    while (openSet.size > 0) {
        let current = null;
        let lowestF = Infinity;
        for (const node of openSet) { if (fScore[node] < lowestF) { lowestF = fScore[node]; current = node; } }
        if (current === end) {
            const path = [];
            let curr = end;
            while (curr) { path.unshift(curr); curr = cameFrom[curr]; }
            return { distance: gScore[end], path };
        }
        openSet.delete(current);
        for (const neighbor in graph[current]) {
            const tentativeG = gScore[current] + graph[current][neighbor];
            if (tentativeG < gScore[neighbor]) {
                cameFrom[neighbor] = current;
                gScore[neighbor] = tentativeG;
                fScore[neighbor] = tentativeG + heuristic(neighbor, end);
                openSet.add(neighbor);
            }
        }
    }
    return { distance: Infinity, path: [] };
}
module.exports = { aStar };