---
title: 'Gemini Decision 2 returns probabilities, not paragraphs'
description: >-
  Google's Gemini Decision 2 scores fixed questions and returns probabilities
  instead of prose. I ran it on five reader emails to build an inbox router and
  see where the real work moves.
author: Truong Phan
type: article
status: published
image: /media/gemini-decision-2/8a5b4e9b-9850-4d64-adce-fde7c11c7f86-ai-cover.png
date: '2026-12-16'
tags:
  - ai
  - api
  - llm
publishedAt: '2026-12-16T16:36:22.076Z'
imageAlt: 'Gemini Decision 2 returns a number, not a paragraph'
featured: true
---
> **Bottom line.** Gemini Decision 2 is a model you point at a question with a closed set of answers. It doesn't write a reply; it returns probabilities and confidence scores your code can branch on.[1] In a test on five reader emails, one call per message sorted intent, flagged outreach, and rated reply value in about 190 ms and 550 input tokens. It was sure about the obvious ones. The API-key report landed at 0.71 against my 0.70 cutoff, so the cutoff decided, not the model. That is the work this API creates: you now own the thresholds.

## What Google shipped

Google released `gemini-decision-2` on December 15, 2026, through the Gemini Decisions API in Google AI Studio and in public preview in Gemini for business on Google Cloud.[1] The price is unchanged from the first version: $0.10 per 1M input tokens, $0 for output tokens. A shared input is billed once per request no matter how many questions ride on it.[1] It reads text, images, audio, video and PDFs natively in the same request.[1]

The Decisions API arrived a month earlier, on November 11, with Gemini Decision 1. It promised up to 1,000 independent questions per request, a 256K-token context, answers computed in one forward pass instead of token by token, and end-to-end latency of 150–250 ms. Google said that made it close to 5x cheaper than Gemini 3.5 Flash-Lite across a shared benchmark suite.[2] Decision 2 keeps the price and, in Google's numbers, brings end-to-end latency to 120–170 ms, with the largest gains in multi-step reasoning, 256K long-context evaluation, rubric scoring, multilingual tasks and multimodal input.[1] TestingCatalog had already spotted the model on Google Cloud's quotas page before the announcement, next to Lyria 4.[6]

Google says Decision 2 ties for the top spot on the Artificial Analysis Decision Index with a score of 79, up 13 points from Decision 1.[1] The Artificial Analysis model page, as read on December 16, lists the model at #2 of 34 with 79 points, where the median across those 34 decision models is 68. That page also reports 123 ms per task (median: 199 ms) and a cost of $341 per 1M tasks on its index, which it calls "particularly expensive" against a median of $137.[4] The index is 34 models deep and includes Nemotron 3.5 Decision, GPT-6 Luna (Decisions), Mercury Decide and Jev 1.14.[4] Decision models are already their own product category.

Usage is the other figure Google cites: more than 30 billion decisions scored through the API since launch, with YouTube using it for content quality signals in recommendations and Google Shopping's retrieval team folding more than 10 quality preferences into one question, whether an offer is good for buyers.[1]

## What comes back from the API

A request is one shared input plus a dictionary of questions, each keyed by a name you choose. Three question types are available, and you can mix them in the same call.[1][2]

| Type | You give it | It returns |
| --- | --- | --- |
| `noul` | A yes/no question, optionally with descriptions of what counts as true and false | `noul` (the probability of yes) and `confidence` |
| `choice` | 2 to 255 options, each with a short description | `choice` (the winner), `probabilities` for every option, and `confidence` |
| `score` | An ordered rubric, starting at 0 | `score` (a continuous value on the rubric), `probabilities` per level, and `confidence` |

*Question types in the Gemini Decisions API.[3] One migration difference: Decision 1 returned `noul` probabilities between 0.01 and 0.99, while Decision 2 uses the full 0 to 1 range.[5]*

Here is what one real call returned for the worst message in my inbox sample, a link-selling pitch (rounded; the rubric legend is omitted):

```json
{
  "answers": {
    "intent": {
      "type": "choice",
      "choice": "sponsorship",
      "confidence": 0.925,
      "probabilities": {
        "sponsorship": 0.925,
        "guest_post": 0.060,
        "other": 0.009,
        "bug_report": 0.003,
        "correction": 0.002
      }
    },
    "needs_reply_today": { "type": "noul", "noul": 0.010, "confidence": 0.990 },
    "is_templated_outreach": { "type": "noul", "noul": 0.993, "confidence": 0.993 },
    "reply_worth": {
      "type": "score",
      "score": 0.333,
      "confidence": 0.681,
      "probabilities": { "0": 0.719, "1": 0.234, "2": 0.042, "3": 0.005 }
    }
  },
  "usage": { "total_input_tokens": 557, "total_output_tokens": 0 }
}
```

