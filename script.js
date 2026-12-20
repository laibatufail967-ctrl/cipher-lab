"use strict";
/* ===== Helpers (A=0 ... Z=25) ===== */
const $ = id => document.getElementById(id);
const mod = (n, m = 26) => ((n % m) + m) % m;
const clean = s => s.toUpperCase().replace(/[^A-Z]/g, "");
const L2N = ch => ch.charCodeAt(0) - 65;
const N2L = n => String.fromCharCode(65 + mod(n));
const gcd = (a, b) => (b ? gcd(b, a % b) : a);
const modInv = d => { for (let i = 1; i < 26; i++) if (mod(d * i) === 1) return i; return null; };
const showErr = (id, m) => { $(id).innerHTML = m ? `<div class="err">⚠ ${m}</div>` : ""; };
const show = (id, html) => { const e = $(id); e.innerHTML = html; e.classList.remove("hidden"); };
const hide = id => $(id).classList.add("hidden");
const ENG = [8.17,1.49,2.78,4.25,12.7,2.23,2.02,6.09,6.97,0.15,0.77,4.03,2.41,6.75,7.51,1.93,0.1,5.99,6.33,9.06,2.76,0.98,2.36,0.15,1.97,0.07];

function chart(text) {
  const c = Array(26).fill(0); for (const ch of text) c[L2N(ch)]++;
  const tot = text.length || 1, max = Math.max(...c, 1);
  return `<p><b>Ciphertext letter frequency</b> (%) – compare with English (E, T, A, O are common):</p><div class="bars">` +
    c.map((v, i) => `<div class="bar" style="height:${v / max * 100}%" title="${N2L(i)}: ${(v / tot * 100).toFixed(1)}%"><span>${N2L(i)}</span></div>`).join("") + `</div>`;
}

/* ===== Navigation ===== */
$("menuBtn").onclick = () => $("nav").classList.toggle("open");
document.querySelectorAll("nav a").forEach(a => a.onclick = () => $("nav").classList.remove("open"));
document.querySelectorAll(".tab").forEach(t => t.onclick = () => {
  const sec = t.closest(".cipher");
  sec.querySelectorAll(".tab").forEach(x => x.classList.remove("on"));
  sec.querySelectorAll(".pane").forEach(x => x.classList.remove("on"));
  t.classList.add("on"); $(t.dataset.tab).classList.add("on");
});

/* ===== HILL CIPHER ===== */
function hillKey() {
  const raw = ["ha", "hb", "hc", "hd"].map(i => $(i).value.trim());
  if (raw.some(v => !/^-?\d+$/.test(v))) throw "Key matrix: enter a whole number in all four boxes.";
  const [a, b, c, d] = raw.map(v => mod(parseInt(v, 10)));
  const det = mod(a * d - b * c), g = gcd(det, 26);
  if (g !== 1) throw `Invalid key: det = (${a}·${d} − ${b}·${c}) mod 26 = ${det}, and gcd(${det}, 26) = ${g}, not 1. No inverse exists, so decryption would be impossible. Choose another matrix.`;
  const di = modInv(det);
  return { a, b, c, d, det, di, inv: [mod(di * d), mod(-di * b), mod(-di * c), mod(di * a)] };
}

function hillRun(mode) {
  showErr("hErr", ""); hide("hOut");
  try {
    const k = hillKey();
    const raw = $("htext").value;
    let t = clean(raw);
    if (!t) throw "Please enter some text. At least one letter A–Z is required.";
    const notes = [];
    if (t.length !== raw.replace(/\s/g, "").length) notes.push("Spaces, digits and symbols were removed.");
    if (t.length % 2) {
      if (mode === "dec") throw "Ciphertext must have an even number of letters (pairs of 2).";
      t += "X"; notes.push("Odd length: padded with X.");
    }
    const [m1, m2, m3, m4] = mode === "enc" ? [k.a, k.b, k.c, k.d] : k.inv;
    let res = "", rows = "";
    for (let i = 0; i < t.length; i += 2) {
      const p1 = L2N(t[i]), p2 = L2N(t[i + 1]);
      const r1 = mod(m1 * p1 + m2 * p2), r2 = mod(m3 * p1 + m4 * p2);
      res += N2L(r1) + N2L(r2);
      rows += `<tr><td>${t[i]}${t[i + 1]}</td><td>[${p1}, ${p2}]</td><td>(${m1}·${p1} + ${m2}·${p2}) = ${m1 * p1 + m2 * p2} mod 26 = ${r1}<br>(${m3}·${p1} + ${m4}·${p2}) = ${m3 * p1 + m4 * p2} mod 26 = ${r2}</td><td>[${r1}, ${r2}] → <b>${N2L(r1)}${N2L(r2)}</b></td></tr>`;
    }
    show("hOut", `<h3>${mode === "enc" ? "Ciphertext" : "Plaintext"}</h3><div class="result">${res}</div>${notes.map(n => `<p>ℹ ${n}</p>`).join("")}
      <h3>Key calculations</h3>
      <p>K = [[${k.a}, ${k.b}], [${k.c}, ${k.d}]]<br>det = (${k.a}·${k.d} − ${k.b}·${k.c}) mod 26 = ${k.det}; gcd(${k.det}, 26) = 1 ✔<br>
      det⁻¹: ${k.det} × ${k.di} = ${k.det * k.di} ≡ 1 (mod 26), so det⁻¹ = ${k.di}<br>
      K⁻¹ = ${k.di} · [[${k.d}, −${k.b}], [−${k.c}, ${k.a}]] mod 26 = [[${k.inv[0]}, ${k.inv[1]}], [${k.inv[2]}, ${k.inv[3]}]]</p>
      <h3>Step-by-step (using ${mode === "enc" ? "K" : "K⁻¹"})</h3>
      <table><tr><th>Pair</th><th>Numbers</th><th>Calculation</th><th>Result</th></tr>${rows}</table>`);
  } catch (e) { showErr("hErr", e); }
}
$("hEnc").onclick = () => hillRun("enc");
$("hDec").onclick = () => hillRun("dec");
$("hClr").onclick = () => { $("htext").value = ""; showErr("hErr", ""); hide("hOut"); };

