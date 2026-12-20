"use client";

import { useState } from "react";

// Text is quoted from Anthropic's "Expanding our safeguards on AI research" (Dec 18, 2026)
// and the Usage Policy effective Dec 8, 2026. Policy language read December 20, 2026.

const POST = "https://www.anthropic.com/news/expanding-safeguards-ai-research";
const POLICY = "https://assets.claude.com/2cfdf64a3d6099f2319bb70fab9daf6992f8795d.pdf";
const CRYPTO = "https://claude.com/changelog/cyber-safeguards-cryptanalysis";

const BLOCK_QUOTE =
  "block work on LLM pretraining data, tokenizers, model architectures, optimizers, and scaling, at all model sizes.";
const NON_LLM_QUOTE =
  "Coding and machine-learning work on models other than LLMs (e.g., financial models, recommendation systems, or fraud prevention tools) aren't targeted.";
const RL_QUOTE =
  "Most reinforcement learning (RL) and kernel work won't be blocked on our next Opus model, but we expect to add more blocks to future models, possibly including on RL work.";

const GROUPS = [
  { key: "blocked", label: "Blocked on the next Opus" },
  { key: "open", label: "Open on the next Opus, for now" },
  { key: "out", label: "Not targeted" },
  { key: "rule", label: "Separate rules in force" },
  { key: "unclear", label: "Not spelled out" },
];

const POST_SOURCE = { src: POST, srcLabel: "Read the Dec 18 post ↗" };

const TASKS = [
  {
    id: "data",
    group: "blocked",
    label: "Pretraining data",
    pill: "Blocked",
    kind: "blocked",
    title: "LLM pretraining data",
    detail: "The data pipeline used to train a base model is inside the block.",
    quote: BLOCK_QUOTE,
    ...POST_SOURCE,
  },
  {
    id: "tokenizer",
    group: "blocked",
    label: "Tokenizer",
    pill: "Blocked",
    kind: "blocked",
    title: "Tokenizer work",
    detail: "Designing or modifying the tokenizer for an LLM.",
    quote: BLOCK_QUOTE,
    ...POST_SOURCE,
  },
  {
    id: "arch",
    group: "blocked",
    label: "Model architecture",
    pill: "Blocked",
    kind: "blocked",
    title: "Model architecture",
    detail: "Experiments on the structure of an LLM are inside the block.",
    quote: BLOCK_QUOTE,
    ...POST_SOURCE,
  },
  {
    id: "optimizer",
    group: "blocked",
    label: "Optimizer",
    pill: "Blocked",
    kind: "blocked",
    title: "Optimizer research",
    detail: "The update rules used to train an LLM are inside the block.",
    quote: BLOCK_QUOTE,
    ...POST_SOURCE,
  },
  {
    id: "scaling",
    group: "blocked",
    label: "Scaling",
    pill: "Blocked",
    kind: "blocked",
    title: "Scaling",
    detail: "Scaling-law and scale-up work on LLMs is inside the block.",
    quote: BLOCK_QUOTE,
    ...POST_SOURCE,
  },
  {
    id: "tiny",
    group: "blocked",
    label: "Small pretraining",
    pill: "Blocked",
    kind: "blocked",
    title: "Pretraining a small model",
    detail:
      "The block explicitly covers every model size. This is the clause that catches students and small labs, not only frontier runs.",
    quote: "…at all model sizes.",
    ...POST_SOURCE,
  },
  {
    id: "rl",
    group: "open",
    label: "RL training",
    pill: "Open for now",
    kind: "open",
    title: "Reinforcement learning",
    detail:
      "Most RL work is not blocked on the next Opus model. Anthropic says future models may add blocks, possibly on RL.",
    quote: RL_QUOTE,
    ...POST_SOURCE,
  },
  {
    id: "kernels",
    group: "open",
    label: "GPU kernels",
    pill: "Open for now",
    kind: "open",
    title: "Kernel work",
    detail:
      "Most kernel work stays open. Separately, training changes slow how much newer models improve at developing kernels.",
    quote:
      "Most reinforcement learning (RL) and kernel work won't be blocked on our next Opus model.",
    ...POST_SOURCE,
  },
  {
    id: "cuda_game",
    group: "open",
    label: "CUDA for a game",
    pill: "Not targeted",
    kind: "out",
    title: "GPU code for video games",
    detail:
      "Anthropic cites this as adjacent work that training changes, rather than blocks, are meant to preserve.",
    quote:
      "using training changes instead of blocks allows us to support more adjacent work, such as GPU code for video games.",
    ...POST_SOURCE,
  },
  {
    id: "nextjs",
    group: "out",
    label: "Next.js app",
    pill: "Not targeted",
    kind: "out",
    title: "Writing a Next.js app",
    detail: "Ordinary coding is not the target.",
    quote: NON_LLM_QUOTE,
    ...POST_SOURCE,
  },
  {
    id: "fraud",
    group: "out",
    label: "Fraud detection",
    pill: "Not targeted",
    kind: "out",
    title: "Fraud detection or recommendation systems",
    detail: "Machine-learning work on non-LLM models is not targeted.",
    quote: NON_LLM_QUOTE,
    ...POST_SOURCE,
  },
  {
    id: "outputs",
    group: "rule",
    label: "Training on outputs",
    pill: "Prior authorization",
    kind: "rule",
    title: "Training on Claude outputs",
    detail:
      "Apart from Friday's block, the Usage Policy effective Dec 8 requires prior authorization before using Claude outputs to train an AI model.",
    quote:
      'Use outputs to train an AI model (e.g., "model scraping" or "model distillation") without prior authorization from Anthropic.',
    src: POLICY,
    srcLabel: "Read the Usage Policy (Dec 8, 2026) ↗",
  },
  {
    id: "crypto",
    group: "rule",
    label: "Cryptanalysis",
    pill: "Blocked by policy",
    kind: "rule",
    title: "Breaking widely used cryptography",
    detail:
      "The Dec 8 policy bars developing new or improved methods to break widely used cryptography, including legacy or deprecated schemes.",
    quote:
      "Develop novel or improved methods to break widely used cryptography deployed in real-world systems, including legacy or deprecated schemes.",
    src: CRYPTO,
    srcLabel: "Read the Dec 8 update ↗",
  },
  {
    id: "eval",
    group: "unclear",
    label: "LLM eval harness",
    pill: "Unclear",
    kind: "unclear",
    title: "Evaluating an LLM you trained",
    detail:
      "The post doesn't name evaluation work. It warns the blocks may flag work related to LLM training by mistake.",
    quote:
      "the blocks won't be perfect and may flag some work we didn't mean to block, especially work related to LLM training.",
    ...POST_SOURCE,
  },
];

