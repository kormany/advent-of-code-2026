function getTrace(mainboard, x, y) {
    const traces = {
        "|": [true, false, true, false],
        "-": [false, true, false, true],
        "F": [false, true, true, false],
        "7": [false, false, true, true],
        "L": [true, true, false, false],
        "J": [true, false, false, true]
    };

    let neighbors = [true, true, true, true];
    let required = [false, false, false, false];

    if (x - 1 < 0 ||
        mainboard[x - 1][y] == "#" ||
        mainboard[x - 1][y] == "-" ||
        mainboard[x - 1][y] == "L" ||
        mainboard[x - 1][y] == "J") {
        neighbors[0] = false;
    } else if (mainboard[x - 1][y] != ".") {
        required[0] = true;
    }

    if (y + 1 >= mainboard[0].length ||
        mainboard[x][y + 1] == "#" ||
        mainboard[x][y + 1] == "|" ||
        mainboard[x][y + 1] == "F" ||
        mainboard[x][y + 1] == "L") {
        neighbors[1] = false;
    } else if (mainboard[x][y + 1] != ".") {
        required[1] = true;
    }

    if (x + 1 >= mainboard.length ||
        mainboard[x + 1][y] == "#" ||
        mainboard[x + 1][y] == "-" ||
        mainboard[x + 1][y] == "F" ||
        mainboard[x + 1][y] == "7") {
        neighbors[2] = false;
    } else if (mainboard[x + 1][y] != ".") {
        required[2] = true;
    }

    if (y - 1 < 0 ||
        mainboard[x][y - 1] == "#" ||
        mainboard[x][y - 1] == "|" ||
        mainboard[x][y - 1] == "7" ||
        mainboard[x][y - 1] == "J") {
        neighbors[3] = false;
    } else if (mainboard[x][y - 1] != ".") {
        required[3] = true;
    }

    if (required.filter(value => value).length == 2) {
        neighbors = required;
    }

    for (const trace in traces) {
        if (traces[trace].every((value, i) => value === neighbors[i]))
            return trace;
    }

    return ".";
}

function getPrintTime(mainboard) {
    const costs = {
        "|": 2,
        "-": 3,
        "F": 5,
        "7": 7,
        "L": 11,
        "J": 13
    };
    let printTime = 0;

    for (let i = 0; i < mainboard.length; i++) {
        for (let j = 0; j < mainboard[0].length; j++) {
            if (mainboard[i][j] == "#" || mainboard[i][j] == ".") continue;
            const factor = 1 + i + 1000 * j;
            printTime += costs[mainboard[i][j]] * factor;
        }
    }

    return printTime;
}

const directions = [
    [-1, 0],
    [0, 1],
    [1, 0],
    [0, -1]
];

function repair(connections) {
    let changed;

    do {
        changed = false;
        for (let i = 0; i < connections.length; i++) {
            for (let j = 0; j < connections[0].length; j++) {
                const cell = connections[i][j];
                if (cell == null) continue;

                for (let d = 0; d < 4; d++) {
                    const x = i + directions[d][0];
                    const y = j + directions[d][1];
                    let value = false;

                    if (x >= 0 && x < connections.length &&
                        y >= 0 && y < connections[0].length &&
                        connections[x][y] != null) {
                        value = connections[x][y][(d + 2) % 4];
                    }

                    if (value == null || cell[d] === value) continue;
                    if (cell[d] != null) return false;

                    cell[d] = value;
                    changed = true;
                }

                const required = cell.filter(value => value === true).length;
                const blocked = cell.filter(value => value === false).length;

                if (required > 2 || blocked > 2) return false;

                for (let d = 0; d < 4; d++) {
                    if (cell[d] != null) continue;

                    if (required == 2) {
                        cell[d] = false;
                        changed = true;
                    } else if (blocked == 2) {
                        cell[d] = true;
                        changed = true;
                    }
                }
            }
        }
    } while (changed);

    return true;
}

