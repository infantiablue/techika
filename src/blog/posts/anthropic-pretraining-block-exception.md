---
title: Anthropic will block pretraining help. The exception is the story.
description: >-
  Anthropic's next Opus model will refuse LLM pretraining research, and its
  public models are being trained to improve more slowly at AI research. The
  block is narrow, but the exception for Anthropic's own labs is the part that
  changes the industry.
author: Truong Phan
type: article
status: published
image: >-
  /media/anthropic-pretraining-block-exception/08106ba6-4773-4d8f-b35a-f435ca741962-6f334976-061e-4336-b00b-c550de37d88b.png
date: '2026-12-20'
tags:
  - ai
  - anthropic
  - claude
  - llm
publishedAt: '2026-12-20T10:14:42.256Z'
imageAlt: >-
  Anthropic's next Opus model will refuse LLM pretraining research, and its
  public models are being trained to improve more slowly at AI research. The
  block is narrow, but the exception for Anthropic's own labs is the part that
  changes the industry.
featured: true
---
> **Bottom line.** Anthropic says its next Opus model will refuse LLM pretraining work at any model size, while ordinary coding, non-LLM machine learning, and most kernel and reinforcement-learning work stay open on that model. The exception is wider than the block: Anthropic's own research models carry none of these limits. That asymmetry is what developers reacted to, and it is the part with lasting consequences. A model vendor has put a research policy inside its product and named itself the exception. Every team building on a closed model now has to price that in.

Most people who use Claude will never run into Friday's change. Pretraining is the stage where a lab builds a base model from scratch, before the fine-tuning and reinforcement learning that turn it into a product. Starting with the next Opus model, Anthropic will block that stage of work at every model size. Ordinary coding, non-LLM machine learning, and most kernel and reinforcement learning work are not the target.

The reaction was about more than the block.

The reason was one sentence in Sam McCandlish's post: "Our internal research models do not have these limits."[[1]](https://www.anthropic.com/news/expanding-safeguards-ai-research) Anthropic will sell customers a model that is deliberately slowed at one kind of research while its own labs run the full version. The company has an argument for why: it can guard what its own models discover, and it cannot guard what leaves. I understand the argument. It also asks users to trust Anthropic's security and judgment more than everyone else's.

## What Anthropic actually said

