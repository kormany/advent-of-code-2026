export function part1(input) {
    const idFrequencies = new Map();
    const ids = input.trim().split(/\r?\n/).map(Number);

    for (const id of ids) {
        idFrequencies.set(id, (idFrequencies.get(id) ?? 0) + 1);
    }

    let mostFrequent = [null, -Infinity];
    let secondMostFrequent = [null, -Infinity];
    let thirdMostFrequent = [null, -Infinity];

    for (const [id, frequency] of idFrequencies) {
        if (frequency > mostFrequent[1]) {
            thirdMostFrequent = secondMostFrequent;
            secondMostFrequent = mostFrequent;
            mostFrequent = [id, frequency];
        } else if (frequency > secondMostFrequent[1]) {
            thirdMostFrequent = secondMostFrequent;
            secondMostFrequent = [id, frequency];
        } else if (frequency > thirdMostFrequent[1]) {
            thirdMostFrequent = [id, frequency];
        }
    }

    return mostFrequent[0] * secondMostFrequent[0] * thirdMostFrequent[0];
}

export function part2(input) {
    const idFrequencies = new Map();
    const ids = input.trim().split(/\r?\n/).map(Number);

    for (const id of ids) {
        idFrequencies.set(id, (idFrequencies.get(id) ?? 0) + 1);
    }

    let leastFrequent = [null, Infinity];
    let secondLeastFrequent = [null, Infinity];
    let thirdLeastFrequent = [null, Infinity];

    for (const [id, frequency] of idFrequencies) {
        if (frequency < leastFrequent[1]) {
            thirdLeastFrequent = secondLeastFrequent;
            secondLeastFrequent = leastFrequent;
            leastFrequent = [id, frequency];
        } else if (frequency < secondLeastFrequent[1]) {
            thirdLeastFrequent = secondLeastFrequent;
            secondLeastFrequent = [id, frequency];
        } else if (frequency < thirdLeastFrequent[1]) {
            thirdLeastFrequent = [id, frequency];
        }
    }

    return leastFrequent[0] * secondLeastFrequent[0] * thirdLeastFrequent[0];
}