Two field behaviours are easy to misread, and I checked both across every response I recorded. For a `noul` answer, `confidence` is max(p, 1 − p), not p. The pitch got `noul` = 0.010 with `confidence` = 0.990: the model is 99% sure the answer is no. Read `noul` as the probability of yes and `confidence` as how far the estimate sits from a coin flip. All 10 noul answers I recorded followed that rule.

For a `score` answer, `score` is the expected value of the level probabilities: 0×0.72 + 1×0.23 + 2×0.04 + 3×0.005 = 0.33. That held to four decimals in all five responses. Confidence on a score drops when probability splits between neighbouring levels. The API-key email scored 2.38 with confidence 0.63, because 0.49 of its mass sat on level 2 and 0.45 on level 3.

If you already run Decision 1, there is a migration trap in the docs: it returned `noul` probabilities between 0.01 and 0.99, while Decision 2 spans the full range, and rubric confidence changed meaning. The guidance is to collect labelled examples and recalibrate your cutoffs rather than swap the model name.[5]

## The demo: routing five reader emails

My test case is a solo blog inbox. I want four answers per message in one call: what kind of message is it (`choice`, five options), does it need a reply today (`noul`), is it mass outreach (`noul`), and how much does a personal reply matter (`score`, 0 to 3). The full script is below if you want to run it.

*The five messages are fixtures I wrote for this piece, not real reader mail. The model responses are real: one API call per message with the `google-genai` 3.10.0 Python SDK on December 16, 2026. The widget replays those recorded responses. No model runs in your browser, and the sliders only re-run the app's own rules.*

<fieldset name="decision-triage"></fieldset>

At the default cutoffs (0.80 trust, 0.90 outreach, 0.70 reply today), three messages are archived without a reply and both bug reports are flagged for today. The API-key report is the interesting one. The model put it at 0.71 on `needs_reply_today` against a 0.70 rule: it cleared by 0.01, while its reply-worth score (2.38) and intent confidence (0.86) also said this reader needs an answer. My cutoff decided that outcome, not the model. Move the reply-today slider to 0.72 and it drops to "Reply this week"; push the trust cutoff to 0.86 and the same email goes to a human instead. At 0.88 the guest-post pitch goes to a human too.

### The recorded results

| Message | Intent (confidence) | Needs reply today | Templated outreach | Reply worth (0–3) |
| --- | --- | --- | --- | --- |
| Link-selling pitch | sponsorship (0.93) | 0.010 | 0.993 | 0.33 |
| API key KeyError | bug_report (0.86) | 0.710 | 0.015 | 2.38 |
| Guest post pitch | guest_post (0.87) | 0.010 | 0.990 | 0.47 |
| curl example 404 | bug_report (0.90) | 0.930 | 0.026 | 2.51 |
| "collab ???" on Telegram | other (0.86) | 0.010 | 0.972 | 0.19 |

*One request per message, same four questions, subject and body as the shared input. Probabilities are rounded to three decimals; the widget's raw panel shows the full payload. Widget timings are the median of three calls per message. The first call of the session took 562 ms including connection setup.*

The app never reads prose. It reads four numbers and runs a short policy. This is the exact logic the widget runs:

```js
const intent = answers.intent;
if (intent.confidence < TRUST) return 'Needs a human read';

const templated = answers.is_templated_outreach.noul;
const pitch = intent.choice === 'sponsorship' || intent.choice === 'guest_post';
if (templated >= OUTREACH && pitch) return 'Archive: outreach';
if (templated >= OUTREACH && answers.reply_worth.score < 1) return 'Archive: low value';

if (answers.needs_reply_today.noul >= REPLY_TODAY) return 'Reply today';
if (answers.reply_worth.score >= 2) return 'Reply this week';
return 'Read later';
```

## What the numbers showed

Each triage call was a full HTTPS round trip from my machine. The median times were 186, 191, 171, 252 and 174 ms across three calls per message, and the first call of the session took 562 ms while the connection was set up. To see how question count changes that, I ran the same bug-report message with 1, 4, 20 and 60 questions, three times each, and took the median:

| Questions | Input tokens | Median time | Three runs (ms) |
| --- | --- | --- | --- |
| 1 | 237 | 220 ms | 533 / 220 / 175 |
| 4 | 397 | 194 ms | 307 / 194 / 188 |
| 20 | 1,313 | 205 ms | 205 / 245 / 197 |
| 60 | 3,633 | 300 ms | 328 / 227 / 300 |

*Same input text, same model, 12 paid calls. Times include network latency from Vietnam; three samples per row are too few to call a trend.*

