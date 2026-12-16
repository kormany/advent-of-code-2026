function getConnections(input) {
    const connections = new Map();

    function connect(a, b) {
        if (!connections.has(a)) connections.set(a, new Set());
        connections.get(a).add(b);
    }

    for (const line of input.trim().split(/\r?\n/)) {
        const [left, right] = line.split("-");
        const source = Number(left);

        for (const target of right.split(",").map(Number)) {
            connect(source, target);
            connect(target, source);
        }
    }

    return connections;
}

function getGraph(connections) {
    const size = Math.sqrt(connections.size);
    const graph = Array.from({ length: size }, () => new Array(size));
    const processed = new Set();

    graph[0][0] = [...connections].find(
        ([, neighbors]) => neighbors.size === 2
    )[0];
    processed.add(graph[0][0]);

    for (let i = 0; i < size; i++) {
        for (let j = 0; j < size; j++) {
            if (i === 0 && j === 0) continue;

            const previous = i === 0 ? graph[i][j - 1] : graph[i - 1][j];

            const next = [...connections.get(previous)].find(
                node =>
                    !processed.has(node) &&
                    (i !== 0 || connections.get(node).size < 4)
            );

            if (next === undefined)
                throw new Error("Cannot reconstruct the grid.");

            graph[i][j] = next;
            processed.add(next);
        }
    }

    return graph;
}

function getPositions(graph) {
    const positions = new Map();

    for (let i = 0; i < graph.length; i++) {
        for (let j = 0; j < graph[i].length; j++) {
            positions.set(graph[i][j], [i, j]);
        }
    }

    return positions;
}

function subtract(a, b) {
    return [a[0] - b[0], a[1] - b[1]];
}

function cross(a, b) {
    return a[0] * b[1] - a[1] * b[0];
}

export function part1(input) {
    const graph = getGraph(getConnections(input));
    const center = Math.floor(graph.length / 2);

    return graph[center][center];
}

export function part2(input) {
    const graph = getGraph(getConnections(input));
    const positions = getPositions(graph);
    const origin = positions.get(1);
    const a = subtract(positions.get(2), origin);
    const b = subtract(positions.get(3), origin);
    const target = subtract(positions.get(2026), origin);
    const determinant = cross(a, b);

    if (determinant === 0)
        throw new Error("The reference lights are collinear.");

    const u = cross(target, b) / determinant;
    const v = cross(a, target) / determinant;
    const x = 47 - 18 * u + 9 * v;
    const y = 30 + 29 * u + 5 * v;

    return [Math.round(x), Math.round(y)].join(",");
}
