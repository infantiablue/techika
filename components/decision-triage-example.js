"use client";

import { useState } from "react";

// Recorded run: model gemini-decision-2, google-genai 3.10.0, 2026-12-16.
// Responses are the real API output; the five inbox messages are written fixtures.
const DATA = {"model":"gemini-decision-2","recorded":"2026-12-16","sdk":"google-genai 3.10.0","questions":{"intent":{"type":"choice","instructions":"What kind of message is this to a solo tech blogger?","criteria":{"bug_report":"Reports a broken link, wrong command, or error in the blog or its code.","correction":"Points out a factual error or typo in an article.","guest_post":"Pitches a written article to be published on the blog.","sponsorship":"Offers money, paid links, or sponsored placements.","other":"None of the above, including general chatter or unclear pitches."}},"needs_reply_today":{"type":"noul","instructions":"Does this need a reply from the author within one business day?","criteria":{"true_description":"A real reader found something broken or wrong and needs an answer or fix quickly.","false_description":"A pitch, marketing message, or low-stakes note that can wait or be ignored."}},"is_templated_outreach":{"type":"noul","instructions":"Was this message produced by mass outreach or a link-selling campaign rather than a one-off reader?","criteria":{"true_description":"Generic greeting, agency pitch, pricing talk, backlinks, or partner language.","false_description":"Personal, specific, written for this blog and author."}},"reply_worth":{"type":"score","instructions":"How much does a personal reply matter for this message?","criteria":["Waste of time. Would be handled by a spam filter.","Low value. Polite decline or archive is enough.","Useful exchange. Worth a short reply this week.","Important. Needs a real answer or action from the author."]}},"messages":[{"id":"sponsor","from":"Jessica, content placement agency","subject":"Sponsored placement opportunity - guaranteed dofollow links","body":"Dear Webmaster,\n\nI hope this message finds you well. My name is Jessica and I represent a content placement agency. We have several clients in the fintech and VPN space who would love to publish a sponsored article on your blog. We offer $80 per placement with a dofollow backlink and can provide 1,500-word content at no cost to you. Please reply with your best price for 5 placements per month.\n\nBest regards,\nJessica","latency_ms":575.7,"input_tokens":557,"answers":{"reply_worth":{"confidence":0.6808143975979468,"legend":{"3":"Important. Needs a real answer or action from the author.","2":"Useful exchange. Worth a short reply this week.","1":"Low value. Polite decline or archive is enough.","0":"Waste of time. Would be handled by a spam filter."},"probabilities":{"2":0.04171188778913872,"3":0.0050631598395685555,"0":0.718796530798528,"1":0.2344284215727648},"score":0.33304167666974793,"type":"score"},"is_templated_outreach":{"confidence":0.9926338811038564,"noul":0.9926338811038564,"type":"noul"},"needs_reply_today":{"confidence":0.9900730159129797,"noul":0.009926984087020233,"type":"noul"},"intent":{"choice":"sponsorship","confidence":0.9250015664737385,"probabilities":{"guest_post":0.06035973628343423,"sponsorship":0.9250015664737385,"other":0.009249776413295186,"correction":0.002289126532175783,"bug_report":0.003099794297356179},"type":"choice"}}},{"id":"correction","from":"Marco, reader","subject":"Typo in your isNaN article","body":"Hi Truong,\n\nI just read your isNaN post from last year. In the table where you compare Number.isNaN() with the global isNaN(), the row for isNaN('abc') says it returns true while Number.isNaN('abc') says false. That part is right. But the next row says Number.isNaN(undefined) returns true, and it actually returns false. I tried it in the console before writing this. Could you fix it? I share that post with every junior on my team.\n\nThanks,\nMarco","latency_ms":200.9,"input_tokens":579,"answers":{"needs_reply_today":{"confidence":0.6801807245136041,"noul":0.6801807245136041,"type":"noul"},"is_templated_outreach":{"confidence":0.9758418122469958,"noul":0.024158187753004216,"type":"noul"},"reply_worth":{"confidence":0.6188416061409354,"legend":{"0":"Waste of time. Would be handled by a spam filter.","2":"Useful exchange. Worth a short reply this week.","1":"Low value. Polite decline or archive is enough.","3":"Important. Needs a real answer or action from the author."},"probabilities":{"0":0.0091437457230174,"1":0.05494258499004562,"2":0.44498127380604885,"3":0.49093239548088813},"score":2.4177023190448077,"type":"score"},"intent":{"choice":"correction","confidence":0.9422600496046581,"probabilities":{"guest_post":0.0040058959467448715,"other":0.009254540474450354,"correction":0.9422600496046581,"bug_report":0.040786011285403774,"sponsorship":0.0036935026887427187},"type":"choice"}}},{"id":"guestpost","from":"Daniel, SaaS marketing","subject":"Guest post request: Top 10 trends shaping the future of AI","body":"Hello,\n\nWe are reaching out to see if you accept guest posts. Our writer covers technology and can deliver a well-researched 2,000-word article on 'Top 10 AI trends shaping the future of work in 2027'. Topic is negotiable, and we can include links to our SaaS platform where relevant. Let us know your guidelines and pricing if applicable.\n\nRegards,\nDaniel","latency_ms":187.5,"input_tokens":554,"answers":{"is_templated_outreach":{"confidence":0.9895207638118939,"noul":0.9895207638118939,"type":"noul"},"reply_worth":{"confidence":0.6279627140105595,"legend":{"2":"Useful exchange. Worth a short reply this week.","0":"Waste of time. Would be handled by a spam filter.","3":"Important. Needs a real answer or action from the author.","1":"Low value. Polite decline or archive is enough."},"probabilities":{"1":0.350170151386395,"0":0.5916466603759428,"2":0.053107209548966514,"3":0.005075978688695579},"score":0.47161250655041476,"type":"score"},"needs_reply_today":{"confidence":0.9899000103287607,"noul":0.0100999896712394,"type":"noul"},"intent":{"choice":"guest_post","confidence":0.8711998545152296,"probabilities":{"guest_post":0.8711998545152296,"sponsorship":0.0995307280493567,"other":0.02003630521838169,"bug_report":0.005003829082644758,"correction":0.0042292831343870895},"type":"choice"}}},{"id":"bug","from":"Luka, reader","subject":"The curl example in your Decisions API post returns 404","body":"Hey Truong,\n\nI copied your curl example for the Gemini Decisions API from Friday's post and got a 404 back. I was calling /v1beta/decisions with model gemini-decision-1 and my key works for the chat endpoint. I noticed the post says to update to gemini-decision-2, so I tried that too. Same error. Is the endpoint different in Europe, or did the post miss a step? Happy to send you the exact command.\n\nLuka","latency_ms":184.0,"input_tokens":568,"answers":{"intent":{"choice":"bug_report","confidence":0.8957997797571506,"probabilities":{"correction":0.0740143686632794,"sponsorship":0.00378282822577889,"guest_post":0.0053666268731658185,"bug_report":0.8957997797571506,"other":0.02103639648062526},"type":"choice"},"reply_worth":{"confidence":0.6062533055799719,"legend":{"3":"Important. Needs a real answer or action from the author.","1":"Low value. Polite decline or archive is enough.","0":"Waste of time. Would be handled by a spam filter.","2":"Useful exchange. Worth a short reply this week."},"probabilities":{"3":0.5983283190800144,"1":0.05011074504478542,"2":0.33067290458824555,"0":0.0208880312869546},"score":2.5064415114613197,"type":"score"},"is_templated_outreach":{"confidence":0.9743662760226337,"noul":0.025633723977366286,"type":"noul"},"needs_reply_today":{"confidence":0.929964463587973,"noul":0.929964463587973,"type":"noul"}}},{"id":"cryptic","from":"unknown sender, Telegram @markgrowth99","subject":"collab ???","body":"hey saw ur blog. i have a project that will be very interesting for ur audience. reply or add me on telegram @markgrowth99 and i will share the details. hurry, limited slots for partners.","latency_ms":182.9,"input_tokens":497,"answers":{"intent":{"choice":"other","confidence":0.8628467859724153,"probabilities":{"sponsorship":0.11139343148188492,"guest_post":0.017415148856794554,"other":0.8628467859724153,"bug_report":0.0045100842033919016,"correction":0.003834549485513502},"type":"choice"},"reply_worth":{"confidence":0.7897406785596107,"legend":{"1":"Low value. Polite decline or archive is enough.","0":"Waste of time. Would be handled by a spam filter.","3":"Important. Needs a real answer or action from the author.","2":"Useful exchange. Worth a short reply this week."},"probabilities":{"0":0.820228130575176,"3":0.0017528719574224285,"1":0.16903974323327667,"2":0.00897925423412485},"score":0.19225686757379365,"type":"score"},"is_templated_outreach":{"confidence":0.9724750284307548,"noul":0.9724750284307548,"type":"noul"},"needs_reply_today":{"confidence":0.9903776402468002,"noul":0.009622359753199704,"type":"noul"}}}],"probe":[{"questions":1,"latencies_ms":[532.9,220.0,175.0],"median_ms":220.0,"input_tokens":237,"answers":1},{"questions":4,"latencies_ms":[306.7,193.8,188.3],"median_ms":193.8,"input_tokens":397,"answers":4},{"questions":20,"latencies_ms":[205.4,245.4,196.5],"median_ms":205.4,"input_tokens":1313,"answers":20},{"questions":60,"latencies_ms":[327.6,226.8,300.2],"median_ms":300.2,"input_tokens":3633,"answers":60}]};

