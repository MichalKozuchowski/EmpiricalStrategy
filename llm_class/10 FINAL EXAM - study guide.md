# MGT 802 Final Exam: Study Guide (Tue Dec 15)

**Format:** the same multiple choice as the quizzes, **plus one open-ended question: explain the sticker** (the Transformer diagram Kyle handed out).
**Drill bank:** `10b FINAL EXAM - drill bank.md`
**Scope:** every class, including the two not held yet (**KV caching, Dec 8** and **Mixture of Experts, Dec 10**). Both are built from their assigned readings.

This guide is about **how things work**, not who said what. Numbers appear only where they help the idea stick.

---

## Part 0: The whole course as one story

Read this first. Every unit below is one chapter of it.

1. **A neural network is a giant pile of adjustable numbers (weights).** It learns by guessing, measuring how wrong it was (the **loss**), and nudging every weight a little in the direction that lowers the loss (**gradient descent**). **Backpropagation** figures out which way to nudge each weight.
2. **Language is a sequence**, so early models (**RNNs**) read one word at a time, carrying a running memory. But that memory faded, and the step-by-step reading was slow.
3. **Words become vectors (embeddings)**, lists of numbers where similar words sit close together.
4. **Attention** lets every word **look at every other word at once** and pull in the information it needs. It's fast (parallel) and has no fading memory.
5. **The Transformer** (the sticker) stacks attention + feed-forward layers, with residual connections and normalization, and ends in a **linear + softmax** that outputs **a probability for every possible next token**.
6. **What is it really doing?** Training minimizes **cross-entropy**, so predicting text well **is** compressing it well. Attention moves information **between** words. The feed-forward (MLP) layers seem to **store facts**.
7. **Pre-training** creates a **base model**, an internet-document simulator. **Post-training** makes it an assistant: **SFT** (copy good example conversations), then **RL** (try, check, reinforce what works). **RLHF** uses a learned judge that can be gamed.
8. **Reasoning models:** each token gets only a small fixed amount of compute, so models **need tokens to think**. RL on **checkable** problems (math, code) makes long, self-checking "thinking" **emerge**.
9. **Agents:** wrap the model in a **harness** that lets it **call tools in a loop** toward a goal.
10. **Making it cheap (KV cache):** when generating, **save each token's keys and values** so you don't recompute them. That cache is huge, so variants (**MQA, GQA**) share keys and values across heads. **Prompt caching** reuses the cache across requests if the **start of the prompt is identical**.
11. **Making it big but affordable (Mixture of Experts):** replace the one feed-forward layer with **many expert networks** plus a **router** that sends each token to only a **few**. That gives **lots of total knowledge, but little compute per token**. You still have to **store every expert**.

**Hook for the whole course:** **learn → read in order → turn words into numbers → let words look at each other → stack it → understand what it learned → teach it manners → teach it to think → give it hands → make it cheap → make it big.**

---

## Part 1: THE STICKER, a model answer for the open-ended question

### What the sticker is
The **original Transformer** diagram from *"Attention Is All You Need"* (Google, 2017), built for **translation** (e.g. English in, French out).
- **Left tower = encoder**: it **reads** the input sentence.
- **Right tower = decoder**: it **writes** the output, one token at a time.
- **Top = linear + softmax**: it **chooses** the next token.

**Hook:** **left reads, right writes, top chooses.** 📖✍️🎯

### The labeled walk-through (bottom to top)