function hillDecWith(t, m) {
  let r = "";
  for (let i = 0; i < t.length; i += 2) {
    const p = L2N(t[i]), q = L2N(t[i + 1]);
    r += N2L(m[0] * p + m[1] * q) + N2L(m[2] * p + m[3] * q);
  }
  return r;
}

$("hBrute").onclick = () => {
  hide("hbOut");
  const t = clean($("hbText").value), crib = clean($("hbCrib").value);
  if (!t || t.length % 2) return show("hbOut", `<div class="err">⚠ Enter ciphertext letters with an even length.</div>`);
  if (!crib) return show("hbOut", `<div class="err">⚠ Enter a word you expect in the plaintext.</div>`);
  let valid = 0, found = [];
  for (let a = 0; a < 26; a++) for (let b = 0; b < 26; b++) for (let c = 0; c < 26; c++) for (let d = 0; d < 26; d++) {
    const det = mod(a * d - b * c); if (gcd(det, 26) !== 1) continue;
    valid++;
    const di = modInv(det), m = [mod(di * d), mod(-di * b), mod(-di * c), mod(di * a)];
    const p = hillDecWith(t, m);
    if (p.includes(crib) && found.length < 12) found.push(`<tr><td>[[${a},${b}],[${c},${d}]]</td><td>${p}</td></tr>`);
  }
  show("hbOut", `<p>Checked <b>${valid.toLocaleString()}</b> valid keys (of 456,976 matrices). Showing up to 12 keys whose output contains “${crib}”:</p>
    <table><tr><th>Key (the encryption matrix)</th><th>Decrypted text</th></tr>${found.join("") || "<tr><td colspan=2>No match.</td></tr>"}</table>
    <p>Many keys give the crib by chance with short text; longer ciphertext leaves only the true key.</p>`);
};

$("hFreq").onclick = () => {
  hide("hfOut");
  const t = clean($("hfText").value);
  if (t.length < 2) return show("hfOut", `<div class="err">⚠ Enter at least 2 ciphertext letters.</div>`);
  const d = {}; for (let i = 0; i + 1 < t.length; i += 2) { const g = t[i] + t[i + 1]; d[g] = (d[g] || 0) + 1; }
  const top = Object.entries(d).sort((x, y) => y[1] - x[1]).slice(0, 5);
  show("hfOut", chart(t) + `<p><b>Most common ciphertext digraphs:</b></p><table><tr><th>Pair</th><th>Count</th></tr>${top.map(e => `<tr><td>${e[0]}</td><td>${e[1]}</td></tr>`).join("")}</table>
    <p>Idea: guess that the top pairs are TH and HE (most common in English), then solve <code>K = C·P⁻¹</code>. This works best with long ciphertext.</p>`);
};

