export function part1(input) {
    const instructions = input.trim().split(/\r?\n/).map(line => {
        return line.split(" = ")[1].split(" if ")
            .map(part => part.split(" "));
    });
    let acc = 2026;

    for (const instruction of instructions) {
        if (instruction.length == 1 ||
            (instruction[1][1] == "<" && acc < parseInt(instruction[1][2])) ||
            (instruction[1][1] == ">" && acc > parseInt(instruction[1][2]))) {
            if (instruction[0][1] == "+") {
                if (instruction[0][0] == "acc") {
                    acc += parseInt(instruction[0][2]);
                } else {
                    acc = parseInt(instruction[0][0]) + acc;
                }
            } else {
                if (instruction[0][0] == "acc") {
                    acc -= parseInt(instruction[0][2]);
                } else {
                    acc = parseInt(instruction[0][0]) - acc;
                }
            }
        }
        console.log(acc);
    }

    return acc;
}

function mergeRanges(ranges) {
    ranges.sort((a, b) => a[0] - b[0]);
    const merged = [];

    for (const [min, max] of ranges) {
        if (min > max) continue;

        const last = merged.at(-1);

        if (last && min <= last[1] + 1) {
            last[1] = Math.max(last[1], max);
        } else {
            merged.push([min, max]);
        }
    }

    return merged;
}

export function part2(input) {
    const instructions = input.trim().split(/\r?\n/).map(line => {
        return line.split(" = ")[1].split(" if ")
            .map(part => part.split(" "));
    });

    let possible = [[2026, 2026]];

    for (const instruction of instructions.reverse()) {
        const previous = [];
        const [left, operator, right] = instruction[0];

        for (const [min, max] of possible) {
            let from, to;

            if (operator == "+") {
                const value = parseInt(left == "acc" ? right : left);
                from = min - value;
                to = max - value;
            } else if (left == "acc") {
                const value = parseInt(right);
                from = min + value;
                to = max + value;
            } else {
                const value = parseInt(left);
                from = value - max;
                to = value - min;
            }

            if (instruction.length == 1) {
                previous.push([from, to]);
            } else {
                const limit = parseInt(instruction[1][2]);

                if (instruction[1][1] == "<") {
                    previous.push([from, Math.min(to, limit - 1)]);
                    previous.push([Math.max(min, limit), max]);
                } else {
                    previous.push([Math.max(from, limit + 1), to]);
                    previous.push([min, Math.min(max, limit)]);
                }
            }
        }

        possible = mergeRanges(previous);
    }

    let result = 0;

    for (const [min, max] of possible) {
        result += max - min + 1;
    }

    return result;
}