**Left tower, the ENCODER**
1. **Inputs:** the source sentence, split into **tokens**.
2. **Input Embedding:** each token becomes a **vector** (a list of numbers) that captures its meaning. Similar words get similar vectors.
3. **Positional Encoding (⊕ with the wave symbol):** a position vector is **added** to each embedding. Attention looks at all words at once and has **no built-in sense of order**, so this tells the model **where each word is**. The original used **sine and cosine waves**.
4. **The encoder block, repeated N× (N = 6 in the original):**
   - **Multi-Head Attention (self-attention):** every word **looks at every other word** in the input and pulls in relevant context. Each word makes a **query** (what am I looking for?), a **key** (what do I contain?), and a **value** (what I'll pass along). Query · key scores → **softmax** → a **weighted sum of values**. **Multi-head** means several attention "heads" run in parallel, **each with its own learned weights**, catching **different kinds of relationships**. Their outputs are **concatenated** and mixed by one more matrix. The **three arrows** going into the box are the **Q, K, V** inputs, all coming from the same sequence here.
   - **Add & Norm:** the curved arrow that **skips around** the attention box is a **residual connection**. The box's output is **added** to its input, so each layer only **adds edits** rather than rewriting. That keeps information flowing and makes deep stacks trainable. **Layer normalization** then keeps the numbers in a stable range.
   - **Feed Forward:** a small neural network (an **MLP**) applied to **each word separately** (no word-to-word mixing here). This is where much of the model's **knowledge/facts** seems to live, and it holds **most of the parameters**.
   - **Add & Norm** again: residual + normalization around the feed-forward layer.
5. The **top encoder's output** is a context-rich vector for every input word. It gets sent across to **every decoder block** (the long arrow crossing to the right).

**Right tower, the DECODER**
6. **Outputs (shifted right):** the output words **so far**. During **training** this is the correct target sentence **shifted one position right** (it starts with a start token), so at each position the model must predict the **next** word. During **generation** it's the words the model has already produced.
7. **Output Embedding + Positional Encoding:** the same idea as the left side.
8. **The decoder block, repeated N×:**
   - **Masked Multi-Head Attention:** self-attention over the output-so-far, but **masked**. Each position can only look at **earlier** positions, never future ones. Future scores are set to **−∞ before softmax**, so they get **zero weight**. Without the mask, the model could **cheat** during training by peeking at the answer.
   - **Add & Norm.**
   - **Multi-Head Attention (encoder-decoder / cross-attention):** the middle box with the arrow from the encoder. **Queries come from the decoder** (what am I trying to write?), and **keys and values come from the encoder's output** (what did the input say?). This is how the output **looks back at the source sentence**.
   - **Add & Norm.**
   - **Feed Forward + Add & Norm**, the same as in the encoder.
9. **Linear:** projects the top decoder vector into **one score (logit) for every token in the vocabulary**. This is the "unembedding."
10. **Softmax:** turns those scores into **Output Probabilities** that are **all positive and sum to 1**.
11. **Pick a token** (the most likely one, or a sample using **temperature**), **append it to the outputs, and run the decoder again.** Repeat until an **end-of-sentence** token.

### How it learns (one paragraph)
All the weights start **random**. For each training pair, the model outputs probability distributions, and the **loss is cross-entropy**: how surprised the model was by the **correct** next token. **Backpropagation + gradient descent** nudge every weight (embeddings, attention matrices, feed-forward layers, the final linear layer) to make the correct tokens more likely. **Masking** lets the whole target sentence be trained **in parallel** without cheating.

### Why it was a breakthrough (vs. RNNs)
- **Parallel:** every word is processed **at once** instead of one by one, which makes it **fast on GPUs** and lets it scale to huge data.
- **No memory bottleneck:** every word can attend **directly** to any other word, however far away, instead of squeezing everything through one fading hidden state.
- **Cost:** attention compares every token with every other, so cost grows with the **square of the sequence length**.

### How today's chatbots differ from the sticker
- **GPT, Claude, and Llama are decoder-only:** they keep **only the right tower**, minus the cross-attention box (there's no encoder to look at). Each block = **masked self-attention → add & norm → feed forward → add & norm**, stacked many times (about 100 layers), ending in the **same linear + softmax**.
- **BERT is encoder-only**: just the left tower, which reads in **both directions**. It's good for **understanding and classifying**, not writing.
- **Modern tweaks you can mention:** the **KV cache** stores past keys and values so generation doesn't redo work. **GQA** shares keys and values across heads to shrink that cache. **Mixture of Experts** replaces the **Feed Forward** box with **many experts + a router**.

### 🎯 The 30-second version (memorize this)
> "This is the original Transformer. The **left tower is the encoder**: input tokens become **embeddings**, get **positional encodings** added for word order, then pass through **N identical blocks** of **multi-head self-attention** (each word gathers context from every other word via queries, keys and values) and a **feed-forward network** (processes each word on its own and stores knowledge). Each sub-layer is wrapped in **Add & Norm**: a **residual connection** plus **layer normalization**. The **right tower is the decoder**. It takes the **outputs so far, shifted right**, and uses **masked self-attention** so it can't see future words, then **cross-attention** where its **queries** look at the **encoder's keys and values**, then a feed-forward layer. At the top, a **linear layer** produces a score for every vocabulary token and **softmax** turns them into **probabilities** for the next token, which is chosen, appended, and fed back in. It's trained with **cross-entropy loss** and **backpropagation**. It beat RNNs because it's **parallel** and links any two words **directly**. GPT-style chatbots keep **only the decoder side** (without cross-attention)."

### Exam tips for this question
- **Go bottom to top, left then right.** It shows you understand the **data flow**.
- **For every box, say *what* it does AND *why* it's there.** (Why positional encoding? Attention has no order. Why the mask? No peeking. Why residuals? Keep information and make deep training work.)
- **Name the three kinds of attention:** encoder self-attention, **masked** decoder self-attention, **encoder-decoder (cross) attention**.
- **Finish with training (cross-entropy + backprop) and the modern decoder-only connection.** That's what separates a great answer from a good one.

---

## Part 2: Unit by unit, how each thing works

### Unit 1: Neural networks and learning
**Analogy: a giant mixing board with millions of knobs.** Training means twisting the knobs until the music sounds right.
- **A neuron** holds a number. **A layer** = many neurons. Each neuron = **weighted sum of the previous layer + bias**, then an **activation function** (e.g. **ReLU**: negative → 0, positive → unchanged). The activation adds **non-linearity**, so the network can learn curves, not just straight lines.
- **Weights and biases = the parameters (knobs).** "It's all matrix multiplication."
- **Loss (cost) function:** one number for **how wrong** the network is, averaged over examples.
- **Gradient descent:** compute which direction **lowers the loss** (the **negative gradient**), take a small step that way, repeat. **Learning rate** = step size.
- **Backpropagation:** the bookkeeping that computes the gradient for **every** weight, starting from the **output error** and working **backward** layer by layer (the **chain rule**). Weights with more influence get bigger nudges.
- **Stochastic gradient descent (SGD):** use small random **mini-batches** instead of all the data at each step. It's noisier, but much faster.
- **LLMs train the exact same way**, just with billions of weights and next-token prediction as the task.

### Unit 2: Sequences and RNNs
**Analogy: reading with a sticky note** that you rewrite after every word.
- **The hidden state** = the network's **memory**. At each step: new memory = f(**current input** + **previous memory**), using the **same weights at every step** (that's why it handles any length).
- **Training:** **Backpropagation Through Time (BPTT)**. Unroll the steps and backprop through all of them. Total loss = **sum** of each step's loss.
- **Exploding gradients** (repeatedly multiplying by more than 1) → **gradient clipping**. **Vanishing gradients** (multiplying by less than 1) → it **can't learn long-range links**. Fixes: ReLU, smart initialization, and best of all **LSTM** (**gates** decide what to forget, store, and output).
- **Why RNNs lost to Transformers:** (1) **slow**, step by step, **can't parallelize**; (2) **bottleneck**, everything squeezed into one memory vector; (3) **short memory**.
- **Temperature** (it shows up here first): **low** = safe and repetitive. **High** = creative but error-prone.

### Unit 3: Embeddings
**Analogy: a personality profile for every word.**
- **One-hot** = all zeros and a single 1. It's **huge** (one slot per word) and **meaningless** (every pair of words is equally unrelated).
- **Embedding** = a **short, dense** vector (hundreds of numbers) where **similar words are close**. Similarity = **dot product / cosine similarity**.
- **Learned from context:** "you shall know a word by the company it keeps."
- **word2vec:** **CBOW** guesses the **middle word from its neighbors**. **Skip-gram** guesses the **neighbors from the middle word**. **Negative sampling** adds random fake neighbors (label 0) to make training a fast yes/no task.
- **Word math:** king − man + woman ≈ queen. The dimensions **aren't labeled**: no single number means "royalty."
- **Limit:** one fixed vector per word, so "bank" (river) = "bank" (money). **Attention fixes this.**

### Unit 4: Attention
**Analogy: a YouTube search.** Your **query** (search text) is compared with every video's **key** (title/tags). The best matches give you their **value** (the video content).
- Each token makes **Q, K, V** using **three learned weight matrices**.
- **Score** = Q · K (dot product = similarity), **scaled by √(key size)** for stability.
- **Softmax** → weights that are **positive and sum to 1** (a *soft* max: the biggest gets the most, but not everything).
- **Output** = **weighted sum of the values**, **added** to the token's embedding (it updates the meaning with context).
- **Masking:** set future scores to **−∞ before softmax**, so they become **exactly 0**. (Multiplying by 0 *before* softmax would **not** work, because e⁰ = 1.)
- **Multi-head:** many heads, **each with its own Q/K/V weights**, run in parallel. Outputs are **concatenated, then × W_O**. Different heads catch different relationships. **Glue, don't average.**
- **Self-attention** = within one sequence. **Cross-attention** = queries from one sequence, keys/values from another.
- **Cost** grows with the **square** of the context length (every token × every token).

### Unit 5: The Transformer as a system
(See the sticker above for the full walk-through.)
- **Families:** encoder-decoder (translation, the original), **decoder-only** (GPT, writing), encoder-only (BERT, understanding).
- **Residual connection** = "track changes": each layer **adds a small edit** to the running vector (the **residual stream**).
- **Layer norm** = keeps the numbers in a steady range.
- **The end of the pipeline:** last vector → **unembedding (linear) → logits** (raw scores, one per vocabulary token) → **softmax → probabilities** → **pick**.
- **Decoding choices:** **greedy** (always the top token), **sampling with temperature** (higher = flatter = more random), **beam search** (keep the top few partial sequences).
- **Generation loop:** predict → pick → **append** → repeat (**autoregressive**).

### Unit 6: What LLMs are really doing (information theory + facts)
**Analogy: a perfect predictor is a perfect compressor.** If you can guess the next letter well, you barely need to write it down.
- **Information** of an event = **−log₂(p)**: **rare = more surprising = more bits**.
- **Entropy** = **average** information = **uncertainty** = the **minimum bits per symbol** any code can achieve. **Even** distribution = high entropy. **Skewed** = low.
- **Cross-entropy** = the average bits you pay when you **assume Q but reality is P**. It's **lowest when Q = P** (where it equals the entropy), and it's **not symmetric**.
- **LLM pre-training loss = cross-entropy** on the true next token. So **better prediction = better compression**.
- **KL divergence** = cross-entropy − entropy = **wasted bits** (0 when Q = P).
- **Distillation:** a small model learns from a big model's **full probability distribution**, not just the one right answer. That's a richer signal.
- **Where facts live:** probably the **MLP / feed-forward** layers. W_up asks "**questions**" (dot products) → **ReLU** acts like an **AND gate** (yes/no) → W_down **adds a direction** (e.g. "basketball") → the result is **added** to the vector. MLPs hold **about ⅔ of the parameters**.
- **Superposition:** features are stored as **nearly perpendicular directions**, so a model can hold **far more features than it has dimensions**. That also makes single neurons **hard to interpret**.

### Unit 7: Post-training (SFT, RL, RLHF)
**Analogy: a textbook.** Reading the chapter = **pre-training**. Worked examples = **SFT**. Practice problems with only the answer key = **RL**.
- **Base model** = an **internet document simulator**. It continues text, but it isn't an assistant.
- **Post-training is much cheaper** than pre-training (far less data).
- **SFT:** the **same training algorithm** on a **new dataset** of example conversations written by **human labelers** (helpful, truthful, harmless), formatted with **special tokens** that mark turns. Result: ChatGPT ≈ a **statistical simulation of a labeler**.
- **Why RL after SFT:** humans don't know which reasoning steps suit **the model**. RL lets it **try many solutions** and **reinforce the ones that reach the right answer**. SFT gets it into the right neighborhood, and RL finds the house.
- **Verifiable** tasks (math, code) are checked automatically. **Unverifiable** ones (jokes, poems) need a judge.
- **RLHF:** humans **rank** a few answers → train a **reward model** (one score per answer) to imitate them → run RL against it. It works because **judging is easier than creating**.
- **The catch:** the reward model can be **gamed** (adversarial nonsense gets top scores), so **RLHF must stop early**. It's "a little fine-tune," not open-ended RL.
- **Swiss cheese:** models are brilliant in places but have random holes. **Check their work.**

### Unit 8: Reasoning models
**Analogy: scratch paper.** Each token gets only a **small, fixed** amount of compute (a fixed number of layers), so hard problems need **many tokens**.
- **Good training answers build up to the answer.** Answer-first is **after-the-fact justification**.
- **Tools beat mental math:** "use code" for arithmetic and counting (tokenization also hides individual characters).
- **RLVR** (RL with **verifiable rewards**, from answers checked automatically) on math and code makes **long chains of thought emerge**: the model learns to re-check, backtrack, and try other approaches ("wait…"). **Response length and accuracy rise together.** Nobody hardcoded it. Only the final answers were given.
- **Thinking models** (o1/o3, DeepSeek-R1) vs. **mostly-SFT models** (GPT-4o). Use thinking models for **hard** problems. They're **slower and cost more**.
- **Inference-time scaling:** one model, **more thinking tokens → better answers** (low/medium/high modes).
- Some labs **hide raw chains of thought** because of **distillation risk** (rivals could train on them).

### Unit 9: Agents and harnesses
**Analogy: a brain in a jar (LLM) + a body (harness).**
- **Agent = an LLM running tools in a loop to achieve a goal.** The LLM only **writes text**. The **harness** shows it the tools, **runs** the calls it requests, **feeds results back**, and stops when done.
- **Tools reach the model as text:** each tool has a name, a description, and its inputs, turned into prompt text. The model calls a tool by writing JSON **or code**.
- **ReAct loop:** **reason → act (tool call) → observe the result → repeat → finish.** Weights **don't change** during the loop. Short-term memory = **the conversation history**.
- **Workflows** = **predefined** code paths. **Agents** = the **LLM decides** its own steps. **Start simple**, because agents trade **latency and cost** for performance and risk **compounding errors**.
- **Five patterns:** **chaining** (assembly line), **routing** (sorter), **parallelization** (sectioning / voting), **orchestrator-workers** (a boss splits tasks on the fly), **evaluator-optimizer** (writer + critic loop).
- **Design the tools carefully (ACI):** clear docs, mistake-proofing (e.g. absolute file paths), formats the model finds easy.
- **Good-agent capabilities:** accurate tool calling, long-context coherence, customizability, complex task management, environment understanding, **safety (a capability)**. Fix problems in the **harness first**, and later **training** bakes the fix in.
- **Safety (optional reading):** the "lethal trifecta" = **private data + untrusted content + a way to send data out**. Models follow **any** instructions in their context.

### Unit 10: KV caching and modern attention variants (Dec 8 class)
**Analogy: notes from a meeting.** Every new person who joins (each new token) needs to consult everyone's notes (their keys and values). **Write the notes down once and keep them**, instead of making everyone re-explain themselves every time.

**Two phases of generating text:**
- **Prefill:** the whole prompt is processed **at once, in parallel** (masking makes that possible).
- **Decode:** output tokens come **one at a time**. Each new token needs attention over **all earlier tokens**.

**The waste:** without a cache, every new token would **recompute keys and values for every earlier token**, even though those **never change** (earlier tokens can't see later ones, because of the mask).

**The KV cache:** **store each token's keys and values** (at every layer, for every head) and reuse them. Each step only computes the **new** token's Q, K, V, adds its K and V to the cache, and attends over the cache.
- **Why not cache queries?** A token's **query is used only once**, when computing **its own** output. Future tokens never need it. **K and V are "providers"** that every future token reads. **Q is a one-time "consumer."**
- **What it saves:** the work per new token drops from re-running everything to **linear** in the length.

**The price: memory.** Cache size = **2 (K and V) × layers × KV heads × head size × sequence length × bytes per number**. It grows with **context length and number of users**, and can reach **gigabytes per user** (e.g. roughly 1 GB at 4K tokens, ~10 GB at 32K for a 70B model), on top of the weights.

**Why decoding is slow: it's memory-bound, not compute-bound.**
- For each new token, the GPU must **read all the weights (plus the cache) from memory**, yet does only about **one calculation per byte** read. The chips **sit idle waiting for data**.
- That's why **quantization** (fewer bytes per weight) speeds up inference, and why **batching** many users helps: they **share the weights**. But each user has their **own cache**, so cache traffic still grows with the batch.

**Shrinking the cache: share keys and values across heads.**

| Variant | Queries | Keys & values | Trade-off |
|---|---|---|---|
| **Multi-head (MHA)** | one set per head | **one set per head** | Most expressive, **biggest cache** |
| **Multi-query (MQA)** | one per head | **one set shared by ALL heads** | **Smallest cache**, but **quality drops** |
| **Grouped-query (GQA)** | one per head | **one set per group** of heads | **The compromise**: much smaller cache, quality close to MHA. **Popular** (Llama, Qwen, Gemma). |

(The optional reading covers **multi-head latent attention (MLA)**, DeepSeek's next step: **compress** K and V into a smaller latent vector.)

**Prompt caching (across requests):**
- Agents and chats **resend the same growing prompt** every turn (system prompt + history + a bit more). The **shared beginning** can reuse its **saved KV cache**.
- Cached input tokens are about **10× cheaper** (providers skip recomputing them), but storing the cache costs something, so some providers charge **extra to write** it.
- **It only works for an identical prefix, from the very start.** At layer 1 a token's K and V depend only on itself, but **every deeper layer mixes in all earlier tokens**. So **one changed token** makes **everything after it** different, a **cache miss** from that point on.
- **Practical rule: stable content first, changing content last.** Cache breakers: a **timestamp** at the top, **changing tool lists**, **user-specific info** at the start of the system prompt.
- **Server side:** requests with the **same prefix** should go to the **same server** (routing by a hash of the prefix), or the cache is missed.
- **KV cache vs. prompt caching:** the KV cache saves work **within one response** (token to token). Prompt caching saves work **across requests** (turn to turn). It's **the same mechanism at two time scales**.

### Unit 11: Mixture of Experts (Dec 10 class)
**Analogy: a hospital with many specialists and a triage nurse.** Each patient (token) sees only **a couple of doctors** (experts), picked by the **nurse (router)**. The hospital employs many doctors (**total parameters**), but each patient uses only a few (**active parameters**).

**What changes in the Transformer:** the **Feed Forward** box in each block is replaced by an **MoE layer** = **several expert feed-forward networks + a router**. **Attention stays the same** (dense).
- Why the feed-forward part? It holds a **large share of the parameters** (and, from Unit 6, much of the **knowledge**).
- **Dense model:** every token uses **all** feed-forward parameters. **Sparse (MoE) model:** each token activates only **some** experts.

**The router:**
1. Multiply the token's vector by the router's weights → **a score per expert**.
2. **Softmax** → probabilities.
3. **Keep the top-k** experts (e.g. top-2). The others are set to −∞ before softmax, so they get 0.
4. Run the chosen experts and **combine their outputs, weighted by the router probabilities**.
- Routing is **per token** (and per layer), so **different tokens in the same sentence can use different experts**.

**Load balancing (a must-know problem):**
- Router and experts **learn together**. If some experts get picked a bit more early on, they **train more, get better, and get picked even more** (a rich-get-richer loop), while others stay undertrained.
- **Load balancing keeps a few experts from getting most of the tokens.** (Kyle's correction: **it's about balance, not overfitting.**)
- **Tools:** an **auxiliary (load-balancing) loss** that penalizes uneven expert usage, **noise** added to router scores (gives other experts a chance), and **expert capacity** (a cap on tokens per expert).
- **Token overflow:** when an expert is full, extra tokens are **usually dropped** (they skip that expert and pass on through the residual connection). Kyle's correction: they are **not** usually sent to the next expert.

**Total vs. active parameters:**
- **Total (sparse) parameters** = every expert stored, so **all of them must be in memory**.
- **Active parameters** = the ones actually used for **one token** (the chosen experts + shared parts like attention and embeddings).
- **Example:** Mixtral "8×7B" ≈ **47B total**, but ≈ **13B active** (2 of 8 experts per token). Names like "235B-A22B" mean **235B total, 22B active**.
- **The trade:** **more capacity (knowledge) without proportionally more compute per token.** But **memory isn't saved**: every expert must still be stored somewhere. The **KV cache is mostly unaffected** (MoE changes the feed-forward path, not attention).

**Modern design (DeepSeek-style):**
- **Many small experts** instead of a few big ones (e.g. **256 small experts, 8 chosen per token**). It's the same compute, but far more possible **combinations ("teams")**, so each token gets a better-fitted team.
- **A shared expert** that **every token always uses** (no router). It learns the **common stuff** (grammar, frequent patterns) **once**, freeing the routed experts to **specialize**.

**Experts don't specialize by topic.** There's no clean "biology expert." At most they pick up **token-level/syntactic** patterns, and routing overlaps.

**Serving MoE is a systems problem:**
- The weights are **too big for one machine** (e.g. **671 GB** for DeepSeek-V3), so experts are **spread across many GPUs**.
- Each token's vector must be **sent to the GPUs holding its experts and back** (**dispatch and combine**, an "all-to-all" exchange) in **every MoE layer**, which **adds communication time**.
- An expert only works when tokens are routed to it, so **to keep every GPU busy you need thousands of tokens at once** (big batches).
- **So active parameters only approximate speed:** routing, communication, and attention still cost time. A "22B active" MoE isn't as fast as a dense 22B model.
- **Dense is simpler** to train and serve on a few devices. **MoE pays off at large scale** with hardware that can handle the routing.

---

## Part 3: The same idea keeps coming back (great for "which is true" questions)

| Idea | Where it shows up |
|---|---|
| **Softmax** (scores → probabilities that sum to 1) | Attention weights, the final output layer, the MoE router |
| **−∞ before softmax = exactly 0** | Causal masking in attention, dropping non-top-k experts in MoE |
| **Residual connection (add, don't replace)** | Every Add & Norm, attention adding context to embeddings, MLPs adding facts |
| **Dot product = similarity** | Embeddings (cosine), attention (Q·K), MLP neurons asking "questions" |
| **Cross-entropy** | Pre-training loss, comparing distributions, distillation |
| **More tokens = more compute = better but costlier** | Chain of thought, reasoning models, inference-time scaling, agents |
| **A learned judge can be gamed** | RLHF reward models (vs. verifiable rewards in RLVR) |
| **Verifiable = automatically checkable** | RLVR, coding agents (tests), why coding suits agents |
| **Parallel vs. step by step** | RNNs are slow (sequential). Transformers train in parallel. Generation is still one token at a time (hence the KV cache). |
| **Context length is expensive** | Attention cost ∝ length², the KV cache grows with length, long context stays the harness's job |
| **Feed-forward / MLP layers** | Store facts (Unit 6), most parameters, **replaced by experts in MoE** |
| **Store vs. use** | MoE: store all experts, use a few. KV cache: store K and V, discard Q. |
| **Copying a bigger model** | Distillation (soft labels), distillation risk (hidden chains of thought) |

---

## Part 4: Classic confusions (the trap list)

1. **Encoder vs. decoder:** encoder **reads** (no mask, sees both ways). Decoder **writes** (masked, sees only the past). GPT = **decoder-only**.
2. **Self- vs. cross-attention:** self = one sequence. **Cross = queries from the decoder, keys/values from the encoder.**
3. **Query vs. key vs. value:** Q = what I want. K = what I contain (matched with Q). V = what I hand over.
4. **Masking:** add **−∞** before softmax. **Not** ×0.
5. **Multi-head:** separate weights per head, **concatenate**, then × W_O. Not averaged, not shared.
6. **Logits vs. probabilities:** logits = **raw scores** before softmax.
7. **Temperature:** higher = **more random**, not more accurate. Lower = safer and repetitive.
8. **Exploding vs. vanishing gradients:** clipping fixes **exploding**. LSTM/ReLU fix **vanishing**.
9. **CBOW vs. skip-gram:** CBOW = neighbors → **middle**. Skip-gram = middle → **neighbors**.
10. **Entropy:** high = **unpredictable**. Rare events = **more** information.
11. **Cross-entropy's minimum = the entropy (when Q = P)**, not 0. **KL's** minimum is 0.
12. **SFT vs. RLHF humans:** SFT humans **write** answers. RLHF humans **rank** answers.
13. **RLHF vs. RLVR:** RLHF uses a **gameable** learned judge (stop early). RLVR uses **automatic checking** (can run long, so reasoning emerges).
14. **Harness vs. LLM:** the harness **runs tools**. The LLM only **writes text**.
15. **Workflow vs. agent:** **predefined** steps vs. the **model choosing** its steps.
16. **Parallelization vs. orchestrator-workers:** **preset** subtasks vs. subtasks **decided on the fly**.
17. **Chaining vs. evaluator-optimizer:** a **one-way line** vs. a **feedback loop**.
18. **KV cache:** caches **keys and values**, **not queries**.
19. **MQA vs. GQA:** MQA = **one** K/V set for all heads. GQA = **one per group** (the compromise).
20. **Prompt caching:** only an **identical prefix from the start**. One changed early token breaks everything after it.
21. **Decoding bottleneck:** **memory bandwidth**, not raw compute.
22. **MoE:** saves **compute per token**, **not memory**. All experts must be stored.
23. **Load balancing:** prevents **a few experts hogging the tokens**, not overfitting.
24. **Overflow tokens:** usually **dropped**, not passed to the next expert.
25. **Experts:** not topic specialists.
26. **Total vs. active parameters:** stored vs. **used per token**.

---

## Part 5: The few numbers worth knowing
- **Original Transformer:** 6 encoder + 6 decoder layers, 8 heads, 512-number embeddings.
- **GPT-3:** 175B parameters, 96 layers, ~⅔ of the parameters in MLPs.
- **Modern LLM:** about **100 layers**, which is why there's a fixed compute budget per token.
- **Prompt cache reads:** about **10× cheaper** than fresh input tokens.
- **Mixtral 8×7B:** about 47B total, about 13B active (top-2 of 8).
- **DeepSeek-V3:** 256 small routed experts, 8 per token, + 1 shared expert, 671B parameters.
- **Information:** p = ½ → 1 bit, p = ⅛ → 3 bits.
