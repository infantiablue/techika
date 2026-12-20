---
title: 'Tool use in the browser: function calling and structural-tag tool use with WebLLM'
description: 'Build a local CSV chart with WebLLM. Compare its built-in function calling, JSON tool calls, and structural tags, then validate and run the same tool in JavaScript.'
author: Truong Phan
type: article
status: draft
date: '2026-12-13'
tags:
  - ai
  - webllm
  - javascript
  - webgpu
---

I have a CSV of orders and I want to see how sales changed from week to week, leaving out refunded orders. I could open a spreadsheet, filter by status and build a pivot table. For this demo, I wanted to type “Show me weekly revenue, excluding refunds” and get the chart right there in the browser.

I don’t need the model to read the orders or do the math. I need it to turn that sentence into a request my JavaScript can run. Once the app knows which column to add and how to group the rows, the rest is ordinary code.

That leaves one question: what comes back from the model? WebLLM can give you a function call through its built-in `tools` API, or it can give you text shaped by a schema. I used the same chart to see what changes between those approaches and what stays the same.

## Try the CSV dashboard

[Get the demo and run it locally](https://github.com/infantiablue/webllm-csv-demo). Open `index.html` in desktop Chrome, or run `python3 -m http.server 8000 --bind 127.0.0.1` from the repo and open `http://localhost:8000`.

1. Run **Weekly revenue, excluding refunds**. The sample chart totals **$3,099**, and the working copy still has all 15 rows. In this preset, “excluding refunds” means skipping refunded rows, not subtracting refunds to calculate net revenue.
2. Switch from **JSON tool call** to **Structural tags** and run it again. Replay uses prewritten calls, so you can compare the output without downloading anything. JavaScript still calculates the chart from the rows.
3. Upload [`examples/sales.csv`](https://github.com/infantiablue/webllm-csv-demo/blob/main/examples/sales.csv). Enable live inference and type `plot SALES daily`. The chart should show **9** on January 1 and **7** on January 2. Look at the model output to see which columns it picked.

The demo uses WebLLM `0.2.89`. Desktop Chrome with WebGPU and `shader-f16` worked in my tests. The picker offers Qwen2.5-0.5B (~278 MB of weights), Qwen2.5-1.5B (~869 MB), and Qwen3.5-4B (~2.37 GB). Both output formats use the model you select. The built-in `tools` example below is separate; the dashboard does not run it.[[5]](https://github.com/mlc-ai/web-llm/blob/v0.2.89/src/config.ts)

I verified both live formats with the 1.5B and 4B models. My first 4B download needed a retry. That was enough to keep the smaller model as the default. This isn’t a speed or accuracy benchmark.

## Give the model one job

For the walkthrough, I’ll use `chart_csv` with four arguments. Ask it to sum `SALES`, group by `ORDERDATE`, and put timestamps from the same calendar day into the same bucket. The model gets the headers and their types. It doesn’t get the rows.

These snippets share the definitions below. They focus on the **daily sales** case; the demo has a broader schema for category charts, counts, averages, and other calendar periods. For the live snippets, load `CreateMLCEngine` from WebLLM in a browser module:

```js
import { CreateMLCEngine } from 'https://cdn.jsdelivr.net/npm/@mlc-ai/web-llm@0.2.89/lib/index.js';
```

```js
const prompt = 'Plot total SALES by calendar day using ORDERDATE.';
const user = {
  role: 'user',
  content: 'Columns: SALES (number), ORDERDATE (date). ' + prompt,
};
const parameters = {
  type: 'object',
  properties: {
    op: { type: 'string', enum: ['sum'] },
    value: { type: 'string', enum: ['SALES'] },
    group: { type: 'string', enum: ['ORDERDATE'] },
    bucket: { type: 'string', enum: ['day'] },
  },
  required: ['op', 'value', 'group', 'bucket'],
  additionalProperties: false,
};
const callSchema = {
  type: 'object',
  properties: {
    name: { type: 'string', enum: ['chart_csv'] },
    arguments: parameters,
  },
  required: ['name', 'arguments'],
  additionalProperties: false,
};
```

I’ve pinned each argument here so it’s easy to follow the same request through all three formats. In the dashboard, the allowed values come from the uploaded file and the request. If someone asks for a daily chart and there is no date column, the app can stop before it calls the model.

## Built-in function calling: `tools` in, `tool_calls` out

WebLLM’s built-in function calling takes a `tools` array. Each item describes a function, including its name, purpose, and parameter schema. The SDK returns the proposed calls in `message.tool_calls`. It does not execute any JavaScript for you.[[1]](https://github.com/mlc-ai/web-llm/tree/v0.2.89/examples/function-calling)[[2]](https://github.com/mlc-ai/web-llm/blob/v0.2.89/src/openai_api_protocols/chat_completion.ts)

```js
const hermes = await CreateMLCEngine('Hermes-2-Pro-Mistral-7B-q4f16_1-MLC');
const response = await hermes.chat.completions.create({
  messages: [{ ...user }],
  tools: [{
    type: 'function',
    function: {
      name: 'chart_csv',
      description: 'Sum numeric sales by calendar day.',
      parameters,
    },
  }],
  tool_choice: 'auto',
  stream: false,
  temperature: 0,
  max_tokens: 192,
});
const choice = response.choices[0];
if (!choice || choice.finish_reason === 'length') {
  throw new Error('No complete response');
}
const call = readNative(choice.message.tool_calls);
```

In `0.2.89`, the built-in path only accepts five Hermes model IDs. It injects its own system message and sets a fixed JSON output schema. Don’t pass your own system message or `response_format` in this request. The tool parameter rules are included in the prompt; the engine’s fixed schema leaves the contents of `arguments` open. That’s why I still validate the values in the app.[[2]](https://github.com/mlc-ai/web-llm/blob/v0.2.89/src/openai_api_protocols/chat_completion.ts)[[5]](https://github.com/mlc-ai/web-llm/blob/v0.2.89/src/config.ts)

The first detail that tripped me up was `function.arguments`. It looks like JSON inside JSON because it **is a string**. Decode it once with `JSON.parse`. Here’s the adapter for this example, where the app expects only one call:

```js
function readNative(calls) {
  if (calls?.length !== 1 || calls[0]?.type !== 'function') {
    throw new Error('Expected one function call');
  }
  const { name, arguments: args } = calls[0].function;
  if (typeof args !== 'string') throw new Error('Expected JSON arguments');
  return { name, arguments: JSON.parse(args) };
}
```

A production loop might accept several calls or return a tool result to the model for another round. This dashboard doesn’t need a second model turn. It can draw the chart as soon as it has a valid request. The upstream examples show additional request and response flows.[[1]](https://github.com/mlc-ai/web-llm/tree/v0.2.89/examples/function-calling)[[3]](https://github.com/mlc-ai/web-llm/tree/v0.2.89/examples/structural-tag-tool-use)

## Structural tags: constrain what goes inside the tag

A structural tag describes a part of the generated text. In this example the response must start with `<tool_call>`, contain JSON matching `callSchema`, and end with `</tool_call>`. The grammar constrains generation; the opening and closing tags aren’t merely instructions in the prompt.[[3]](https://github.com/mlc-ai/web-llm/tree/v0.2.89/examples/structural-tag-tool-use)[[4]](https://xgrammar.mlc.ai/docs/latest/structural_tag/structural_tag.html)

```js
const qwen = await CreateMLCEngine('Qwen2.5-0.5B-Instruct-q4f16_1-MLC');
const response = await qwen.chat.completions.create({
  messages: [
    { role: 'system', content: 'Return one chart_csv call in <tool_call> tags. Use sum, SALES, ORDERDATE, and day for daily sales.' },
    user,
  ],
  response_format: {
    type: 'structural_tag',
    structural_tag: {
      type: 'structural_tag',
      format: {
        type: 'tag',
        begin: '<tool_call>',
        content: { type: 'json_schema', json_schema: callSchema },
        end: '</tool_call>',
      },
    },
  },
  stream: false,
  temperature: 0,
  max_tokens: 192,
});
const choice = response.choices[0];
if (!choice || choice.finish_reason === 'length') {
  throw new Error('No complete response');
}
const call = readTagged(choice.message.content);
```

The outer `type` selects the API response format. The inner `type` identifies the structural tag definition. There’s no `tools` array and no `message.tool_calls` here. Read `message.content`, check the boundaries, and decode what’s between them.[[2]](https://github.com/mlc-ai/web-llm/blob/v0.2.89/src/openai_api_protocols/chat_completion.ts)[[3]](https://github.com/mlc-ai/web-llm/tree/v0.2.89/examples/structural-tag-tool-use)

```js
function readTagged(text) {
  const value = text?.trim() ?? '';
  const begin = '<tool_call>';
  const end = '</tool_call>';
  if (!value.startsWith(begin) || !value.endsWith(end)) {
    throw new Error('Expected one complete tool-call block');
  }
  return JSON.parse(value.slice(begin.length, -end.length));
}
```

I use a required tag because the example is a chart request with known columns. For a chat interface that can answer without calling anything, don’t use this exact grammar as the default. Give the model a no-call path or decide whether a chart request is in scope before asking for a tool call. Forcing the response shape doesn’t make the chosen action correct.[[4]](https://xgrammar.mlc.ai/docs/latest/structural_tag/structural_tag.html)

## Plain JSON: the comparison the demo actually runs

If the whole response is one object, tags are optional. Use the same Qwen engine, prompt, and schema, but set `response_format` to `json_object`. WebLLM expects the schema as a string for this mode.[[2]](https://github.com/mlc-ai/web-llm/blob/v0.2.89/src/openai_api_protocols/chat_completion.ts)[[6]](https://github.com/mlc-ai/web-llm/tree/v0.2.89/examples/json-schema)

```js
const response = await qwen.chat.completions.create({
  messages: [
    { role: 'system', content: 'Return one chart_csv request as JSON with name and arguments. Use sum, SALES, ORDERDATE, and day for daily sales.' },
    user,
  ],
  response_format: { type: 'json_object', schema: JSON.stringify(callSchema) },
  stream: false,
  temperature: 0,
  max_tokens: 192,
});
const choice = response.choices[0];
if (!choice || choice.finish_reason === 'length' || !choice.message.content) {
  throw new Error('No complete response');
}
const call = JSON.parse(choice.message.content);
```

That’s manual function calling: the model returns a request and my app interprets it. It’s not the built-in `tools` API under a different label. With Qwen3.5-4B, I also saw an empty `<think>` block before the response even when I set `extra_body: { enable_thinking: false }`. The demo shows that raw response and removes only the known empty prefix before parsing. It doesn’t search arbitrary text for something that looks like JSON.

## How function calling and structural tags fit together

| | Function calling | Structural tags |
| --- | --- | --- |
| Purpose | Let the model ask the app to run a named function. | Control what the model can write in a tagged part of its response. |
| Output | A function name and arguments, such as `chart_csv` with `bucket: 'day'`. | Text like `<tool_call>{...}</tool_call>`, with a schema for the JSON inside. |
| What it is | A way for the model to request an action. The app decides whether to run it. | A way to constrain generated text. A tagged block doesn’t run anything. |
| How they relate | A tool request can be sent as plain JSON, tagged text, or a tool-call object from the SDK. | A tag can carry a tool request, but it can also mark other content, such as a chart caption. |

In this demo, `<tool_call>` marks the part I want JavaScript to parse. The schema inside the tag controls what can go there. Tags alone don’t enforce a schema, and even a call that matches the schema can still ask for the wrong column.[[2]](https://github.com/mlc-ai/web-llm/blob/v0.2.89/src/openai_api_protocols/chat_completion.ts)[[4]](https://xgrammar.mlc.ai/docs/latest/structural_tag/structural_tag.html)

For the CSV dashboard, I’d start with a plain JSON tool call because the whole response is one object. I’d use tags if I wanted a reporting chat to separate a written explanation from a chart request. I’d reach for WebLLM’s built-in `tools` API if I already had code that handles `message.tool_calls` and was using a supported model.

## Validate before touching the data

All three adapters lead to the same decision. For the fixed example, the only permitted call is `chart_csv` with precisely the four arguments we supplied. The dashboard also checks that the chosen headers exist, that the grouping column has the right type, and that the proposed chart fits the request. A schema can prevent `bucket: 'quarter'`, but it can’t tell you whether the person asked for `ORDERDATE` or `SHIPDATE`.

```js
function validateDailySales(call) {
  const expected = { op: 'sum', value: 'SALES', group: 'ORDERDATE', bucket: 'day' };
  const args = call?.arguments;
  if (call?.name !== 'chart_csv' || !args || Array.isArray(args) ||
      Object.keys(args).length !== 4 ||
      !Object.entries(expected).every(([key, value]) =>
        Object.hasOwn(args, key) && args[key] === value)) {
    throw new Error('Call is outside the daily sales request');
  }
  return args;
}
```

Once the call is valid, JavaScript does the work. For `examples/sales.csv` it groups two January 1 rows into `9.00` and leaves January 2 at `7.00`. For real uploads, I keep the date written in the file and ask for a format when slash dates are ambiguous. The model doesn’t decide whether `03/04/2026` means March 4 or April 3.

There’s one other test I keep in the dashboard. Reset to sample orders and ask it to remove refund rows. The app lists the rows and waits. Running a chart never removes them, and even an approved edit changes only the working copy. If you export it, you get a new file. The source CSV is untouched.

## Bottom line

Function calling is how the model asks my app to do something. Structural tags are one way to format that request and constrain what can go inside it. In the demo, Qwen can ask for the same chart in plain JSON or inside `<tool_call>` tags. Once JavaScript reads the request, the code that draws the chart is the same.

For one chart request, I’d use plain JSON. I’d add tags if the response needed to separate a chart request from an explanation for the reader. If I already had an app that reads `message.tool_calls` and a model WebLLM supports for built-in function calling, I’d use the `tools` API.

Whichever format I use, I’d test what happens when the CSV has both `ORDERDATE` and `SHIPDATE`. Both are valid date columns. If the user asks for daily sales and the app can’t tell which one they mean, I’d have it ask before drawing the chart.

## Sources

[1] https://github.com/mlc-ai/web-llm/tree/v0.2.89/examples/function-calling
[2] https://github.com/mlc-ai/web-llm/blob/v0.2.89/src/openai_api_protocols/chat_completion.ts
[3] https://github.com/mlc-ai/web-llm/tree/v0.2.89/examples/structural-tag-tool-use
[4] https://xgrammar.mlc.ai/docs/latest/structural_tag/structural_tag.html
[5] https://github.com/mlc-ai/web-llm/blob/v0.2.89/src/config.ts
[6] https://github.com/mlc-ai/web-llm/tree/v0.2.89/examples/json-schema