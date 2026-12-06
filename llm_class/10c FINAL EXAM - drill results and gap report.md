# MGT 802 Final Exam: Drill Results and Gap Report

**Prepared:** Dec 6, 2026 · **Exam:** Tue Dec 15, 2026 (multiple choice + one open-ended "explain the sticker" question)
**Source:** the full drill bank (`10b FINAL EXAM - drill bank.md`), 28 rounds, all answers logged question by question.

---

## 0. Note for the Claude in the LLM-class window

Michal used a side window to run the drill bank once, end to end. This report is the handoff. Use it to plan the rest of his studying.

**How Michal wants to study (follow these):**
- **Drills plus a short explanation of each miss.** Keep feedback factual and brief. No "slow down" or "take a breath" coaching, and don't underestimate his exam performance. He takes a lot of exams.
- **Many misses were first exposure, not carelessness.** He had not read every unit before drilling, and the KV cache (Dec 8) and Mixture of Experts (Dec 10) classes hadn't happened yet. Treat misses as "not learned yet" and teach the idea.
- **No optional-reading material.** Skip the lethal trifecta, multi-head latent attention (MLA), etc. It's not tested in the drills.
- **The sticker should be learned open-ended, not by multiple choice.** He found multiple-choice sticker questions unhelpful ("not sticking"). Teach it **step by step, bottom to top, one box at a time, with a memory hook**, and have him explain each box back before adding the next. Section 5 has the plan. This was saved for your window.

---

## 1. Headline results

| | Score |
|---|---|
| **Overall (scored questions)** | **120 / 146 = 82%** |
| First half (rounds 1–14) | 53 / 70 = 76% |
| Second half (rounds 15–28) | 67 / 76 = **88%** |

**Trend:** a clear improvement. Most early misses were first-exposure concepts. After a one-paragraph explanation, he usually got the next question on the same idea right (examples in section 4).

*Excluded:* one optional-reading question (lethal trifecta). *Not asked:* S1, S14 and S15, because multiple-choice sticker questions were stopped partway through.

---

## 2. Score by unit

| Unit | Score | % | Status |
|---|---|---|---|
| 7. Post-training (SFT, RL, RLHF) | 13 / 13 | 100% | ✅ Solid |
| 9. Agents and harnesses | 13 / 13 | 100% | ✅ Solid |
| 4. Attention | 11 / 12 | 92% | ✅ Solid (one combining-outputs slip) |
| 8. Reasoning models | 9 / 10 | 90% | ✅ Solid |
| 1. Neural nets and learning | 7 / 8 | 88% | ✅ Solid |
| 6. Information theory and facts | 10 / 12 | 83% | 🟡 Mostly solid; entropy/bits intuition |
| 5. Transformer as a system | 8 / 10 | 80% | 🟡 Logits, BERT |
| 10. KV cache and attention variants | 12 / 15 | 80% | 🟡 Learned during drilling; class not held yet |
| 2. RNNs | 6 / 8 | 75% | 🟡 LSTM, why RNNs handle any length |
| S. Sticker (multiple choice, stopped early) | 9 / 12 | 75% | 🟠 Arrows and "shifted right" (see section 5) |
| 11. Mixture of Experts | 11 / 15 | 73% | 🟠 Learned during drilling; four distinct gaps |
| X. Mixed / connecting | 7 / 10 | 70% | 🟠 Cross-unit links (MoE, train vs. generate) |
| **3. Embeddings** | **4 / 8** | **50%** | 🔴 **Weakest unit** |

---

## 3. What Michal is comfortable with (don't spend much time here)

