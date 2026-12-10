function getConnections(input) {
    const connections = new Map();
    const lines = input.trim().split(/\r?\n/);

    for (const line of lines) {
        const [left, right] = line.split("-");
        const source = Number(left);
        const targets = right.split(",").map(Number);

        if (!connections.has(source))
            connections.set(source, []);

        for (const target of targets) {
            if (!connections.has(target))
                connections.set(target, []);

            connections.get(source).push(target);
            connections.get(target).push(source);
        }
    }

    return connections;
}

function getGraph(connections) {
    const processedNodes = new Set();
    const gridSideLength = Math.sqrt(connections.size);
    const graph = Array.from({ length: gridSideLength },
        () => new Array(gridSideLength).fill(0));

    for (const [node, neighbors] of connections) {
        if (neighbors.length == 2) {
            graph[0][0] = node;
            processedNodes.add(node);
            break;
        }
    }

    for (let i = 0; i < gridSideLength; i++) {
        for (let j = 0; j < gridSideLength; j++) {
            if (i == 0 && j == 0)
                continue;

            for (const [node, neighbors] of connections) {
                if (processedNodes.has(node))
                    continue;

                if (i == 0) {
                    if (neighbors.length >= 4 ||
                        !neighbors.includes(graph[i][j - 1]))
                        continue;
                } else if (j == 0) {
                    if (neighbors.length >= 4 ||
                        !neighbors.includes(graph[i - 1][j]))
                        continue;
                } else {
                    if (!neighbors.includes(graph[i][j - 1]) ||
                        !neighbors.includes(graph[i - 1][j]))
                        continue;
                }

                graph[i][j] = node;
                processedNodes.add(node);
                break;
            }
        }
    }

    return graph;
}

function rotateClockwise(graph) {
    return graph[0].map((_, i) =>
        graph.map(row => row[i]).reverse());
}

function flipHorizontal(graph) {
    return graph.map(row => [...row].reverse());
}

export function part1(input) {
    const connections = getConnections(input);
    const processedNodes = new Set();

    for (const [node, neighbors] of connections) {
        if (neighbors.length < 4) {
            connections.delete(node);
            processedNodes.add(node);
        }
    }

    while (connections.size > 1) {
        const nodesToRemove = new Set();

        for (const [node, neighbors] of connections) {
            let countProcessedNeighbors = 0;
            for (const processedNode of processedNodes) {
                if (neighbors.includes(processedNode))
                    countProcessedNeighbors++;
            }
            if (countProcessedNeighbors >= 2)
                nodesToRemove.add(node);
        }
        for (const node of nodesToRemove) {
            connections.delete(node);
            processedNodes.add(node);
        }
    }

    return connections.keys().next().value;
}

export function part2(input) {
    const connections = getConnections(input);
    let graph = getGraph(connections);
    for (let n = 0; n < 8; n++) {
        let diff1, diff2, diff3, light;
        for (let i = 0; i < graph.length; i++) {
            for (let j = 0; j < graph[0].length; j++) {
                if (graph[i][j] == 1) {
                    diff1 = [47 - i, 30 - j];
                } else if (graph[i][j] == 2) {
                    diff2 = [29 - i, 59 - j];
                } else if (graph[i][j] == 3) {
                    diff3 = [56 - i, 35 - j];
                } else if (graph[i][j] == 2026) {
                    light = [i, j];
                }
            }
        }

        if (diff1[0] === diff2[0] && diff2[0] === diff3[0]
            && diff1[1] === diff2[1] && diff2[1] === diff3[1]) {
            return (light[0] + diff1[0]) + "," + (light[1] + diff1[1]);
        }

    graph = rotateClockwise(graph);

    if (n === 3)
        graph = flipHorizontal(graph);
    }

    return;
}