class UnionFind {
    constructor(n) {
        this.parent = Array(n).fill().map((_, i) => i);
        this.rank = Array(n).fill(0);
        this.components = n;
    }
    find(x) {
        if (this.parent[x] !== x) this.parent[x] = this.find(this.parent[x]);
        return this.parent[x];
    }
    union(x, y) {
        let rootX = this.find(x);
        let rootY = this.find(y);
        if (rootX === rootY) return false;
        if (this.rank[rootX] < this.rank[rootY]) this.parent[rootX] = rootY;
        else if (this.rank[rootX] > this.rank[rootY]) this.parent[rootY] = rootX;
        else { this.parent[rootY] = rootX; this.rank[rootX]++; }
        this.components--;
        return true;
    }
}
function kruskalMST(edges, numVertices) {
    const sortedEdges = [...edges].sort((a, b) => a.weight - b.weight);
    const uf = new UnionFind(numVertices);
    const mst = [];
    let totalWeight = 0;
    for (const edge of sortedEdges) {
        if (uf.find(edge.u) !== uf.find(edge.v)) {
            uf.union(edge.u, edge.v);
            mst.push(edge);
            totalWeight += edge.weight;
        }
    }
    return { mst, totalWeight };
}
function createEdgesFromStations(stations, haversine) {
    const edges = [];
    for (let i = 0; i < stations.length; i++) {
        for (let j = i + 1; j < stations.length; j++) {
            const distance = haversine(stations[i].lat, stations[i].lng, stations[j].lat, stations[j].lng);
            edges.push({ u: i, v: j, weight: distance });
        }
    }
    return edges;
}
module.exports = { kruskalMST, createEdgesFromStations, UnionFind };