const MSG_LABELS = {
  sponsor: "Link-selling pitch",
  correction: "isNaN typo report",
  guestpost: "Guest post pitch",
  bug: "curl example 404",
  cryptic: '"collab ???" on Telegram',
};

const INTENT_LABELS = {
  bug_report: "bug report",
  correction: "correction",
  guest_post: "guest post",
  sponsorship: "sponsorship",
  other: "other",
};

const LEVELS = ["0", "1", "2", "3"];
const DEFAULTS = { trust: 0.8, outreach: 0.9, reply: 0.7 };

const SLIDERS = [
  { key: "trust", id: "dt-trust", label: "Trust cutoff", hint: "If the intent confidence is below this, a human reads the message." },
  { key: "outreach", id: "dt-outreach", label: "Outreach cutoff", hint: "Above this, templated pitches and low-value mail get archived." },
  { key: "reply", id: "dt-reply", label: "Reply-today cutoff", hint: "If P(needs a reply today) clears this, the message is flagged for today." },
];

function f2(x) {
  return Number(x).toFixed(2);
}

function f3(x) {
  return Number(x).toFixed(3);
}

function decide(a, cuts) {
  const intent = a.intent;
  if (intent.confidence < cuts.trust) {
    return {
      cls: "escalate",
      title: "Needs a human read",
      reason: "Intent confidence " + f2(intent.confidence) + " is below your trust cutoff of " + f2(cuts.trust) + ".",
    };
  }
  const templated = a.is_templated_outreach.noul;
  const pitch = intent.choice === "sponsorship" || intent.choice === "guest_post";
  if (pitch && templated >= cuts.outreach) {
    return {
      cls: "archive",
      title: "Archive: outreach",
      reason: "Intent is " + INTENT_LABELS[intent.choice] + " at " + f2(intent.confidence) +
        " and templated outreach is " + f2(templated) + ", at or above your " + f2(cuts.outreach) + " cutoff.",
    };
  }
  if (templated >= cuts.outreach && a.reply_worth.score < 1) {
    return {
      cls: "archive",
      title: "Archive: low value",
      reason: "Templated outreach is " + f2(templated) + " and reply worth is " + f2(a.reply_worth.score) + " of 3.",
    };
  }
  if (a.needs_reply_today.noul >= cuts.reply) {
    return {
      cls: "today",
      title: "Reply today",
      reason: "P(needs a reply today) is " + f2(a.needs_reply_today.noul) + ", at or above your " + f2(cuts.reply) + " cutoff.",
    };
  }
  if (a.reply_worth.score >= 2) {
    return {
      cls: "week",
      title: "Reply this week",
      reason: "P(needs a reply today) is " + f2(a.needs_reply_today.noul) + ", under your " + f2(cuts.reply) +
        " cutoff, but reply worth is " + f2(a.reply_worth.score) + " of 3.",
    };
  }
  return { cls: "week", title: "Read later", reason: "No rule fired. Nothing about this message clears a cutoff." };
}

