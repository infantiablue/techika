"use client";

import { useState } from "react";

export function PropertyExample() {
  const [shape, setShape] = useState("plain");
  const [key, setKey] = useState("toString");
  const obj = shape === "bare" ? Object.create(null) : {};
  obj.name = "Alice";
  if (shape === "shadow") obj.hasOwnProperty = false;

  return (
    <fieldset className="article-example">
      <legend>Try a property check</legend>
      <label>Object
        <select value={shape} onChange={event => setShape(event.target.value)}>
          <option value="plain">Plain object</option>
          <option value="bare">No prototype</option>
          <option value="shadow">Shadowed method</option>
        </select>
      </label>
      <label>Key
        <input value={key} onChange={event => setKey(event.target.value)}
          onKeyDown={event => {
            // The live preview shares the article editor's save form.
            if (event.key === "Enter") event.preventDefault();
          }} />
      </label>
      <p>Every object has an own <code>name</code> property. Try <code>name</code>, <code>toString</code> or <code>missing</code>.</p>
      <output>
        <code>Object.hasOwn(obj, key)</code> → {String(Object.hasOwn(obj, key))}<br />
        <code>obj.hasOwnProperty(key)</code> → {typeof obj.hasOwnProperty === "function" ? String(obj.hasOwnProperty(key)) : "TypeError (method unavailable)"}<br />
        <code>key in obj</code> → {String(key in obj)}
      </output>
    </fieldset>
  );
}

export function TransportExample() {
  const [seconds, setSeconds] = useState(15);
  const [viewers, setViewers] = useState(100);
  return (
    <fieldset className="article-example">
      <legend>Estimate traffic for one hour</legend>
      <label>Poll every {seconds} seconds
        <input type="range" min="1" max="60" value={seconds} onChange={event => setSeconds(event.target.valueAsNumber)} />
      </label>
      <label>Viewers
        <select value={viewers} onChange={event => setViewers(Number(event.target.value))}>
          {[1, 100, 1000, 10000].map(n => <option key={n}>{n}</option>)}
        </select>
      </label>
      <output>
        <strong>Polling</strong> ≈ {(Math.round(3600 * viewers / seconds)).toLocaleString("en-US")} requests per hour, averaging {seconds / 2} seconds of waiting per change.<br />
        <strong>SSE</strong> uses {viewers} open response streams for scores.<br />
        <strong>WebSockets</strong> use {viewers} open connections for scores and commands.
      </output>
      <p>Assumes one tab per viewer, evenly timed polls, random change times and no reconnects. Push skips the polling wait. Network and upstream delays still apply.</p>
    </fieldset>
  );
}
