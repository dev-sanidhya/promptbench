# promptbench

Define test cases with must-include and must-avoid rules, paste the outputs from prompt A and prompt B, and see which one passes more, case by case.

Changing a prompt without a test set is guessing. PromptBench takes your test cases (words the answer must contain, words it must avoid, a length limit, a JSON requirement) and the outputs of two prompt versions, then scores each version and shows exactly which cases each one fails. Runs in your browser.

## Run it

Open `index.html`. No build step, nothing leaves the browser.

## Tests

```bash
node test.js
```

The tests load the same logic the page runs (`core.js`, embedded in `index.html`) and check it against hand-computed cases, edge cases and the built-in sample.

## Scope

Rule-based checks. They catch format and content regressions, not tone or style.
