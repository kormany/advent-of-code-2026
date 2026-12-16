function find(id, instructions) {
    for (let instruction of instructions) {
        if (id == instruction[0]) {
            if (instruction[2] == 'at') {
                return instruction[3].split(",").map(Number);
            } else if (instruction[2] == 'between') {
                let x = find(instruction[3], instructions);
                let y = find(instruction[5], instructions);
                return [(x[0] + y[0]) / 2, (x[1] + y[1]) / 2];
            } else if (instruction[3] == 'from') {
                let x = find(instruction[4], instructions);
                let difference = instruction[2].split(",").map(Number);
                return [(x[0] + difference[0]), (x[1] + difference[1])];
            }
        }
    }
}

function findPosition(id, instructions) {
    const nodes = new Set();

    for (const instruction of instructions) {
        nodes.add(instruction[0]);

        if (instruction[2] == "between") {
            nodes.add(instruction[3]);
            nodes.add(instruction[5]);
        } else if (instruction[3] == "from") {
            nodes.add(instruction[4]);
        }
    }

    nodes.delete(id);
    nodes.add(id);

    const columns = new Map();

    for (const node of nodes)
        columns.set(node, columns.size);

    const n = nodes.size;
    const matrix = [];

    for (const instruction of instructions) {
        const row = new Array(n + 2).fill(0);
        const a = columns.get(instruction[0]);

        if (instruction[2] == "at") {
            row[a] = 1;
            const position = instruction[3].split(",").map(Number);
            row[n] = position[0];
            row[n + 1] = position[1];
        } else if (instruction[2] == "between") {
            row[a] = 2;
            row[columns.get(instruction[3])] -= 1;
            row[columns.get(instruction[5])] -= 1;
        } else if (instruction[3] == "from") {
            row[a] = 1;
            row[columns.get(instruction[4])] -= 1;
            const difference = instruction[2].split(",").map(Number);
            row[n] = difference[0];
            row[n + 1] = difference[1];
        }

        matrix.push(row);
    }

    let r = 0;

    for (let c = 0; c < n && r < matrix.length; c++) {
        let pivot = r;

        for (let i = r + 1; i < matrix.length; i++) {
            if (Math.abs(matrix[i][c]) > Math.abs(matrix[pivot][c]))
                pivot = i;
        }

        if (Math.abs(matrix[pivot][c]) < 0.0000000001)
            continue;

        [matrix[r], matrix[pivot]] = [matrix[pivot], matrix[r]];

        if (c == n - 1)
            return [matrix[r][n] / matrix[r][c],
                matrix[r][n + 1] / matrix[r][c]].map(value => {
                    const rounded = Math.round(value);
                    return Math.abs(value - rounded) < 1e-7 ? rounded : value;
                });

        for (let i = r + 1; i < matrix.length; i++) {
            if (Math.abs(matrix[i][c]) < 0.0000000001)
                continue;

            const factor = matrix[i][c] / matrix[r][c];

            for (let j = c; j < n + 2; j++)
                matrix[i][j] -= factor * matrix[r][j];
        }

        r++;
    }
}

export function part1(input) {
    input = input.trim().split(/\r?\n/);
    const instructions = new Set();

    for (let i = 0; i < input.length; i++) {
        instructions.add(input[i].split(" "));
    }

    const shovelLocation = find('SHOVEL', instructions);
    return `${shovelLocation.join(",")}`;
}

export function part2(input) {
    input = input.trim().split(/\r?\n/);
    const instructions = new Set();

    for (let i = 0; i < input.length; i++) {
        instructions.add(input[i].split(" "));
    }

    const location = findPosition("X", instructions);
    if (!location) throw new Error("Cannot determine X coordinates.");
    return location.join(",");
}
