# Your first automated AI eval

This is the companion example for **AI evals: You're probably already doing them**. It turns the two fictional meeting-note exercises from the article into a tiny, repeatable evaluation using [Promptfoo](https://www.promptfoo.dev/), an open-source eval runner.

There are two test cases and three instruction variants:

- **Original prompt:** the original request, before adding the more explicit instructions.
- **Deliberately overfitted prompt:** the revised instructions, plus the harmful rule that excludes all survey-related tasks.
- **Revised prompt:** explicit instructions about outstanding actions and unknown owners/deadlines, without the harmful rule.

All variants use the same extra JSON output format so that a small deterministic checker can grade the results without paying for a separate AI judge. This is why the automated prompts are slightly different from the manual ones in the article.

## Run it locally using Ollama

You'll need:

- [Node.js and npm](https://nodejs.org/) for Promptfoo.
- [Ollama](https://ollama.com/) running on your own machine.
- A compatible model in Ollama. The example uses `qwen3-vl:4b-instruct`, which was already installed on the machine used to test it. If it's not on yours, you can download it (approximately 3.3 GB):

  ```sh
  ollama pull qwen3-vl:4b-instruct
  ```

Check the models you have available with `ollama list`. You can use another installed chat-capable model by changing the `providers` line in `promptfooconfig.yaml`.

Clone the repository and open the resulting directory:

```sh
git clone https://github.com/webchick/first-ai-eval.git
cd first-ai-eval
```

Then run:

```sh
npx promptfoo@0.122.0 eval --no-cache --no-share --max-concurrency 1 -o results.json
```

Then open the local results viewer:

```sh
npx promptfoo@0.122.0 view
```

The version is pinned to the version used to test the example. The first `npx` invocation may download Promptfoo from npm; an installed `promptfoo` command can also be used. If any tests fail, the eval command exits with a nonzero status on purpose. You can still open the viewer.

The local model needs no API key. Promptfoo's default usage telemetry is optional; to disable it and the update check on macOS/Linux, run `export PROMPTFOO_DISABLE_TELEMETRY=1 PROMPTFOO_DISABLE_UPDATE=1` before the commands. On PowerShell, set `$env:PROMPTFOO_DISABLE_TELEMETRY="1"` and `$env:PROMPTFOO_DISABLE_UPDATE="1"`. Sharing is disabled in the example.

## Or use a hosted model

If you have access to a hosted model API, replace the provider in `promptfooconfig.yaml` with the appropriate provider ID from the [Promptfoo provider documentation](https://www.promptfoo.dev/docs/providers/), and set its API key as an environment variable as documented there.

A paid chatbot subscription does not necessarily provide API access. Check your provider's pricing and billing before running hosted tests. The automated checker does not make additional model calls.

## What to look at

- `promptfooconfig.yaml`: the prompts, the two sets of notes, and the expected tasks, owners, and deadlines.
- `check-actions.js`: a small deterministic checker that handles these examples. The expected answers are passed to the checker, **not** to the model.
- `example-results.json`: the actual model outputs and pass/fail results from a local example run. Your results may differ.
- `results.json`: your own report, produced by the command above.
- `check-actions.test.js`: a few regression tests for the checker itself. Run them with `node --test check-actions.test.js` (no model required).

Look at the individual model outputs in the viewer. Does the checker agree with your judgment? Why did the deliberately overfitted prompt perform differently on the two examples?

The scorer checks for valid JSON, the expected number of items, recognizable task wording, and correct owners and deadlines. It is deliberately simple: phrase matching can't understand all possible paraphrases or detect every unsupported claim within a task. The example is not a production-ready meeting summarizer or semantic judge. Read the outputs as well as the pass/fail marks.

## Try a new case

Make up another small set of meeting notes and add it to the `tests` section of the YAML file. Specify the expected actions before running it. To try another instruction variant, add an entry to `prompts`.

The runner evaluates the prompt variants against the cases and models, and produces JSON results that other tools can read. Its YAML configuration and result schema are tool-specific; [Every Eval Ever](https://github.com/evaleval/every_eval_ever) is a separate shared schema for representing evaluation results across tools. No larger infrastructure is required for this example.
