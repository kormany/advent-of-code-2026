function getCharacter(seed, index) {
    while (index >= seed.length) {
        const position = index - seed.length;
        const step = Math.floor((Math.sqrt(8 * position + 1) - 1) / 2) + 1;
        const blockStart = (step - 1) * step / 2;
        const offset = position - blockStart;
        index = 2 * (step - 1) - offset;
    }

    return seed[index];
}

export function part1(input) {
    const data = input.trim().split(/\r?\n/).map(line => line.split(/\s+/));
    let string = data[0][1];
    const start = parseInt(data[1][2]);
    const end = start + parseInt(data[2][2]) - 1;
    let i = 0;

    while (string.length < end) {
        string += string.substring(i, 2 * i + 1).split('').reverse().join('');
        i++;
    }

    return string.substring(start - 1, end);
};

export function part2(input) {
    const data = input.trim().split(/\r?\n/).map(line => line.split(/\s+/));
    let seed = data[0][1];
    const start = parseInt(data[1][2]);
    const length = parseInt(data[2][2]);

    const startIndex = Number(start) + 100_000_000_000_000 - 1;

    let password = "";

    for (let i = 0; i < Number(length); i++)
        password += getCharacter(seed, startIndex + i);

    return password;
};