$("hKnown").onclick = () => {
  hide("hkOut");
  const p = clean($("hkP").value), c = clean($("hkC").value);
  if (p.length !== 4 || c.length !== 4) return show("hkOut", `<div class="err">⚠ Enter exactly 4 plaintext letters and 4 ciphertext letters.</div>`);
  const [p1, p2, p3, p4] = [...p].map(L2N), [c1, c2, c3, c4] = [...c].map(L2N);
  const dp = mod(p1 * p4 - p3 * p2);
  if (gcd(dp, 26) !== 1) return show("hkOut", `<div class="err">⚠ The plaintext matrix has det = ${dp} (not coprime with 26), so it cannot be inverted. Use different plaintext pairs.</div>`);
  const di = modInv(dp), pi = [mod(di * p4), mod(-di * p3), mod(-di * p2), mod(di * p1)];
  const K = [mod(c1 * pi[0] + c3 * pi[2]), mod(c1 * pi[1] + c3 * pi[3]), mod(c2 * pi[0] + c4 * pi[2]), mod(c2 * pi[1] + c4 * pi[3])];
  const kd = mod(K[0] * K[3] - K[1] * K[2]);
  const ok = gcd(kd, 26) === 1;
  show("hkOut", `<p>P = [[${p1},${p3}],[${p2},${p4}]], C = [[${c1},${c3}],[${c2},${c4}]]<br>det(P) = ${dp}, det(P)⁻¹ = ${di}, P⁻¹ = [[${pi[0]},${pi[1]}],[${pi[2]},${pi[3]}]]</p>
    <p><b>K = C · P⁻¹ mod 26 = [[${K[0]}, ${K[1]}], [${K[2]}, ${K[3]}]]</b></p>
    ${ok ? "<p>✔ Recovered key is valid. Type it into the tool tab to confirm.</p>" : "<p>⚠ This matrix is not invertible, so these letters are not from a valid Hill ciphertext.</p>"}`);
};

/* ===== VIGENERE CIPHER ===== */
function vigCrypt(text, key, mode) {
  let j = 0, out = "";
  for (const ch of text) {
    if (/[A-Z]/.test(ch)) { out += N2L(L2N(ch) + (mode === "enc" ? 1 : -1) * L2N(key[j % key.length])); j++; }
    else out += ch;
  }
  return out;
}

function vigRun(mode) {
  showErr("vErr", ""); hide("vOut");
  const text = $("vtext").value.toUpperCase(), key = $("vkey").value.trim().toUpperCase();
  if (!/[A-Z]/.test(text)) return showErr("vErr", "Please enter some text containing at least one letter A–Z.");
  if (!key) return showErr("vErr", "Please enter a keyword.");
  if (!/^[A-Z]+$/.test(key)) return showErr("vErr", "The keyword must contain letters A–Z only (no spaces, digits or symbols).");
  const res = vigCrypt(text, key, mode);
  let j = 0, rows = "";
  const letters = [...text].filter(c => /[A-Z]/.test(c)).length;
  for (const ch of text) {
    if (!/[A-Z]/.test(ch)) continue;
    if (j >= 60) break;
    const k = key[j % key.length], p = L2N(ch), kn = L2N(k);
    const raw = mode === "enc" ? p + kn : p - kn, r = mod(raw);
    rows += `<tr><td>${j + 1}</td><td>${ch} (${p})</td><td>${k} (${kn})</td><td>${mode === "enc" ? `${p} + ${kn} = ${raw}` : `${p} − ${kn} = ${raw}`} → mod 26 = ${r}</td><td><b>${N2L(r)}</b></td></tr>`;
    j++;
  }
  show("vOut", `<h3>${mode === "enc" ? "Ciphertext" : "Plaintext"}</h3><div class="result">${res}</div>
    <p>Key repeats as: <code>${[...Array(Math.min(letters, 30))].map((_, i) => key[i % key.length]).join("")}</code> (spaces/symbols are kept and skip the key)</p>
    <h3>Step-by-step</h3><table><tr><th>#</th><th>Input letter</th><th>Key letter</th><th>Calculation</th><th>Output</th></tr>${rows}</table>
    ${letters > 60 ? "<p>Only the first 60 letters are shown in the table.</p>" : ""}`);
}
$("vEnc").onclick = () => vigRun("enc");
$("vDec").onclick = () => vigRun("dec");
$("vClr").onclick = () => { $("vtext").value = ""; showErr("vErr", ""); hide("vOut"); };

$("vBrute").onclick = () => {
  hide("vbOut");
  const t = clean($("vbText").value), crib = clean($("vbCrib").value);
  if (!t) return show("vbOut", `<div class="err">⚠ Enter ciphertext letters.</div>`);
  if (!crib) return show("vbOut", `<div class="err">⚠ Enter a word you expect in the plaintext.</div>`);
  let tried = 0; const found = [];
  const nums = [...t].map(L2N);
  (function rec(key, max) {
    if (key.length) {
      tried++;
      const p = nums.map((n, i) => N2L(n - key[i % key.length])).join("");
      if (p.includes(crib) && found.length < 12) found.push(`<tr><td>${key.map(N2L).join("")}</td><td>${p}</td></tr>`);
    }
    if (key.length < max) for (let i = 0; i < 26; i++) rec([...key, i], max);
  })([], 4);
  show("vbOut", `<p>Tried <b>${tried.toLocaleString()}</b> keys (length 1–4). Matches for “${crib}”:</p>
    <table><tr><th>Key</th><th>Decrypted text</th></tr>${found.join("") || "<tr><td colspan=2>No match.</td></tr>"}</table>`);
};

