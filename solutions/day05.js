function pressButton(value, button, maxValue) {
    let nextValue = value;

    if (button === "[oct]")
        nextValue = parseInt(value.toString(8));
    else if (button === "[bksp]")
        nextValue = Math.floor(value / 10);
    else if (button.includes("->"))
        nextValue = parseInt(value.toString().replaceAll(button[1],
            button[4]));
    else if (button.includes("/"))
        nextValue = Math.floor(value / Number(button.slice(2, -1)));
    else if (button.includes("*"))
        nextValue = value * Number(button.slice(2, -1));
    else
        nextValue = parseInt(value.toString() + button.slice(1, -1));

    return nextValue > maxValue ? value : nextValue;
}

function getUniqueValues(buttons, limit, maxValue) {
    const uniqueValues = new Set([0]);
    let currentValues = new Set([0]);

    for (let i = 0; i < limit && currentValues.size > 0; i++) {
        const nextValues = new Set();

        for (const value of currentValues) {
            for (const button of buttons) {
                const nextValue = pressButton(value, button, maxValue);

                if (!uniqueValues.has(nextValue)) {
                    uniqueValues.add(nextValue);
                    nextValues.add(nextValue);
                }
            }
        }

        currentValues = nextValues;
    }

    return uniqueValues;
}

export function part1(input) {
    const buttons = input.trim().split(/\s+/);
    const uniqueValues = getUniqueValues(buttons, 3, Infinity);

    let sumUniqueValues = 0;

    for (const value of uniqueValues)
        sumUniqueValues += value;

    return sumUniqueValues;
}

export function part2(input) {
    const buttons = input.trim().split(/\s+/);
    const uniqueValues = getUniqueValues(buttons, Infinity, 9999);

    let sumUniqueValues = 0;

    for (const value of uniqueValues)
        sumUniqueValues += value;

    return sumUniqueValues;
}