function BarRow({ label, value, win, title }) {
  return (
    <div className={"dt-bar" + (win ? " is-win" : "")} title={title}>
      <span className="dt-bar-label">{label}</span>
      <span className="dt-bar-track">
        <span className="dt-bar-fill" style={{ width: Math.max(1, Math.min(100, value * 100)) + "%" }} />
      </span>
      <span className="dt-bar-val">{f2(value)}</span>
    </div>
  );
}

function AnswerCards({ answers }) {
  const a = answers;
  const q = DATA.questions;
  const intentProbs = Object.entries(a.intent.probabilities).sort((x, y) => y[1] - x[1]);
  const scoreProbs = LEVELS.map((lvl) => a.reply_worth.probabilities[lvl] || 0);
  const topScore = Math.max(...scoreProbs);

  return (
    <div className="dt-answers">
      <section className="dt-ans">
        <header className="dt-ans-head"><code>intent</code><span className="dt-ans-type">choice · 5 options</span></header>
        <p className="dt-ans-q">{q.intent.instructions}</p>
        {intentProbs.map(([key, p]) => (
          <BarRow key={key} label={INTENT_LABELS[key] || key} value={p} win={key === a.intent.choice} title={q.intent.criteria[key] || ""} />
        ))}
        <p className="dt-stat">confidence {f2(a.intent.confidence)} on {INTENT_LABELS[a.intent.choice]}</p>
      </section>

      {["needs_reply_today", "is_templated_outreach"].map((key) => {
        const v = a[key];
        return (
          <section className="dt-ans" key={key}>
            <header className="dt-ans-head"><code>{key}</code><span className="dt-ans-type">noul · yes/no</span></header>
            <p className="dt-ans-q">{q[key].instructions}</p>
            <div className="dt-meter" role="img" aria-label={"P(yes) " + f3(v.noul)}>
              <span className={"dt-meter-yes" + (v.noul >= 0.5 ? " is-high" : "")} style={{ width: Math.max(0, Math.min(100, v.noul * 100)) + "%" }} />
            </div>
            <div className="dt-meter-scale"><span>no (0)</span><span>yes (1)</span></div>
            <p className="dt-stat">P(yes) <strong>{f3(v.noul)}</strong> · confidence {f3(v.confidence)}</p>
          </section>
        );
      })}

      <section className="dt-ans">
        <header className="dt-ans-head"><code>reply_worth</code><span className="dt-ans-type">score · levels 0–3</span></header>
        <p className="dt-ans-q">{q.reply_worth.instructions}</p>
        {LEVELS.map((lvl, index) => {
          const p = scoreProbs[index];
          return (
            <BarRow key={lvl} label={"level " + lvl} value={p} win={p === topScore} title={q.reply_worth.criteria[index] || ""} />
          );
        })}
        <p className="dt-stat">score {f2(a.reply_worth.score)} of 3 · confidence {f2(a.reply_worth.confidence)}</p>
      </section>
    </div>
  );
}

