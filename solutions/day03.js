export function part1(input) {
    input = input.trim().split(/\r?\n/).map(line => line.split(""));
    let sumSquares = 0;

    for (let i = 0; i < input.length - 1; i++) {
        for (let j = 0; j < input[0].length - 1; j++) {
            if (input[i][j] === "#") {
                for (let k = 1; j + k < input[0].length
                    && i + k < input.length; k++) {
                    if (input[i][j + k] === "#"
                        && input[i + k][j] === "#"
                        && input[i + k][j + k] === "#")
                        sumSquares += 1;
                }
            }
        }
    }

    return sumSquares;
}

export function part2(input) {
    input = input.trim().split(/\r?\n/).map(line => line.split(""));
    let sumSquares = 0;

    for (let i = 0; i < input.length - 1; i++) {
        for (let j = 0; j < input[0].length - 1; j++) {
            if (input[i][j] === "#") {
                for (let k = 1; k < input[0].length; k++) {
                    for (let l = 0; l < k && j - l >= 0; l++) {
                        if (i + l >= 0 && i + l < input.length
                            && i + k - l >= 0 && i + k - l < input.length
                            && i + k >= 0 && i + k < input.length
                            && j + k - l >= 0 && j + k - l < input[0].length
                            && j - l >= 0 && j - l < input[0].length
                            && input[i + l][j + k - l] === "#"
                            && input[i + k - l][j - l] === "#"
                            && input[i + k][j + k - 2 * l] === "#")
                            sumSquares += 1;
                    }
                }
            }
        }
    }

    return sumSquares;
}