- **The whole post-training story:** base model = document simulator, SFT = same algorithm with new data, why RL follows SFT, RLHF rankings → reward model → single score, reward gaming and why RLHF stops early, verifiable vs. unverifiable, the Go example, the discriminator–generator gap, Swiss cheese.
- **Agents:** tools in a loop, the harness runs the tools, tool descriptions reach the model as prompt text, ReAct order, workflows vs. agents, all five patterns (routing, chaining, parallelization, orchestrator-workers, evaluator-optimizer), harness-first fixes, mistake-proofed tools, conversation history as memory.
- **Attention mechanics:** Q/K/V roles, dot product, √d scaling, −∞ masking, why ×0 fails (e⁰ = 1), weighted sum of values, adding to the residual vector, quadratic cost, the definition of self-attention.
- **Reasoning:** fixed compute per token, RLVR, emergent "wait", response length rising together with accuracy, inference-time scaling, cost trade-off, distillation risk.
- **Neural-net basics:** neuron = weighted sum + bias, ReLU non-linearity, loss, gradient descent, backprop, parameters, LLMs using the same recipe.
- **Decoding:** greedy, beam search, temperature in both directions, autoregressive, layer norm, why Transformers train in parallel.
- **Information theory (mostly):** cross-entropy as the "assume Q, reality P" cost, its minimum = entropy, KL = wasted bits, pre-training loss = cross-entropy, prediction = compression, distillation uses the full distribution, facts in MLPs, ReLU as a yes/no gate, superposition.
- **Prompt caching:** answered all three cold (prefix reuse, why one early change breaks it, stable content first), plus why cached tokens are cheaper.

---

## 4. What Michal is struggling with (prioritized)

Each item gives the bank question, what he chose, the correct idea, and whether a later question showed it fixed.

### 🔴 Priority 1: Embeddings (unit 3, 4 / 8)
| Bank Q | He chose | Correct idea | Fixed? |
|---|---|---|---|
| 3.4 | skip-gram predicts "next sentence" | **Skip-gram: middle word → neighbors. CBOW: neighbors → middle word.** | Not retested |
| 3.5 | negative sampling "finds opposite meanings" | **"Negative" = random FAKE word pairs labeled 0**, which makes training a fast yes/no task | Not retested |
| 3.3 | meaning "given in a dictionary" | **"A word is known by the company it keeps"**: learned from which words appear nearby | Not retested |
| 3.1 | one-hot "places similar words too close" | **One-hot = huge + no meaning** (every pair equally unrelated). Closeness of similar words is what embeddings provide. | Not retested |

He got 3.2 (similar direction), 3.6 (king − man + woman), 3.7 (dot/cosine) and 3.8 (one vector per word → attention fixes it) right. **Suggestion:** a short teach-through of word2vec (CBOW vs. skip-gram, negative sampling) and one-hot vs. embedding, then redrill 3.1, 3.3, 3.4 and 3.5.

### 🟠 Priority 2: Mixture of Experts details (unit 11, 11 / 15)
| Bank Q | He chose | Correct idea | Fixed? |
|---|---|---|---|
| 11.5 | routing "only in the first layer" | Routing is **per token AND per layer** | Not retested |
| 11.6 | load balancing fixes "KV cache too large" | Load balancing stops **a few experts hogging the tokens** (rich-get-richer). Not about overfitting or the KV cache. | Partly: got 11.7 (auxiliary loss) next |
| 11.8 | overflow token "sent to next expert" | Overflow tokens are **dropped** and pass through the residual. Kyle corrected this exact trap in class. | Not retested |
| 11.4 | experts' outputs "concatenated" | **Weighted sum by router probabilities** (see the combining pattern below) | Not retested |
| 11.10 | *(right, but a self-declared guess)* | MoE saves **compute per token, not memory** | Got X9-type idea wrong later (below) |

### 🟠 Priority 3: How outputs get combined (a cross-unit pattern, 2 misses)
- 4.7: chose "heads are **averaged**." 11.4: chose "experts are **concatenated**." He has these swapped.
- **Rule:** **attention heads → concatenate, then × W_O. MoE experts → weighted sum by router probabilities. Plain average → never.**

### 🟡 Priority 4: KV cache phases (unit 10, 12 / 15)
| Bank Q | He chose | Correct idea | Fixed? |
|---|---|---|---|
| 10.1 | prefill = "loading weights" | **Prefill = whole prompt in parallel** (fills the cache). **Decode = one token at a time.** | Not retested |
| 10.8 | MQA shares "one output matrix" | **MQA = one K/V set shared by all heads.** GQA = one per group. MHA = one per head. | ✅ Fixed (10.9, 10.10 right) |
| 10.14 | "KV cache only works with prompt caching" | **Same stored K/V, two time scales:** KV cache within one response, prompt caching across requests | Not retested |