export function DecisionTriageExample() {
  const [selected, setSelected] = useState(DATA.messages[0].id);
  const [cuts, setCuts] = useState(DEFAULTS);

  const m = DATA.messages.find((item) => item.id === selected);
  const decisions = Object.fromEntries(DATA.messages.map((item) => [item.id, decide(item.answers, cuts)]));
  const d = decisions[m.id];

  const counts = { archive: 0, today: 0, week: 0, escalate: 0 };
  Object.values(decisions).forEach((item) => { counts[item.cls] += 1; });

  const cost = (m.input_tokens * 0.1) / 1e6;

  return (
    <fieldset className="decision-triage">
      <legend>Triage five reader emails (recorded run)</legend>
      <p className="dt-note">Recorded run: model <code>gemini-decision-2</code>, Dec 16, 2026. No model runs in this page. Pick a message, then move the three cutoffs to see how the app&rsquo;s decision changes.</p>

      <div className="dt-body">
        <div className="dt-list" role="tablist" aria-label="Inbox messages">
          {DATA.messages.map((item) => {
            const itemDecision = decisions[item.id];
            const active = item.id === selected;
            return (
              <button
                key={item.id}
                type="button"
                role="tab"
                aria-selected={active}
                className={"dt-msg" + (active ? " is-selected" : "")}
                onClick={() => setSelected(item.id)}
              >
                <span className="dt-msg-label">{MSG_LABELS[item.id]}</span>
                <span className="dt-msg-sub">
                  <i className={"dt-dot dt-dot-" + itemDecision.cls} />
                  {INTENT_LABELS[item.answers.intent.choice]} · {f2(item.answers.intent.confidence)}
                </span>
              </button>
            );
          })}
        </div>

        <div className="dt-panel">
          <p className="dt-from">From: {m.from}</p>
          <h4 className="dt-subject">{m.subject}</h4>
          <p className="dt-text">{m.body}</p>

          <div className={"dt-decision dt-decision-" + d.cls}>
            <p className="dt-decision-title"><span className="dt-pill">App decision</span>{d.title}</p>
            <p className="dt-decision-reason">{d.reason}</p>
          </div>

          <AnswerCards answers={m.answers} />

          <p className="dt-usage">
            Recorded call: {Math.round(m.latency_ms)} ms · {m.input_tokens} input tokens · 0 output tokens · list price ≈ ${cost.toFixed(6)} per message
          </p>

          <details className="dt-raw">
            <summary>Recorded API response (raw)</summary>
            <pre>{JSON.stringify({ answers: m.answers, usage: { total_input_tokens: m.input_tokens, total_output_tokens: 0 } }, null, 2)}</pre>
          </details>
        </div>
      </div>

      <div className="dt-policy">
        <p className="dt-policy-title">App policy · your cutoffs (not the model)</p>
        <div className="dt-sliders">
          {SLIDERS.map((slider) => (
            <label className="dt-slider" key={slider.key} htmlFor={slider.id}>
              <span className="dt-slider-label">{slider.label}</span>
              <span className="dt-slider-hint">{slider.hint}</span>
              <span className="dt-slider-row">
                <input
                  id={slider.id}
                  type="range"
                  min="0.50"
                  max="0.99"
                  step="0.01"
                  value={cuts[slider.key]}
                  onChange={(event) => setCuts({ ...cuts, [slider.key]: parseFloat(event.target.value) })}
                />
                <output htmlFor={slider.id}>{f2(cuts[slider.key])}</output>
              </span>
            </label>
          ))}
        </div>
      </div>

      <div className="dt-foot">
        <div className="dt-counts" aria-live="polite">
          <span className="dt-count">{counts.archive} archived</span>
          <span className="dt-count dt-count-today">{counts.today} reply today</span>
          <span className="dt-count dt-count-week">{counts.week} this week</span>
          <span className="dt-count dt-count-escalate">{counts.escalate} for you</span>
        </div>
        <button className="dt-reset" type="button" onClick={() => setCuts(DEFAULTS)}>Reset cutoffs</button>
      </div>
    </fieldset>
  );
}
