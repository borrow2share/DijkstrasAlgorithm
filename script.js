const svg = document.getElementById('svg');
const startBtn = document.getElementById('startBtn');
const resetBtn = document.getElementById('resetBtn');
const status = document.getElementById('status');

let nodes = [];
let edges = [];
const nodeCount = 15;
const width = 800;
const height = 400;

// Helper: Sleep function for animation
const sleep = (ms) => new Promise(resolve => setTimeout(resolve, ms));

function initGraph() {
    svg.innerHTML = '';
    nodes = [];
    edges = [];

    // 1. Create Nodes
    for (let i = 0; i < nodeCount; i++) {
        let x, y;
        if (i === 0) { // Start Node (Left)
            x = 50; y = height / 2;
        } else if (i === nodeCount - 1) { // End Node (Right)
            x = width - 50; y = height / 2;
        } else { // Scattered Nodes
            x = 150 + Math.random() * (width - 300);
            y = 50 + Math.random() * (height - 100);
        }
        nodes.push({ id: i, x, y, dist: Infinity, parent: null, visited: false });
    }

    // 2. Create Edges (Ensuring connectivity)
    for (let i = 0; i < nodeCount; i++) {
        // Connect each node to 2-3 nearest neighbors
        let distances = nodes
            .filter(n => n.id !== i)
            .map(n => ({ id: n.id, d: Math.hypot(n.x - nodes[i].x, n.y - nodes[i].y) }))
            .sort((a, b) => a.d - b.d);

        for (let j = 0; j < 3; j++) {
            const targetId = distances[j].id;
            if (!edges.some(e => (e.u === i && e.v === targetId) || (e.u === targetId && e.v === i))) {
                const weight = Math.round(distances[j].d / 10);
                edges.push({ u: i, v: targetId, weight });
            }
        }
    }

    drawGraph();
}

function drawGraph() {
    // Draw Edges
    edges.forEach((edge, index) => {
        const u = nodes[edge.u];
        const v = nodes[edge.v];
        const line = document.createElementNS("http://www.w3.org/2000/svg", "line");
        line.setAttribute("x1", u.x);
        line.setAttribute("y1", u.y);
        line.setAttribute("x2", v.x);
        line.setAttribute("y2", v.y);
        line.setAttribute("class", "edge");
        line.setAttribute("id", `edge-${edge.u}-${edge.v}`);
        svg.appendChild(line);

        // Add weight label
        const text = document.createElementNS("http://www.w3.org/2000/svg", "text");
        text.setAttribute("x", (u.x + v.x) / 2);
        text.setAttribute("y", (u.y + v.y) / 2);
        text.setAttribute("class", "weight-label");
        text.textContent = edge.weight;
        svg.appendChild(text);
    });

    // Draw Nodes
    nodes.forEach(node => {
        const circle = document.createElementNS("http://www.w3.org/2000/svg", "circle");
        circle.setAttribute("cx", node.x);
        circle.setAttribute("cy", node.y);
        circle.setAttribute("r", 15);
        circle.setAttribute("class", "node");
        circle.setAttribute("id", `node-${node.id}`);
        svg.appendChild(circle);

        const label = document.createElementNS("http://www.w3.org/2000/svg", "text");
        label.setAttribute("x", node.x);
        label.setAttribute("y", node.y);
        label.setAttribute("class", "node-label");
        label.textContent = node.id === 0 ? "S" : (node.id === 14 ? "E" : node.id);
        svg.appendChild(label);
    });
}

async function runDijkstra() {
    startBtn.disabled = true;
    const startNode = nodes[0];
    const endNode = nodes[nodeCount - 1];
    startNode.dist = 0;

    let unvisited = [...nodes];

    while (unvisited.length > 0) {
        // Sort by distance
        unvisited.sort((a, b) => a.dist - b.dist);
        let current = unvisited.shift();

        if (current.dist === Infinity) break;

        current.visited = true;
        const currEl = document.getElementById(`node-${current.id}`);
        currEl.classList.add('searching');
        status.textContent = `Checking Node ${current.id}...`;
        await sleep(400);

        if (current.id === endNode.id) break;

        // Check neighbors
        const neighbors = edges.filter(e => e.u === current.id || e.v === current.id);
        for (let edge of neighbors) {
            let neighborId = edge.u === current.id ? edge.v : edge.u;
            let neighbor = nodes[neighborId];

            if (!neighbor.visited) {
                let alt = current.dist + edge.weight;
                if (alt < neighbor.dist) {
                    neighbor.dist = alt;
                    neighbor.parent = current.id;
                    document.getElementById(`node-${neighborId}`).style.fill = "#5dade2";
                }
            }
        }

        currEl.classList.remove('searching');
        currEl.classList.add('visited');
    }

    drawFinalPath();
}

async function drawFinalPath() {
    let currId = nodeCount - 1;
    if (nodes[currId].parent === null) {
        status.textContent = "No path found!";
        return;
    }

    status.textContent = "Path found! Highlighting...";
    while (currId !== null) {
        const nodeEl = document.getElementById(`node-${currId}`);
        nodeEl.classList.add('path');
        
        let parentId = nodes[currId].parent;
        if (parentId !== null) {
            // Find edge between them
            const edgeEl = document.getElementById(`edge-${currId}-${parentId}`) || 
                           document.getElementById(`edge-${parentId}-${currId}`);
            if (edgeEl) edgeEl.classList.add('path');
        }
        currId = parentId;
        await sleep(200);
    }
    status.textContent = "Animation Complete.";
}

startBtn.addEventListener('click', runDijkstra);
resetBtn.addEventListener('click', () => {
    startBtn.disabled = false;
    status.textContent = 'Press "Find Shortest Path" to begin.';
    initGraph();
});

// Initialize on load
initGraph();
