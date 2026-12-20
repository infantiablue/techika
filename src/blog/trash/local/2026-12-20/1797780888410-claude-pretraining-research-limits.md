---
title: 'Why I think Anthropic’s limits on AI research go too far'
description: >-
  The next Claude Opus will block pretraining research even on tiny models.
  Here's why I think that gives big labs another advantage over small teams.
author: Truong Phan
type: article
status: draft
date: '2026-12-20'
tags:
  - ai
  - anthropic
  - claude
  - llm
---
Imagine a small team building a code completion model that runs on a laptop. Before committing to a training run, they want to compare two tokenizers, the tools that split code into units the model processes. How many tokens does each use for four spaces of indentation or a name like `customer_id`? Across millions of lines of Python, those differences can add up.

Under [the policy Anthropic announced on December 18, 2026](https://www.anthropic.com/news/expanding-safeguards-ai-research), asking the next Claude Opus to help design that pretraining experiment could trigger a block. The policy covers language models of every size.

Anthropic says its internal research models are exempt from these specific limits. That raises a question for small teams trying to compete with large labs. **How much does it matter if the company selling you a research tool can use it in ways you can't?**

I think Anthropic should scrap the blanket rule. A team comparing two tokenizers shouldn't lose access to the next Opus for that work just because the comparison is part of pretraining.

## What happens when Claude says no?

If you use Claude to debug Python or build a fraud detector, Anthropic says you're outside the intended scope. It expects most reinforcement learning and GPU kernel work to stay available too, though it warns that some unrelated requests could get caught.

The blocks target pretraining, the stage where a large language model (LLM) first learns patterns from data. They cover research on training data, tokenizers, model architectures, optimizers and scaling.

Anthropic says the blocks will apply to everyone by default. You'll see when one kicks in. In Claude's apps, an earlier model will take over automatically. If you use the API, you can opt into that fallback.

There's another change you won't see in the chat window.

Since Claude Fable 5.2, Anthropic says it's been changing how it trains public models to slow their progress on LLM research, including some GPU kernel work. Its goal is to keep them from getting substantially ahead of Opus 5.5 in this area.

So the next Claude could get much better at fixing a bug in your training code and still have little new to offer when you ask how to cut your training bill.

## Where Anthropic loses me

Say you figure out how to get the same performance with half the compute. Find three improvements like that, and if each one halves what's left, you're down to an eighth of the original compute.

Anthropic calls these gains *compute multipliers*. You might discover one in a cheap experiment. And if it works at scale, a lab with thousands of GPUs could put it to work as soon as you publish the code.

Anthropic worries that could make it easier to build powerful models without safeguards, push AI development beyond human oversight or help Chinese labs close what it sees as a US lead.

Co-founder Sam McCandlish argues that Anthropic can keep its discoveries private while it tests the models it builds with them. If your team makes the same discovery, you could put it on GitHub before lunch.

Fair enough. Now suppose the autocomplete team wants to reproduce a comparison from a paper that's been online for two years. The tokenizers are public. So are the results. The team just wants to know whether those results hold up on its own Python files.

That work could still fall under the rule. **How much safer are we if an older Claude walks the team through the same paper?**

I'd like Anthropic to explain why helping someone check a published result belongs in the same category as helping a lab discover a new way to train a frontier model. The fact that both involve pretraining tells me very little about the risk of either request.

## Who can afford to repeat the work?

A big lab can assign an engineer to reproduce that paper. A startup with two engineers can do that too. Now half its engineering team is busy.

That's why the internal exemption bothers me. Anthropic gets to decide when its own researchers can use new models for this work. It also gets to decide how much help the rest of us can buy from it. Even if every one of those decisions is made in good faith, the cost of a bad call falls on the customer.

If the older Claude handles the task just as well, that cost may be tiny. If the fallback misses a flaw in the experiment, the team might only find out after it's paid for a training run.

## Would you switch over one blocked task?

I might, if it were the task I bought the subscription for.

Imagine your team tries a rival assistant for pretraining research. You've read the data policy, connected your tools and seen how it handles your code. Next time a build breaks, why bother switching back?

If other providers follow Anthropic's lead, large labs with their own research assistants could gain an edge. Smaller teams could run an open-weight model themselves, assuming they can find one that does the job on hardware they can afford.

Some developers say they're already leaving. [ZeroHedge's December 19 coverage of #DeClaude](https://www.zerohedge.com/ai/terrible-misanthropic-backlash-erupts-next-claude-will-refuse-help-anyone-pretrain-llms-except) quoted Yann LeCun's “Time to declaude” reply and highlighted self-reported cancellations. Those reports tell us little about how many customers Anthropic actually lost.

The response that stuck with me was a software license. According to ZeroHedge, a web agency called The Shop published “MIT + NO CLAUDE” to deny Anthropic and its affiliates permission to use covered work, including for internal research. The authors acknowledge that singling out a company takes the license outside the Open Source Definition.

It's a pointed way of asking a fair question. Why should I share my work with a lab that puts limits on how it'll help me do mine?

## What I'd change

I'd start by keeping routine comparisons and attempts to reproduce published research available on the next Opus. If Anthropic thinks a particular kind of assistance poses a serious risk, it should explain where it draws the line and give researchers a way to challenge mistakes.

I'd also like to see Anthropic publish how often it blocks unrelated work and how often the older model finishes a task successfully. A notice that Claude switched models tells me what happened. It tells me nothing about whether I can trust the result.

Customers can't run their own comparisons against Anthropic's internal models through the public app or API. We don't know whether those models would do any better on the tokenizer experiment. Anthropic could let independent evaluators test that and publish the scores without disclosing sensitive discoveries.

Until then, Anthropic is asking customers to take the fallback on trust while reserving the right to use its own research models without these limits. I think that's a lousy deal.

For the autocomplete team, one question remains. When Claude falls back to an older model, is the experiment still worth the cost of a training run?
