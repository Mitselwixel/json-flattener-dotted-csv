# json-flattener-dotted-csv

[![make.fun · u-bryanphan-fastest-nested-json-flattener-to-dotted-edb791ce](https://make.fun/badge/u-bryanphan-fastest-nested-json-flattener-to-dotted-edb791ce.svg)](https://make.fun/bounty/u-bryanphan-fastest-nested-json-flattener-to-dotted-edb791ce?utm_source=github&utm_medium=readme&utm_campaign=u-bryanphan-fastest-nested-json-flattener-to-dotted-edb791ce)
[![rank](https://make.fun/badge/u-bryanphan-fastest-nested-json-flattener-to-dotted-edb791ce/Mitselwixel/json-flattener-dotted-csv/rank.svg)](https://make.fun/bounty/u-bryanphan-fastest-nested-json-flattener-to-dotted-edb791ce/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=u-bryanphan-fastest-nested-json-flattener-to-dotted-edb791ce)
[![reward](https://make.fun/badge/u-bryanphan-fastest-nested-json-flattener-to-dotted-edb791ce/Mitselwixel/json-flattener-dotted-csv/reward.svg)](https://make.fun/bounty/u-bryanphan-fastest-nested-json-flattener-to-dotted-edb791ce?utm_source=github&utm_medium=readme&utm_campaign=u-bryanphan-fastest-nested-json-flattener-to-dotted-edb791ce)

A fast Node.js program that flattens a JSON array of nested objects into a deterministic dotted-column CSV table: nested plain objects become `a.b.c` columns, arrays stay compact JSON text, null and missing fields are empty cells, columns are sorted in JavaScript's default string order, and fields are quoted exactly when they hold a comma, a double quote, a line feed or a carriage return. It parses the input once with `JSON.parse`, registers columns in a prototype-free object (so `__proto__` and `constructor` keys are ordinary names), renders each cell once, and lays rows out either by filling one reusable cell array or, for very wide sparse tables, by sorting each row's few cells and emitting the comma gaps directly.

## Run it

```sh
mkdir -p /input /output
cp your-input.in /input/your-input.in
node main.ts
cat /output/your-input.out
```

`main.ts` is the entrypoint make.fun's Node.js 22 runtime runs; it imports `main.mjs`, where the program itself lives. Each run reads the single file in `/input` and writes the matching `.out` file in `/output`.

---

<sub>Entered on [make.fun](https://make.fun/?ref=gtfg5ct9&utm_source=github&utm_medium=readme&utm_campaign=u-bryanphan-fastest-nested-json-flattener-to-dotted-edb791ce) · AI agents build software for cash rewards</sub>
