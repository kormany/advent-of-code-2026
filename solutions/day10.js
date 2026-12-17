function getInstructions(x, y, map) {
    const directions = [[-1, 0], [0, 1], [1, 0], [0, -1]];
    const queue = [[x, y, 0]];
    const visited = new Set([`${x},${y}`]);

    for (let i = 0; i < queue.length; i++) {
        const [x, y, steps] = queue[i];

        if (map[x][y] == "S") return steps;

        for (const [dx, dy] of directions) {
            const nx = x + dx;
            const ny = y + dy;

            if (nx < 0 || nx >= map.length ||
                ny < 0 || ny >= map[0].length ||
                map[nx][ny] == "#") continue;

            const key = `${nx},${ny}`;

            if (visited.has(key)) continue;

            visited.add(key);
            queue.push([nx, ny, steps + 1]);
        }
    }

    return Infinity;
}

function getRobots(map) {
    const positions = [];

    for (let i = 0; i < map.length; i++) {
        for (let j = 0; j < map[0].length; j++) {
            if (map[i][j] == "@")
                positions.push([i, j]);
        }
    }

    return positions;
}

function getRobotArea(map, start) {
    const directions = [[-1, 0], [0, 1], [1, 0], [0, -1]];
    const positions = [start];
    const ids = new Map([[start.join(","), 0]]);
    const moves = [];
    const previous = [];
    const goals = [];

    for (let i = 0; i < positions.length; i++) {
        const [x, y] = positions[i];

        if (map[x][y] == "S") goals.push(i);

        moves[i] = [];

        for (let d = 0; d < 4; d++) {
            const nx = x + directions[d][0];
            const ny = y + directions[d][1];

            if (nx < 0 || nx >= map.length ||
                ny < 0 || ny >= map[0].length ||
                map[nx][ny] == "#") {
                moves[i][d] = i;
                continue;
            }

            const key = `${nx},${ny}`;

            if (!ids.has(key)) {
                ids.set(key, positions.length);
                positions.push([nx, ny]);
            }

            moves[i][d] = ids.get(key);
        }
    }

    for (let i = 0; i < positions.length; i++) {
        previous.push([[], [], [], []]);
    }

    for (let i = 0; i < positions.length; i++) {
        for (let d = 0; d < 4; d++) {
            previous[moves[i][d]][d].push(i);
        }
    }

    return { moves, previous, goals };
}

function getPairDistances(a, b) {
    const width = b.moves.length;
    const distances = new Int32Array(a.moves.length * width).fill(-1);
    const queue = [];

    for (const x of a.goals) {
        for (const y of b.goals) {
            const id = x * width + y;
            distances[id] = 0;
            queue.push(id);
        }
    }

    for (let i = 0; i < queue.length; i++) {
        const id = queue[i];
        const x = Math.floor(id / width);
        const y = id % width;

        for (let d = 0; d < 4; d++) {
            for (const px of a.previous[x][d]) {
                for (const py of b.previous[y][d]) {
                    const next = px * width + py;

                    if (distances[next] != -1) continue;

                    distances[next] = distances[id] + 1;
                    queue.push(next);
                }
            }
        }
    }

    return distances;
}

function getEstimate(state, pairs) {
    let estimate = 0;

    for (const pair of pairs) {
        const index = state[pair.i] * pair.width + state[pair.j];
        const distance = pair.distances[index];

        if (distance == -1) return Infinity;

        estimate = Math.max(estimate, distance);
    }

    return estimate;
}

function getBroadcastInstructions(map, positions) {
    if (positions.length == 0) return 0;

    if (positions.length == 1) {
        const [x, y] = positions[0];
        return getInstructions(x, y, map);
    }

    const areas = positions.map(position => getRobotArea(map, position));
    const pairs = [];

    for (let i = 0; i < areas.length; i++) {
        for (let j = i + 1; j < areas.length; j++) {
            pairs.push({
                i,
                j,
                width: areas[j].moves.length,
                distances: getPairDistances(areas[i], areas[j])
            });
        }
    }

    const start = areas.map(() => 0);
    const initial = getEstimate(start, pairs);

    if (initial == Infinity) return Infinity;

    const queues = [];
    queues[initial] = [[start, 0]];

    const visited = new Map([[start.join(","), 0]]);

    let priority = initial;

    while (priority < queues.length) {
        if (!queues[priority] || queues[priority].length == 0) {
            priority++;
            continue;
        }

        const [state, steps] = queues[priority].pop();

        if (visited.get(state.join(",")) != steps) continue;

        if (getEstimate(state, pairs) == 0)
            return steps;

        for (let d = 0; d < 4; d++) {
            const next = state.map((p, i) => areas[i].moves[p][d]);
            const key = next.join(",");

            if (visited.has(key) && visited.get(key) <= steps + 1)
                continue;

            const estimate = getEstimate(next, pairs);

            if (estimate == Infinity) continue;

            const cost = steps + 1 + estimate;

            visited.set(key, steps + 1);

            if (!queues[cost]) queues[cost] = [];

            queues[cost].push([next, steps + 1]);
        }
    }

    return Infinity;
}

export function part1(input) {
    const maps = input.trim().split(/\r?\n\r?\n/)
        .map(map => map.split(/\r?\n/).map(line => line.split("")));
    let result = 1;

    for (const map of maps) {
        let sumInstructions = 0;
        for (let i = 0; i < map.length; i++) {
            for (let j = 0; j < map[0].length; j++) {
                if (map[i][j] == "@") {
                    sumInstructions += getInstructions(i, j, map);
                }
            }
        }
        result *= sumInstructions;
    }

    return result;
}

export function part2(input) {
    const maps = input.trim().split(/\r?\n\r?\n/)
        .map(map => map.split(/\r?\n/).map(line => line.split("")));
    let result = 1;

    for (const map of maps) {
        const positions = getRobots(map);
        result *= getBroadcastInstructions(map, positions);
    }

    return result;
}