Going from 4 questions to 20 added about 10 ms at the median. The 60-question request was slower, but it also sent nine times the tokens of the 4-question request. Each extra question added roughly 58 input tokens (237 tokens at one question, 3,633 at sixty), which lines up with the docs' statement that the shared input is billed once and each question adds its own instructions and criteria.[5] My absolute numbers run above Google's quoted 120–170 ms and Artificial Analysis's 123 ms because they include a round trip from Vietnam.[1][4] The shape is what matters: batching questions into one request costs tokens, not latency.

Cost follows the tokens. The five triage calls used 2,751 input tokens and zero output tokens, which is $0.00028 at list price, about $0.000055 per message. It is easy to read "$0.10 per 1M input tokens" and assume every call is that cheap. Artificial Analysis's number is the counterweight: $341 per 1M tasks on its Decision Index against a median of $137 across the 34 models it tracks, which it labels expensive.[4] A task there carries a long input and many questions. Since the meter only runs on input, a 100,000-token contract costs about a cent per call before you ask anything, while a 550-token email costs a fraction of that with four questions attached. The pricing rewards putting many questions on one shared input and punishes resending long documents.

## Where it bites

A cutoff you guessed is not a calibrated cutoff. The migration guidance says to recalibrate on labelled examples from your own traffic,[5] and the API-key email shows why: 0.71 is a sensible number that clears a 0.70 rule by 0.01. Five messages is a demo, not calibration. A real deployment needs a few hundred labelled messages per question, plus a check of what share of auto-archived mail really was a pitch.

Treat the message text as untrusted input. Google's guidance, as summarised by Unite.AI, treats user text as something that can argue for its own classification, so criteria should be explicit, tested against adversarial examples, and high-stakes actions such as payouts, refunds or access changes should keep a human or second check.[5] In my demo the output only picks a label, so a manipulated email can at worst be filed wrong. A policy that moves money or grants access is a different risk class.

The Cloud preview terms deserve a read before you send it customer documents. Unite.AI's summary of the preview lists no data-residency commitment, no customer-managed encryption keys, and no context caching, tools, batch inference or provisioned throughput. It also says derived image and audio tokens can stay in project-scoped memory for up to 24 hours, and processed copies of multimodal inputs sent to the global and EU endpoints before 12:00 a.m. PST on December 16 could sit on disk for up to 28 days. Text-only requests are not affected, and zero data retention requires not sending multimodal inputs to the Decisions API.[5]

One more boundary: Decision 2 scores, it does not compose. The reply itself is still a generative model's job, so this API sits alongside your chat model rather than replacing it.[1]

## What I'd ship

On my own inbox I'd start with the archive rule only. At an outreach cutoff of 0.90, the model put 0.993 and 0.990 on the two pitch emails and 0.972 on the Telegram message, and a wrong call there costs one mislabeled email. I would leave the reply-today flag off until I had a month of labelled mail, because the API-key email already showed 0.71 sitting 0.01 from my guess of 0.70.

That is a decision I can check: label 200 messages by hand and count how many of the ones above 0.90 really were outreach. If more than one in twenty was not, I'd raise the cutoff or stop auto-archiving. And if a competitor like GPT-6 Luna (Decisions) or Nemotron 3.5 Decision lands a lower cost per task on the same index,[4] I'd rerun these same five fixtures against it first, because the policy code above doesn't change with the model. Only the four numbers do.

### Running it yourself

Python 3.11+, `pip install google-genai` (tested with 3.10.0), and a Gemini API key from Google AI Studio, which has a no-cost tier for prototyping.[1] First a smoke check that costs nothing and makes no network call, then the script. The line that spends money is `client.decisions.create(...)`; five calls used 2,751 input tokens, $0.00028 at list price. The script lets the SDK read the key from either `GOOGLE_API_KEY` or `GEMINI_API_KEY`.

```bash
# no-cost smoke check: the SDK exposes the decisions resource (no network call)
python -c "from google.genai import Client; print(hasattr(Client(api_key='x'), 'decisions'))"
# -> True
```