const SAMPLE = "Cryptography is the practice of securing information so that only the intended people can read it. In the past soldiers and diplomats used simple ciphers to hide their messages from enemies. Over time people learned that a cipher with a short repeating key leaks its structure, and mathematicians developed methods to break such systems by studying the patterns of letters that remain in the secret text.";
$("vSample").onclick = () => { $("vfText").value = vigCrypt(clean(SAMPLE), "CIPHER", "enc"); };

$("vFreq").onclick = () => {
  hide("vfOut");
  const t = clean($("vfText").value);
  if (t.length < 40) return show("vfOut", `<div class="err">⚠ Enter at least 40 ciphertext letters (use “Load Sample” for a demo).</div>`);
  // Kasiski
  const pos = {}; for (let i = 0; i + 3 <= t.length; i++) (pos[t.substr(i, 3)] ||= []).push(i);
  const fac = Array(21).fill(0); const reps = [];
  for (const [g, ps] of Object.entries(pos)) if (ps.length > 1) {
    const ds = []; for (let i = 1; i < ps.length; i++) ds.push(ps[i] - ps[i - 1]);
    reps.push(`${g}: distances ${ds.join(", ")}`);
    ds.forEach(d => { for (let f = 2; f <= 20; f++) if (d % f === 0) fac[f]++; });
  }
  // IC per key length
  const ics = [];
  for (let len = 1; len <= 12; len++) {
    let sum = 0;
    for (let s = 0; s < len; s++) {
      const col = []; for (let i = s; i < t.length; i += len) col.push(t[i]);
      const c = Array(26).fill(0); col.forEach(x => c[L2N(x)]++);
      const n = col.length; sum += n > 1 ? c.reduce((a, v) => a + v * (v - 1), 0) / (n * (n - 1)) : 0;
    }
    ics.push(sum / len);
  }
  const best = Math.max(...ics);
  const guess = ics.findIndex(v => v >= best * 0.92) + 1;
  // Solve columns by chi-squared
  let key = "";
  for (let s = 0; s < guess; s++) {
    const col = []; for (let i = s; i < t.length; i += guess) col.push(L2N(t[i]));
    let bs = 0, bc = Infinity;
    for (let sh = 0; sh < 26; sh++) {
      const c = Array(26).fill(0); col.forEach(n => c[mod(n - sh)]++);
      const chi = c.reduce((a, v, i) => a + (v - col.length * ENG[i] / 100) ** 2 / (col.length * ENG[i] / 100), 0);
      if (chi < bc) { bc = chi; bs = sh; }
    }
    key += N2L(bs);
  }
  const plain = vigCrypt(t, key, "dec");
  const facRows = fac.map((v, f) => v ? `${f}: ${v}` : "").filter(Boolean).join(" &nbsp; ");
  show("vfOut", `<h3>Kasiski examination</h3><p>Repeated trigrams: ${reps.slice(0, 8).join(" | ") || "none found"}</p><p>Factor counts of distances: ${facRows || "none"}</p>
    <h3>Index of Coincidence by key length (English ≈ 0.065)</h3>
    <table><tr>${ics.map((_, i) => `<th>${i + 1}</th>`).join("")}</tr><tr>${ics.map(v => `<td>${v.toFixed(3)}</td>`).join("")}</tr></table>
    <h3>Result</h3><p>Estimated key length: <b>${guess}</b><br>Recovered key (frequency analysis per column): <b class="result">${key}</b></p>
    <p>Decrypted text:</p><div class="result" style="font-size:1rem">${plain}</div>${chart(t)}
    <p>If the text looks wrong, the ciphertext may be too short; try a longer one.</p>`);
};

$("vKnown").onclick = () => {
  hide("vkOut");
  const p = clean($("vkP").value), c = clean($("vkC").value);
  if (!p || !c) return show("vkOut", `<div class="err">⚠ Enter both plaintext and ciphertext letters.</div>`);
  if (p.length !== c.length) return show("vkOut", `<div class="err">⚠ Plaintext and ciphertext must have the same number of letters (${p.length} vs ${c.length}).</div>`);
  const ks = [...p].map((ch, i) => N2L(L2N(c[i]) - L2N(ch))).join("");
  let per = ks.length;
  for (let n = 1; n < ks.length; n++) if ([...ks].every((ch, i) => ch === ks[i % n])) { per = n; break; }
  show("vkOut", `<p>Key stream Kᵢ = (Cᵢ − Pᵢ) mod 26:</p><div class="result">${ks}</div>
    <p>Repeating part (the key): <b class="result">${ks.slice(0, per)}</b>${per === ks.length ? " (no repetition seen; give more text to see the period)" : ""}</p>`);
};
