# JVM Container Memory Calculator

Estimate how much memory a Java process really needs inside a container: heap, GC overhead, metaspace, code cache, thread stacks, direct buffers and other native memory, compared against the container memory limit.

**Use it online:** [opshubs.space/tools/jvm-container-memory-calculator/](https://opshubs.space/tools/jvm-container-memory-calculator/)

The online page also explains the formula, the assumptions behind each default and how to measure your own numbers.

## What it does

- Breaks a container memory limit into heap and the non-heap pools the JVM uses
- Works with either `-XX:MaxRAMPercentage` or a fixed `-Xmx`
- Shows the worst case when `-XX:MaxDirectMemorySize` is not set (the direct buffer cap then defaults to roughly the max heap size)
- Recommends a heap size and percentage that leaves your chosen safety margin

Useful when a Java pod keeps getting OOMKilled even though the heap looks fine.

## Run it locally

Everything runs in the browser with no dependencies, build step or tracking. Clone the repo and open `index.html`.

The calculation logic lives in `calc.js` and has no DOM dependencies. To run the tests (Node.js 18 or newer):

```sh
node test.js
```

It prints a success line when all assertions pass.

## Files

| File | Purpose |
|---|---|
| `index.html` | Standalone calculator page |
| `calc.js` | Pure calculation function |
| `test.js` | Unit tests for `calc.js` |

## Feedback

Found a wrong assumption or have real-world numbers that disagree with the estimate? Open an issue. Corrections backed by documentation or measurements are very welcome.

More free ops tools: [opshubs.space/tools](https://opshubs.space/tools/)

## License

MIT
