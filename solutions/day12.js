function pushHeap(heap, item) {
    heap.push(item);
    let i = heap.length - 1;

    while (i > 0) {
        const parent = Math.floor((i - 1) / 2);
        if (heap[parent][0] <= heap[i][0]) break;

        [heap[parent], heap[i]] = [heap[i], heap[parent]];
        i = parent;
    }
}

function popHeap(heap) {
    const first = heap[0];
    const last = heap.pop();

    if (heap.length == 0) return first;

    heap[0] = last;
    let i = 0;

    while (true) {
        let smallest = i;
        const left = 2 * i + 1;
        const right = 2 * i + 2;

        if (left < heap.length && heap[left][0] < heap[smallest][0])
            smallest = left;
        if (right < heap.length && heap[right][0] < heap[smallest][0])
            smallest = right;

        if (smallest == i) break;

        [heap[i], heap[smallest]] = [heap[smallest], heap[i]];
        i = smallest;
    }

    return first;
}

function dijkstra(graph, start) {
    const distances = Array(graph.length).fill(Infinity);
    distances[start] = 0;

    const queue = [[0, start]];

    while (queue.length > 0) {
        const [distance, node] = popHeap(queue);

        if (distance != distances[node]) continue;

        for (const [next, cost] of graph[node]) {
            const total = distance + cost;

            if (total >= distances[next]) continue;

            distances[next] = total;
            pushHeap(queue, [total, next]);
        }
    }

    return distances;
}

function connect(graph, a, b, cost) {
    graph[a].push([b, cost]);
    graph[b].push([a, cost]);
}

function summarizeRoom(size, positions, graph) {
    const boundary = [];

    for (let i = 0; i < positions.length; i++) {
        const [x, y] = positions[i];

        if (x == 0 || y == 0 || x == size - 1 || y == size - 1)
            boundary.push(i);
    }

    const costs = [];

    for (const start of boundary) {
        const distances = dijkstra(graph, start);
        costs.push(boundary.map(door => distances[door]));
    }

    const active = [];

    for (let i = 0; i < boundary.length; i++) {
        if (costs[i].some((cost, j) => i != j && cost != Infinity))
            active.push(i);
    }

    return {
        size,
        doors: active.map(i => positions[boundary[i]]),
        costs: active.map(i => active.map(j => costs[i][j]))
    };
}

function getMundaneRoom(map) {
    const positions = [];
    const graph = [];
    const ids = new Map();

    for (let x = 0; x < map.length; x++) {
        for (let y = 0; y < map.length; y++) {
            if (map[x][y] == "#") continue;

            ids.set(`${x},${y}`, positions.length);
            positions.push([x, y]);
            graph.push([]);
        }
    }

    for (let i = 0; i < positions.length; i++) {
        const [x, y] = positions[i];
        const down = ids.get(`${x + 1},${y}`);
        const right = ids.get(`${x},${y + 1}`);

        if (down != undefined) connect(graph, i, down, 1);
        if (right != undefined) connect(graph, i, right, 1);
    }

    return summarizeRoom(map.length, positions, graph);
}

function expandRoom(template, rooms) {
    const childSize = rooms[template[0][0]].size;
    const size = template.length * childSize;

    const positions = [];
    const graph = [];
    const ids = new Map();

    for (let x = 0; x < template.length; x++) {
        for (let y = 0; y < template.length; y++) {
            const room = rooms[template[x][y]];
            const offset = positions.length;

            for (const [dx, dy] of room.doors) {
                const nx = x * childSize + dx;
                const ny = y * childSize + dy;

                ids.set(`${nx},${ny}`, positions.length);
                positions.push([nx, ny]);
                graph.push([]);
            }

            for (let i = 0; i < room.doors.length; i++) {
                for (let j = i + 1; j < room.doors.length; j++) {
                    const cost = room.costs[i][j];

                    if (cost != Infinity)
                        connect(graph, offset + i, offset + j, cost);
                }
            }
        }
    }

    for (let i = 0; i < positions.length; i++) {
        const [x, y] = positions[i];

        if ((x + 1) % childSize == 0) {
            const next = ids.get(`${x + 1},${y}`);

            if (next != undefined)
                connect(graph, i, next, 1);
        }

        if ((y + 1) % childSize == 0) {
            const next = ids.get(`${x},${y + 1}`);

            if (next != undefined)
                connect(graph, i, next, 1);
        }
    }

    return summarizeRoom(size, positions, graph);
}

export function part1(input) {
    const templates = {};
    let rooms = {};

    for (const block of input.trim().split(/(?:\r?\n){2,}(?=Room )/)) {
        const [header, recursive, mundane] = block.split(/(?:\r?\n){2,}/);
        const name = header.split('"')[1];

        templates[name] = recursive.split(/\r?\n/);
        rooms[name] = getMundaneRoom(mundane.split(/\r?\n/));
    }

    const expansions = 8;

    for (let level = 0; level <= expansions; level++) {
        const next = {};

        for (const name in templates) {
            if (level == expansions && name != "T") continue;

            next[name] = expandRoom(templates[name], rooms);
        }

        rooms = next;
    }

    const room = rooms.T;
    let result = Infinity;

    for (let i = 0; i < room.doors.length; i++) {
        if (room.doors[i][1] != 0) continue;

        for (let j = 0; j < room.doors.length; j++) {
            if (room.doors[j][1] != room.size - 1) continue;

            result = Math.min(result, room.costs[i][j]);
        }
    }

    return result;
}

export function part2(input) {
    return "*";
}