function calculateShortestInstructionLength(line) {
    for (let i = 1; i < line.length; i++) {
        const pattern = new Array(i).fill("?");
        let isShortest = true;

        for (let j = 0; i * j < line.length; j++) {
            for (let k = 0; k < i && i * j + k < line.length; k++) {
                if (line[i * j + k] === "?")
                    continue;

                if (pattern[k] === "?")
                    pattern[k] = line[i * j + k];
                else if (pattern[k] !== line[i * j + k])
                    isShortest = false;
            }
        }

        if (isShortest) {
            return pattern.length;
        }
    }

    return line.length;
}

export function part1(input) {
    const lines = input.trim().split(/\r?\n/);
    const colors = ["r", "o", "y", "g", "b", "v"];
    let sumInstructions = 0;

    for (let line of lines) {
        sumInstructions += calculateShortestInstructionLength(line);
    }

    return sumInstructions;
}

export function part2(input) {
    let line = input.replace(/\s/g, "");
    return calculateShortestInstructionLength(line);
}