function preventLoops(connections, traceCount) {
    const width = connections[0].length;
    const visited = new Set();
    let changed = false;

    for (let i = 0; i < connections.length; i++) {
        for (let j = 0; j < width; j++) {
            const start = i * width + j;
            if (connections[i][j] == null || visited.has(start)) continue;

            const group = new Set([start]);
            let closed = true;

            for (const id of group) {
                const x = Math.floor(id / width);
                const y = id % width;
                const cell = connections[x][y];

                if (cell.filter(value => value === true).length != 2)
                    closed = false;

                for (let d = 0; d < 4; d++) {
                    if (cell[d] !== true) continue;

                    const nx = x + directions[d][0];
                    const ny = y + directions[d][1];

                    group.add(nx * width + ny);
                }

                visited.add(id);
            }

            if (group.size == traceCount) continue;
            if (closed) return null;

            for (const id of group) {
                const x = Math.floor(id / width);
                const y = id % width;

                for (let d = 0; d < 4; d++) {
                    if (connections[x][y][d] != null) continue;

                    const nx = x + directions[d][0];
                    const ny = y + directions[d][1];

                    if (group.has(nx * width + ny)) {
                        connections[x][y][d] = false;
                        changed = true;
                    }
                }
            }
        }
    }

    return changed;
}

function solve(connections, traceCount) {
    let changed;

    do {
        if (!repair(connections)) return null;

        changed = preventLoops(connections, traceCount);

        if (changed == null) return null;

    } while (changed);

    for (let i = 0; i < connections.length; i++) {
        for (let j = 0; j < connections[0].length; j++) {
            const cell = connections[i][j];
            if (cell == null) continue;

            const d = cell.indexOf(null);
            if (d == -1) continue;

            for (const value of [true, false]) {
                const copy = connections.map(row =>
                    row.map(cell => cell == null ? null : cell.slice()));

                copy[i][j][d] = value;

                const result = solve(copy, traceCount);

                if (result != null) return result;
            }

            return null;
        }
    }

    return connections;
}

export function part1(input) {
    const mainboard = input.trim().split(/\r?\n/).map(line => line.split(""));
    let changed;

    do {
        changed = false;
        for (let i = 0; i < mainboard.length; i++) {
            for (let j = 0; j < mainboard[0].length; j++) {
                if (mainboard[i][j] == ".") {
                    mainboard[i][j] = getTrace(mainboard, i, j);
                    if (mainboard[i][j] != ".") changed = true;
                }
            }
        }

    } while (changed);

    return getPrintTime(mainboard);
}

export function part2(input) {
    const traces = {
        "|": [true, false, true, false],
        "-": [false, true, false, true],
        "F": [false, true, true, false],
        "7": [false, false, true, true],
        "L": [true, true, false, false],
        "J": [true, false, false, true]
    };

    const mainboard = input.trim().split(/\r?\n/).map(line => line.split(""));
    const connections = [];
    let traceCount = 0;

    for (let i = 0; i < mainboard.length; i++) {
        connections[i] = [];
        for (let j = 0; j < mainboard[0].length; j++) {
            const trace = mainboard[i][j];

            if (trace == "#") {
                connections[i][j] = null;
            } else {
                traceCount++;

                if (trace == ".") {
                    connections[i][j] = [null, null, null, null];
                } else {
                    connections[i][j] = traces[trace].slice();
                }
            }
        }
    }

    const result = solve(connections, traceCount);

    for (let i = 0; i < mainboard.length; i++) {
        for (let j = 0; j < mainboard[0].length; j++) {
            if (mainboard[i][j] != ".") continue;

            for (const trace in traces) {
                if (traces[trace].every((value, d) => value === result[i][j][d])) {
                    mainboard[i][j] = trace;
                    break;
                }
            }
        }
    }

    return getPrintTime(mainboard);
}