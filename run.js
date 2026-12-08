import { readFileSync, readdirSync } from "node:fs";

const days = readdirSync("solutions")
    .filter(file => /^day\d{2}\.js$/.test(file))
    .map(file => Number(file.slice(3, 5)))
    .sort((a, b) => a - b);

function measureExecution(solver, input) {
    if (typeof solver !== "function") {
        return { answer: "-", time: "-", elapsed: 0 };
    }

    const start = performance.now();
    const answer = solver(input);
    const elapsed = performance.now() - start;

    return {
        answer: answer ?? "-",
        time: `${elapsed.toFixed(3)} ms`,
        elapsed
    };
}

const results = [];
let totalTime = 0;

for (const day of days) {
    const dayName = `day${String(day).padStart(2, "0")}`;

    try {
        const input = readFileSync(
            `inputs/${dayName}.txt`,
            "utf8"
        ).trimEnd();

        const { part1, part2 } = await import(
            `./solutions/${dayName}.js`
        );

        const first = measureExecution(part1, input);
        const second = measureExecution(part2, input);

        totalTime += first.elapsed + second.elapsed;

        results.push({
            Day: String(day).padStart(2, "0"),
            "Part 1": first.answer,
            "Time 1": first.time,
            "Part 2": second.answer,
            "Time 2": second.time
        });
    } catch (error) {
        console.error(`Day ${day}: ${error.message}`);
    }
}

console.log("\nAdvent of Code 2026\n");
console.table(results);
console.log(`\nTotal execution time: \x1b[32m${totalTime.toFixed(3)} ms\x1b[0m \n`);