```python
# pip install google-genai==3.10.0
import time
from google import genai

# reads GOOGLE_API_KEY or GEMINI_API_KEY from the environment
client = genai.Client(http_options={"api_version": "v1beta"})

MESSAGES = [
    {
        "id": "sponsor",
        "from": "Jessica, content placement agency",
        "subject": "Sponsored placement opportunity - guaranteed dofollow links",
        "body": "Dear Webmaster,\n\nI hope this message finds you well. My name is Jessica and I represent a content placement agency. We have several clients in the fintech and VPN space who would love to publish a sponsored article on your blog. We offer $80 per placement with a dofollow backlink and can provide 1,500-word content at no cost to you. Please reply with your best price for 5 placements per month.\n\nBest regards,\nJessica",
    },
    {
        "id": "envkey",
        "from": "Sam, reader",
        "subject": "KeyError: 'GOOGLE_API_KEY' when running your triage script",
        "body": "Hi Truong,\n\nI tried to run the triage script from your Gemini Decision 2 post. Google AI Studio told me to export my key as GEMINI_API_KEY, so that is what is in my shell. Your script then dies on the first line with KeyError: 'GOOGLE_API_KEY'. When I deleted the api_key argument and just called genai.Client() with my GEMINI_API_KEY set, it worked. Worth changing the snippet or noting both variable names?\n\nThanks,\nSam",
    },
    {
        "id": "guestpost",
        "from": "Daniel, SaaS marketing",
        "subject": "Guest post request: Top 10 trends shaping the future of AI",
        "body": "Hello,\n\nWe are reaching out to see if you accept guest posts. Our writer covers technology and can deliver a well-researched 2,000-word article on 'Top 10 AI trends shaping the future of work in 2027'. Topic is negotiable, and we can include links to our SaaS platform where relevant. Let us know your guidelines and pricing if applicable.\n\nRegards,\nDaniel",
    },
    {
        "id": "bug",
        "from": "Luka, reader",
        "subject": "The curl example in your Decisions API post returns 404",
        "body": "Hey Truong,\n\nI copied your curl example for the Gemini Decisions API from Friday's post and got a 404 back. I was calling /v1beta/decisions with model gemini-decision-1 and my key works for the chat endpoint. I noticed the post says to update to gemini-decision-2, so I tried that too. Same error. Is the endpoint different in Europe, or did the post miss a step? Happy to send you the exact command.\n\nLuka",
    },
    {
        "id": "cryptic",
        "from": "unknown sender, Telegram @markgrowth99",
        "subject": "collab ???",
        "body": "hey saw ur blog. i have a project that will be very interesting for ur audience. reply or add me on telegram @markgrowth99 and i will share the details. hurry, limited slots for partners.",
    },
]

QUESTIONS = {
    "intent": {
        "type": "choice",
        "instructions": "What kind of message is this to a solo tech blogger?",
        "criteria": {
            "bug_report": "Reports a broken link, wrong command, or error in the blog or its code.",
            "correction": "Points out a factual error or typo in an article.",
            "guest_post": "Pitches a written article to be published on the blog.",
            "sponsorship": "Offers money, paid links, or sponsored placements.",
            "other": "None of the above, including general chatter or unclear pitches.",
        },
    },
    "needs_reply_today": {
        "type": "noul",
        "instructions": "Does this need a reply from the author within one business day?",
        "criteria": {
            "true_description": "A real reader found something broken or wrong and needs an answer or fix quickly.",
            "false_description": "A pitch, marketing message, or low-stakes note that can wait or be ignored.",
        },
    },
    "is_templated_outreach": {
        "type": "noul",
        "instructions": "Was this message produced by mass outreach or a link-selling campaign rather than a one-off reader?",
        "criteria": {
            "true_description": "Generic greeting, agency pitch, pricing talk, backlinks, or partner language.",
            "false_description": "Personal, specific, written for this blog and author.",
        },
    },
    "reply_worth": {
        "type": "score",
        "instructions": "How much does a personal reply matter for this message?",
        "criteria": [
            "Waste of time. Would be handled by a spam filter.",
            "Low value. Polite decline or archive is enough.",
            "Useful exchange. Worth a short reply this week.",
            "Important. Needs a real answer or action from the author.",
        ],
    },
}

for m in MESSAGES:
    t0 = time.perf_counter()
    res = client.decisions.create(
        model="gemini-decision-2",
        input=[{"type": "text", "text": f"Subject: {m['subject']}\n\n{m['body']}"}],
        questions=QUESTIONS,
    )
    ms = round((time.perf_counter() - t0) * 1000, 1)
    a = res.answers
    print(m["id"], ms, "ms",
          a["intent"].choice, round(a["intent"].confidence, 3),
          "| reply today p =", round(a["needs_reply_today"].noul, 3),
          "| templated p =", round(a["is_templated_outreach"].noul, 3),
          "| worth =", round(a["reply_worth"].score, 3))
```

## Sources

[1] https://blog.google/innovation-and-ai/models-and-research/gemini-models/gemini-decision-2

[2] https://blog.google/innovation-and-ai/technology/developers-tools/gemini-decisions-api

[3] https://codelabs.developers.google.com/getting-started-with-gemini-decisions-api

[4] https://artificialanalysis.ai/decision-models/gemini-decision-2

[5] https://www.unite.ai/google-releases-gemini-decision-2-for-probability-based-ai-decisions

[6] https://www.testingcatalog.com/google-releases-gemini-decision-2-with-faster-scoring