### 🟡 Priority 5: Cross-unit "mixed" links (X, 7 / 10)
| Bank Q | He chose | Correct idea |
|---|---|---|
| X8 | training and generation "both produce all tokens at once" | **Training is parallel** (known target + mask). **Generation is token by token.** |
| X2 | −∞ in "positional encoding & tokenization" | −∞ before softmax is used in **causal masking AND MoE top-k routing** |
| X9 | "attention stores only the last token" | **MoE stores all experts but uses a few per token** |

### 🟡 Priority 6: Single misconceptions in otherwise solid units
| Bank Q | He chose | Correct idea | Fixed? |
|---|---|---|---|
| 5.4 | logits = "probabilities after softmax" | **Logits = raw scores BEFORE softmax.** Linear → logits → softmax → probabilities. | ✅ Fixed (S7 right) |
| 5.2 | BERT for "translating speech into images" | **BERT = encoder-only → understanding/classifying** | Not retested |
| 6.2 | p = 1/8 → "8 bits" | **Information = −log₂ p → 3 bits** (½ → 1, ¼ → 2, ⅛ → 3) | ✅ Fixed (6.1 right) |
| 6.3 | high entropy = "perfectly compressed" | **High entropy = very uncertain → HARD to compress** | Not retested |
| 2.6 | didn't know LSTM | **Gates (forget/input/output) decide what to keep.** Fixes vanishing gradients. | ✅ Fixed (2.4, 2.1, 2.7 right) |
| 2.2 | RNN "reads the whole sequence at once" | **Same weights at every time step** (that's a Transformer trait he picked) | Not retested |
| 1.6 | mini-batch SGD "stops overfitting" | **Cheaper, noisier steps** | Not retested |
| 8.2 | answer-first is "wrong format" | It **crams the whole calculation into one token** (fixed compute per token) | Not retested |

---

## 5. The sticker: what to do in your window

**His multiple-choice evidence (9 / 12):**
- **Arrows are the main confusion.** S5 swapped where Q and K/V come from in cross-attention. S3 read the residual "skip" arrow as the encoder's K/V arrow.
  - Teach: **short loop around a box = residual (add input back). Long arrow crossing from the encoder = cross-attention K/V. Decoder supplies Q.**
  - After that explanation he got S11, 5.3 and 5.1 right.
- **"Outputs (shifted right)"** was **completely new to him** (S6). He was taught the table (decoder sees `<start> Le chat dort`, predicts `Le chat dort <end>`), but it hasn't been retested.
- **Solid:** positional encoding (why), masking (why), Linear → logits, softmax, Nx = stacked N times, feed-forward is per token, three kinds of attention, decoder-only = GPT, the generation loop.

**The plan he asked for:** build the diagram **bottom to top, left tower then right tower, one box at a time**.
- At each box: give the **memory hook**, have him say **what it does and why it's there** in his own words, correct briefly, then add the next box.
- Use the study guide's hook **"left reads, right writes, top chooses"** and the 30-second model answer as the target.
- Finish with training (cross-entropy + backprop + masking for parallel training) and the modern decoder-only connection, as the exam tips recommend.
- Spend extra time on **the two arrow types** and **shifted right**.

---

## 6. Redrill list (bank question IDs)

- **Must redrill (missed and never retested):** 3.1, 3.3, 3.4, 3.5 · 11.4, 11.5, 11.6, 11.8 · 4.7 · 10.1, 10.14 · X2, X8, X9 · 5.2 · 6.3 · 2.2 · 1.6 · 8.2
- **Quick confirm (missed, then fixed once):** 10.8 · 5.4 · 6.2 · 2.6 · S3, S5 (do these as open-ended sticker explanations, not multiple choice)
- **Self-declared guess:** 11.10
- **Fresh variants worth writing:** the bank has only one question each on overflow, prefill and shifted right. Write 2–3 new questions on each so he isn't just recalling the letter.

---

## 7. One-line summary for the other window

> 82% overall, rising from 76% to 88% across the session. Post-training, agents, attention and reasoning are solid. **Weakest: embeddings / word2vec (50%), then MoE details (overflow dropped, per-token-per-layer routing, load balancing = hogging, weighted-sum combining), the KV cache prefill/decode and within- vs. across-request distinction, and the concatenate-vs-weighted-sum combining rule.** Teach the sticker open-ended, bottom to top with hooks, focusing on the residual vs. cross-attention arrows and "shifted right." No optional readings. Keep feedback short and factual.