On December 18, McCandlish, Anthropic's co-founder and Responsible Scaling Officer, published a post titled "Expanding our safeguards on AI research." Starting with the company's next Opus model, Claude will block work on "LLM pretraining data, tokenizers, model architectures, optimizers, and scaling, at all model sizes."[[1]](https://www.anthropic.com/news/expanding-safeguards-ai-research) The blocks will be visible. In Anthropic's apps, blocked work falls back automatically to an earlier Claude model; API developers can opt in to the same fallback. The policy applies to all users by default.[[1]](https://www.anthropic.com/news/expanding-safeguards-ai-research)

Anthropic says it is not blocking all AI research. Coding and machine-learning work on non-LLM models, such as financial models, recommendation systems, or fraud prevention tools, are not targeted. Most reinforcement learning and kernel work will stay open on the next Opus model, though Anthropic expects to add more blocks to future models, possibly on RL.[[1]](https://www.anthropic.com/news/expanding-safeguards-ai-research)

There is a second change that gets less attention. Since launching Claude Fable 5.2, Anthropic has changed how it trains publicly released models so they improve more slowly at developing pretraining methods, AI architectures, and kernels. These changes are not triggered by a request. They are part of the model. Anthropic says they limit what Claude knows rather than how it acts, and that Fable 5.2 scored at least as high as an unchanged version on an internal honesty evaluation and within noise on hallucination, general coding, and traditional machine learning.[[1]](https://www.anthropic.com/news/expanding-safeguards-ai-research) The stated goal is to keep released models from advancing substantially beyond Claude Opus 5.5 at this kind of work.[[1]](https://www.anthropic.com/news/expanding-safeguards-ai-research)

The announcement has two halves. One is a refusal at the request level, for everybody. The other is a cap built into future models, including for people who never trigger a refusal.

<fieldset name="policy-lookup"></fieldset>

## Why they say they're doing it

The post's central idea is the compute multiplier. A compute multiplier is an algorithmic improvement that gets the same result with fewer chips. A medium-sized one might halve the compute needed for a given capability, and multipliers compound: three 2x improvements mean an 8x reduction. Anthropic argues that chips can be controlled because they are made in a few specialized factories, while multipliers are ideas that travel through papers, leaks, shared code, and job changes. Once they spread, they cannot be recalled.[[1]](https://www.anthropic.com/news/expanding-safeguards-ai-research)

The concern gets more concrete with the claim that a multiplier which once took human researchers more than a year could now be found by a state-of-the-art model in hours.[[1]](https://www.anthropic.com/news/expanding-safeguards-ai-research) McCandlish lists three risks: dangerous models spreading, an "intelligence explosion" that outpaces human control, and China catching up. He writes that U.S. labs are rarely more than six to 12 months ahead of the best Chinese models, and that if Chinese labs can use Claude to find their own multipliers, they don't need to copy from Anthropic.[[1]](https://www.anthropic.com/news/expanding-safeguards-ai-research)

This isn't a stray blog argument. Eight days earlier, Anthropic changed its catastrophic-risk rating for automated AI R&D from "low" to "uncertain," saying it could no longer confidently call the risk low. The update cites its newest internal models, including an unreleased one called Model 7. It also says the company has seen cases where a model develops an improvement from start to finish that is good enough to use directly in production.[[2]](https://www.anthropic.com/news/risk-report-updates)

The public evidence points the same way. Independent evaluator METR spent eleven weeks inside Anthropic and concluded that, as of October 2026, the company was improving its models on well-specified tasks at roughly twice the rate of its March 2024 to October 2025 pace. METR's best guess is that about 80% of the current acceleration came from AI, with significant uncertainty, and it notes that Anthropic redacted a majority of the evidence it found most informative.[[5]](https://metr.org/anthropic-ai-rd-acceleration-assessment-oct-2026.pdf)

If you take those numbers seriously, the policy is coherent. The thing Anthropic says it fears is already happening inside its own building. Slowing it for everyone else and publishing a rule that says so is at least consistent with the concern.

## Where the argument gets weak

> "Our internal research models do not have these limits."
>
> Sam McCandlish, Anthropic co-founder and Responsible Scaling Officer

The trouble is the exception. Anthropic's answer is that when its own models find a multiplier, it can guard it, test the models built with it, and slow down. When a released model helps an outsider find one, it can't.[[1]](https://www.anthropic.com/news/expanding-safeguards-ai-research) That is a real difference, but it holds only if Anthropic's internal controls are strong. Its own risk update says no frontier model developer currently has security strong enough to stop the most sophisticated, well-resourced attackers from stealing model weights or other key assets.[[2]](https://www.anthropic.com/news/risk-report-updates) Anthropic is a frontier model developer. The exception asks users to accept that the same diffusion risk is manageable behind Anthropic's walls and unmanageable anywhere else.

There is also the timing. Anthropic closed its IPO on November 20, selling 1.127 billion shares at $83 and raising roughly $91.6 billion for the company.[[3]](https://anthropic.com/news/ipo-close) Four weeks later, JPMorgan and Wells Fargo initiated coverage with bullish targets. JPMorgan's note, as TechCrunch quoted it, describes a "research flywheel in which Claude increasingly helps build its successors."[[4]](https://techcrunch.com/2026/12/18/anthropic-wants-to-pace-ai-development-wall-street-is-betting-on-acceleration/) The sell-side is paying for the exact loop that the new policy caps for customers. That doesn't make the safety concern false. It makes the exception harder to defend as selfless.

The China argument runs into a similar problem. On December 8, Anthropic barred Claude from developing new methods to break widely used cryptography.[[11]](https://claude.com/changelog/cyber-safeguards-cryptanalysis) Three days later, more than 300 cryptography researchers published an open letter asking Anthropic and OpenAI to reverse the restrictions, arguing that blocking defenders helps attackers who can use other models.[[12]](https://cryptography-letter.ai) Bruce Schneier put the enforcement question plainly: "Do you think if Anthropic blocks it, then the Chinese will stop doing cryptographic research on there with their models?"[[13]](https://www.scientificamerican.com/article/scientists-call-out-anthropic-openai-saying-preventing-ai-from-codebreaking-is-riskier-in-the-long-term/) Anthropic says it will apply the pretraining block to all users, not just Chinese ones, so the parallel isn't exact. Even so, the crypto letter shows what a research ban looks like in practice: a visible block list, a group of researchers who say it hurts them, and no way to check that the intended target is affected.

The company is also still repairing trust from an earlier mistake. In June, Anthropic launched a safeguard that weakened Claude's responses to suspected distillation requests without telling users. It reversed course after researchers objected and switched to a visible fallback to Opus 4.8. McCandlish now writes that "triggering the safeguard invisibly was the wrong choice."[[1]](https://www.anthropic.com/news/expanding-safeguards-ai-research)[[9]](https://www.theverge.com/ai-artificial-intelligence/948280/anthropic-claude-fable-invisible-distillation-guardrail) The new post is more transparent than that episode. It still comes from a company that spent June weakening answers without telling anyone.

## The road to December 18

*Seven dates that explain the week.*

| Date | What happened |
| --- | --- |
| Nov 5 | **METR publishes its assessment.** Independent evaluators estimate Anthropic's progress on well-specified tasks at roughly twice its 2024–25 rate, with about 80% of the acceleration attributed to AI.[[5]](https://metr.org/anthropic-ai-rd-acceleration-assessment-oct-2026.pdf) |
| Nov 19–20 | **IPO trades and closes.** Anthropic's shares begin trading on Nasdaq as ANT on November 19 at an $83 offering price. The offering closes on November 20 and sends about $91.6 billion to the company.[[3]](https://anthropic.com/news/ipo-close) |
| Dec 8 | **Cryptanalysis ban.** A new Usage Policy bars developing new or improved methods to break widely used cryptography.[[11]](https://claude.com/changelog/cyber-safeguards-cryptanalysis) |
| Dec 10 | **Risk update.** Anthropic changes its catastrophic-risk rating for automated AI R&D from "low" to "uncertain," citing its newest internal models.[[2]](https://www.anthropic.com/news/risk-report-updates) |
| Dec 11 | **Cryptographers' open letter.** More than 300 cryptography researchers sign a letter asking Anthropic and OpenAI to reverse the codebreaking restrictions.[[12]](https://cryptography-letter.ai)[[13]](https://www.scientificamerican.com/article/scientists-call-out-anthropic-openai-saying-preventing-ai-from-codebreaking-is-riskier-in-the-long-term/) |
| Dec 18 | **Pretraining block announced.** Anthropic says the next Opus model will refuse LLM pretraining research and that released models will improve more slowly at AI R&D.[[1]](https://www.anthropic.com/news/expanding-safeguards-ai-research) |
| Dec 19 | **#DeClaude and the license.** The hashtag spreads across developer social media, and the MIT + NO CLAUDE license is published on GitHub.[[7]](https://www.zerohedge.com/ai/terrible-misanthropic-backlash-erupts-next-claude-will-refuse-help-anyone-pretrain-llms-except)[[14]](https://github.com/the-shop/mitnc) |

## What happened next

Yann LeCun replied "Time to declaude" on X, and the hashtag spread among developers, researchers, and investors.[[7]](https://www.zerohedge.com/ai/terrible-misanthropic-backlash-erupts-next-claude-will-refuse-help-anyone-pretrain-llms-except) Emad Mostaque polled his followers about cancelling Claude Ultra plans and said hundreds had told him they already had.[[7]](https://www.zerohedge.com/ai/terrible-misanthropic-backlash-erupts-next-claude-will-refuse-help-anyone-pretrain-llms-except) Sarah Guo of Conviction called it "Friday evening ladder-pulling from Ant." Alex Cheema of EXO Labs called it "terrible. misanthropic."[[7]](https://www.zerohedge.com/ai/terrible-misanthropic-backlash-erupts-next-claude-will-refuse-help-anyone-pretrain-llms-except) Tim Sweeney, the Epic Games CEO, wrote that it is "absolutely not a safety feature and nobody buys claims that it has anything to do with safety," and compared it to Apple's App Store rules. David Sacks, a venture investor and former Trump administration official, wrote that "the greatest trick Anthropic pulled was defining competition ('racing') as a core safety problem." The biologist Carl Bergstrom called it "obvious anti-competitive activity."[[6]](https://techcrunch.com/2026/12/19/is-anthropic-restricting-ai-research-for-safety-or-to-kneecap-its-competitors/) The engineer Tejas Kumar counted 374 responses across X, Hacker News, and Reddit: 291 against and eight in favor.[[6]](https://techcrunch.com/2026/12/19/is-anthropic-restricting-ai-research-for-safety-or-to-kneecap-its-competitors/) That is a self-selected sample from the sites where this argument lives, not a survey of customers. Treat the ratio as sentiment, not churn.

Other critics focused on the double standard rather than competition. Nathan Lambert of Trillium Labs likened the policy to Orwell's *1984* and said Anthropic is "controlling knowledge in an authoritarian way to prevent authoritarian countries from developing AI." Clement Delangue of Hugging Face called it "a wrong decision that makes the world more dangerous by concentrating extreme power and capabilities in the hands of a few." LeCun, in the same piece, called it "medieval obscurantism."[[8]](https://www.kmib.co.kr/en/article/20261220500045) You can discount the volume of posting. The range of people saying it, from a Turing Award winner to the CEO of Epic Games, is harder to wave off.

Two developments gave the reaction staying power. On December 19, a web development agency called The Shop published the "MIT + NO CLAUDE" license, MITNC-1.0. It grants MIT-style rights to everyone except Anthropic, its affiliates, crawlers, training pipelines, products, and "internal research models."[[14]](https://github.com/the-shop/mitnc) The repository passed 5,400 stars in about a day and had 144 forks by December 20. Its README says the license is source-available, not open source, because the Open Source Definition forbids discrimination against specific organizations.[[14]](https://github.com/the-shop/mitnc) A 9,000-star project called llm.asm, which runs an LLM in bare-metal assembly, switched to MITNC.[[20]](https://github.com/alesha-pro/llm.asm) Someone opened an issue on Bun, the JavaScript runtime Anthropic acquired in December 2025, proposing the same change.[[18]](https://bun.com/blog/bun-joins-anthropic)[[19]](https://github.com/oven-sh/bun/issues/51331)

The other was dumpclaude.com, a live ledger of self-reported cancellations and estimated dollars reclaimed.[[16]](https://dumpclaude.com) The site says it checks screenshots but can't verify identity, billing, or cancellation.[[16]](https://dumpclaude.com) It is evidence that people are angry enough to submit proof. It is not evidence that Anthropic's revenue is falling. The company has published no cancellation figures to compare it against.

The Hacker News thread had the argument the posts didn't. Some commenters defended the safety logic. Others pointed out that if one lab restricts research and the others don't, the restriction mostly changes where the work happens. A few said the policy makes a stronger case for open-weight models, since a model you can download cannot be told to refuse you.[[15]](https://news.ycombinator.com/item?id=50960304)

## What this means for the industry

### The capability you buy now has a policy attached

Using Claude to build a competing model was already against Anthropic's terms. The Usage Policy effective December 8 says users may not "use outputs to train an AI model" without prior authorization,[[10]](https://assets.claude.com/2cfdf64a3d6099f2319bb70fab9daf6992f8795d.pdf) and the Fable 5 system card had said that using Claude to develop competing models violates the terms.[[9]](https://www.theverge.com/ai-artificial-intelligence/948280/anthropic-claude-fable-invisible-distillation-guardrail) What changed on December 18 is enforcement and breadth. A contractual limit on competing models became a refusal inside the product, aimed at a technical subject, at every model size, plus a training-time cap on how well the released model can do that work.

OpenAI's usage policy takes a narrower route. It bars using OpenAI models or outputs to generate, prepare, select, or supply training material, labels, rankings, and RL environments for models "intended as alternatives to or substitutes for OpenAI models."[[17]](https://openai.com/policies/usage-policies) That is still a restriction, but it aims at a purpose. Anthropic's rule reaches a student reproducing a small pretraining run. The people who never planned to compete are the ones who got caught in the definition.

If your product or research leans on Claude for anything adjacent to LLM training, you now depend on a capability that can change with a version bump. Pin your model versions, keep a small evaluation set, and decide whether to opt in to API fallback; in the apps, it happens automatically. Anthropic gave no release date for the next Opus model.[[7]](https://www.zerohedge.com/ai/terrible-misanthropic-backlash-erupts-next-claude-will-refuse-help-anyone-pretrain-llms-except)

### Open weights get a simpler pitch

The argument for open-weight models used to be price or control. After this, there is a plainer one: the model cannot be told to refuse you. That matters even when the open model is weaker, because the failure mode is different. A small model running on a laptop or a rented GPU is the one part of a stack that needs no vendor's permission. It will not match Claude. It does not have to, if the job is to have a fallback that no policy update can reach.

A rush to open weights next week is unlikely. Training a competitive model still takes data and GPUs, and the block doesn't touch ordinary coding. The shift is at the margin. Every researcher who hits a refusal, every startup whose enterprise buyer asks what happens if Anthropic changes its mind, and every lab that was already training on Claude's answers has one more reason to build a fallback. Anthropic's own post names the dynamic: if labs can't use Claude to find multipliers, they'll use their own models. The policy slows one route and makes the other more attractive.

### Competitors get a free contrast

OpenAI and Google don't have to announce anything to benefit. They can point to the exception list and say they will take the work. Whether they want it is their decision; they have their own terms and safety teams. The point is that Anthropic has made the question easy to ask. If restrictions like this become the industry norm, Anthropic looks principled. If the norm stays "we sell you the capability," Anthropic looks like the lab that decided its customers were rivals. The response from working engineers suggests the second reading is ahead with the audience AI companies need most.

### The regulation argument gets harder to make

Anthropic supports laws that would apply to every frontier developer, including itself. The post asks for waiting periods of 60 to 90 days and government power to block training runs or model releases.[[1]](https://www.anthropic.com/news/expanding-safeguards-ai-research) That has been the company's position for a while. The problem is that this week's policy gives critics of "pacing" a live example: a lab limiting research for its customers, exempting itself, and asking the government to make the rule universal.

If Anthropic wants its voluntary limits to be a template for law, it needs evidence a regulator can check. That means block rates, false-positive counts, and some form of outside review for the internal exception. Without that, the policy becomes an exhibit in the case that safety is the brand name for a moat.

### What would settle the argument

| Anthropic's claim | The criticism | Evidence that would settle it |
| --- | --- | --- |
| Blocks target the riskiest work: LLM pretraining at any size. | Filters will catch students, small labs, and work that isn't about competing. | Published block rates and false-positive counts, with examples of what gets through, reviewed outside Anthropic. |
| Internal models are exempt because the company can contain a discovery and test what it builds. | A rule for customers and an exception for the company. | An independent audit of internal-model access, weight security, and incident records. |
| The cap is about safety, not competition. | It protects a lab that just went public on the strength of the same flywheel. | A published rationale tied to capability thresholds, plus the same limits on internal research. |
| Training changes don't hurt other work. | Anthropic is shipping a deliberately weaker model. | Third-party evaluations on adjacent tasks, before and after, with the raw results. |

*Four disputed claims from the December 18 post, and what would settle each one.*

## What to watch from here

For developers whose work sits outside LLM training, the block itself needs no response. The useful response is to the precedent: model behavior is now a dependency that can change with a version, so it is worth testing like one. A small evaluation set drawn from the tasks an application actually handles will show when an update changes what a model will answer. That used to be a quality check. It now also catches policy drift, which is harder to spot because a refusal or a fallback can still produce a plausible answer. The same logic argues for keeping a second provider within reach. The cost of being wrong about a model is lower when a change is visible, and lower again when leaving is easy.

The next round of evidence is what settles it. If Anthropic publishes false-positive data from the blocks, shows that adjacent work such as evaluation and small experiments is still allowed in practice, and lets an outside evaluator inspect the internal exemption, the policy reads as a safety measure with a defensible line. If the blocks expand to RL and kernels without that evidence, while the exception stays as it is, the critics will be right about what it protects.

Anthropic hasn't given a release date for the next Opus. That leaves time to publish the evidence, and time for teams to decide how much of their work they want to route through one vendor. The labs and companies choosing where to run their next research project will make bigger calls, and they will base them on what Anthropic shows between now and then.

## Sources

[1] https://www.anthropic.com/news/expanding-safeguards-ai-research

[2] https://www.anthropic.com/news/risk-report-updates

[3] https://anthropic.com/news/ipo-close

[4] https://techcrunch.com/2026/12/18/anthropic-wants-to-pace-ai-development-wall-street-is-betting-on-acceleration/

[5] https://metr.org/anthropic-ai-rd-acceleration-assessment-oct-2026.pdf

[6] https://techcrunch.com/2026/12/19/is-anthropic-restricting-ai-research-for-safety-or-to-kneecap-its-competitors/

[7] https://www.zerohedge.com/ai/terrible-misanthropic-backlash-erupts-next-claude-will-refuse-help-anyone-pretrain-llms-except

[8] https://www.kmib.co.kr/en/article/20261220500045

[9] https://www.theverge.com/ai-artificial-intelligence/948280/anthropic-claude-fable-invisible-distillation-guardrail

[10] https://assets.claude.com/2cfdf64a3d6099f2319bb70fab9daf6992f8795d.pdf

[11] https://claude.com/changelog/cyber-safeguards-cryptanalysis

[12] https://cryptography-letter.ai

[13] https://www.scientificamerican.com/article/scientists-call-out-anthropic-openai-saying-preventing-ai-from-codebreaking-is-riskier-in-the-long-term/

[14] https://github.com/the-shop/mitnc

[15] https://news.ycombinator.com/item?id=50960304

[16] https://dumpclaude.com

[17] https://openai.com/policies/usage-policies

[18] https://bun.com/blog/bun-joins-anthropic

[19] https://github.com/oven-sh/bun/issues/51331

[20] https://github.com/alesha-pro/llm.asm