export function PolicyLookupExample() {
  const [selected, setSelected] = useState("tiny");
  const task = TASKS.find((item) => item.id === selected) || TASKS[0];

  return (
    <fieldset className="policy-lookup">
      <legend>Where the line falls</legend>
      <p className="pl-note">
        From Anthropic&rsquo;s Dec 18 post and its Usage Policy. Pick a task; each
        answer quotes the policy or notes where the post is silent. The rules are
        Anthropic&rsquo;s, not this article&rsquo;s.
      </p>

      <div className="pl-body">
        <div className="pl-list" role="group" aria-label="Tasks">
          {GROUPS.map((group) => (
            <div key={group.key} className="pl-group-wrap">
              <p className="pl-group">{group.label}</p>
              <div className="pl-items">
                {TASKS.filter((item) => item.group === group.key).map((item) => {
                  const active = item.id === task.id;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      className={"pl-item" + (active ? " is-selected" : "")}
                      aria-pressed={active}
                      onClick={() => setSelected(item.id)}
                    >
                      {item.label}
                    </button>
                  );
                })}
              </div>
            </div>
          ))}
        </div>

        <div className="pl-picker">
          <label className="pl-picker-label" htmlFor="pl-task-select">
            Task
          </label>
          <select
            id="pl-task-select"
            value={task.id}
            onChange={(event) => setSelected(event.target.value)}
          >
            {GROUPS.map((group) => (
              <optgroup key={group.key} label={group.label}>
                {TASKS.filter((item) => item.group === group.key).map((item) => (
                  <option key={item.id} value={item.id}>
                    {item.label}
                  </option>
                ))}
              </optgroup>
            ))}
          </select>
        </div>

        <div className="pl-panel" aria-live="polite">
          <div className="pl-answer">
            <span className={"pl-pill pl-pill-" + task.kind}>{task.pill}</span>
            <h4 className="pl-title">{task.title}</h4>
            <p className="pl-detail">{task.detail}</p>
            <div className="pl-quote">
              <span>In the text</span>
              {task.quote}
            </div>
            <a
              className="pl-src"
              href={task.src}
              target="_blank"
              rel="noopener noreferrer"
            >
              {task.srcLabel}
            </a>
          </div>

          <p className="pl-mech">
            How a block works: it is visible to the user. In Anthropic&rsquo;s apps,
            flagged work falls back to an earlier Claude model automatically; API
            developers can opt in to the same fallback. The training changes are
            part of the model, not a response to a request.
          </p>
        </div>
      </div>

      <p className="pl-foot">
        Rules on cryptography and training on outputs come from the Usage Policy,
        not the Dec 18 post. Policy language read December 20, 2026.
      </p>
    </fieldset>
  );
}
