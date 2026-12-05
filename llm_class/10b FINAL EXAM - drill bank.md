# MGT 802 Final Exam: Drill Bank (multiple choice)

**150 questions** covering the whole course, including the KV caching and Mixture of Experts classes. Most test **how things work**, not trivia. Options are about the same length, and answers are spread across A–D. **The answer key (with a one-line "why") is at the bottom**, so don't scroll down while drilling.

Sections: S = Sticker · 1 = Neural nets · 2 = RNNs · 3 = Embeddings · 4 = Attention · 5 = Transformer system · 6 = Info theory & facts · 7 = Post-training · 8 = Reasoning · 9 = Agents · 10 = KV cache · 11 = MoE · X = Mixed

---

## S. The sticker (Transformer diagram)

**S1.** On the sticker, what is the left tower's main job?
- A. Reading the input and building context-rich vectors
- B. Generating output tokens one at a time
- C. Turning scores into next-token probabilities
- D. Storing the keys and values of past outputs

**S2.** Why is positional encoding added to the embeddings?
- A. To shrink the embeddings into fewer dimensions
- B. To mark which tokens are nouns and which are verbs
- C. Attention alone has no sense of word order
- D. To keep the model from attending to future tokens

**S3.** What does the curved arrow that skips around each sub-layer and enters "Add & Norm" represent?
- A. A mask that blocks future tokens
- B. A residual connection adding the input back
- C. The keys and values sent from the encoder
- D. The gradient flowing back during training

**S4.** Why is the decoder's first attention box "masked"?
- A. To hide the encoder's output from the decoder
- B. To remove rare words from the vocabulary
- C. To speed up the feed-forward layer that follows
- D. So each position can't see later output tokens

**S5.** In the decoder's middle attention box, where do the queries, keys, and values come from?
- A. Queries from the encoder; keys and values from the decoder
- B. All three from the decoder's own previous outputs
- C. Queries from the decoder; keys and values from the encoder
- D. All three from the original input embeddings

**S6.** What does "Outputs (shifted right)" mean during training?
- A. The target sentence moved one step, so each position predicts the next token
- B. The output tokens are sorted from right to left before being processed
- C. The decoder reads the encoder's output starting from the last word
- D. The positional encoding is shifted to make the model ignore word order

**S7.** What does the "Linear" box at the top produce?
- A. A probability for every token, summing to one
- B. A single score for how good the whole output is
- C. A raw score (logit) for every token in the vocabulary
- D. A new embedding to feed back into the encoder

**S8.** What does the softmax at the top do?
- A. Picks the single highest score and zeros the rest
- B. Turns scores into positive values that sum to one
- C. Multiplies each score by the attention weights
- D. Adds the positional encoding back to the output

**S9.** What does "Nx" next to each tower mean?
- A. The block is repeated, stacked N times
- B. Each block uses N different vocabularies
- C. N tokens are processed in each step
- D. The block runs N times on the same layer

**S10.** Inside each Feed Forward box, how are the tokens processed?
- A. Each token attends to every other token
- B. Tokens are merged into one sentence vector
- C. Only the most important token is processed
- D. Each token is processed on its own, in parallel

**S11.** How many different kinds of attention appear on the sticker?
- A. One, repeated everywhere
- B. Two: self and masked self
- C. Three: self, masked self, and cross
- D. Four: one per Add & Norm box

**S12.** Which part of the sticker do GPT-style chatbots keep?
- A. Only the encoder, without the softmax
- B. The decoder, minus the cross-attention box
- C. Both towers, exactly as drawn
- D. Only the linear and softmax layers

**S13.** During generation, what happens after the top softmax gives probabilities?
- A. The whole model is retrained on that token
- B. The encoder rereads the input from scratch
- C. A token is chosen, appended, and fed back in
- D. All tokens above 50% are output at once

**S14.** Which part of the sticker is most often replaced by "experts" in Mixture-of-Experts models?
- A. The attention boxes
- B. The positional encoding
- C. The softmax layer
- D. The feed-forward boxes

**S15.** Why was this architecture a big improvement over RNNs?
- A. It processes all tokens in parallel and links distant words directly
- B. It uses far fewer parameters, so it needs much less training data
- C. It reads text one word at a time, so it never forgets anything
- D. It removes the need for embeddings by working on raw letters

---

## 1. Neural networks and learning

**1.1** What does a single neuron compute before its activation function?
- A. A random number between zero and one
- B. A weighted sum of its inputs plus a bias
- C. The average of all neurons in the network
- D. The probability of the next word

**1.2** Why do networks use activation functions like ReLU?
- A. To make the network train with less data
- B. To store facts inside individual neurons
- C. To add non-linearity so it can model complex patterns
- D. To turn scores into probabilities that sum to one

**1.3** What does the loss (cost) function measure?
- A. How many parameters the network has
- B. How long training takes on a GPU
- C. How similar two embeddings are
- D. How wrong the network's predictions are

**1.4** What does gradient descent do?
- A. Nudges the weights in the direction that lowers the loss
- B. Picks the best training examples to keep
- C. Adds new layers when the loss stops falling
- D. Randomly resets weights that perform badly

**1.5** What is backpropagation's job?
- A. Generating the next token during inference
- B. Computing how each weight should change, working backward
- C. Splitting the data into training and test sets
- D. Making the network run faster at inference time

**1.6** Why use stochastic gradient descent with mini-batches?
- A. It finds the exact best weights in one step
- B. It avoids needing a loss function at all
- C. Each step is much cheaper, though a bit noisier
- D. It stops the network from ever overfitting

**1.7** What are a network's "parameters"?
- A. The prompts users give it
- B. The training examples it has seen
- C. The words in its vocabulary
- D. Its learned weights and biases

**1.8** How is an LLM trained, compared with a simple digit-recognizer network?
- A. With a completely different, non-gradient method
- B. By humans setting each weight by hand
- C. Without any loss function at all
- D. With the same core recipe: loss, backprop, and gradient descent

---

## 2. Sequences and RNNs

**2.1** What does an RNN's hidden state do?
- A. Stores the model's final answer
- B. Carries a running memory from earlier steps
- C. Holds the vocabulary of all possible words
- D. Blocks the model from seeing future words

**2.2** Why can an RNN handle sequences of any length?
- A. It uses the same weights at every time step
- B. It has one layer for every possible word
- C. It reads the whole sequence at once
- D. It ignores everything but the last word

**2.3** What is backpropagation through time?
- A. Training the model on data sorted by date
- B. Running the sequence backward at inference time
- C. Backprop across all the unrolled time steps
- D. Undoing weight updates that made things worse

**2.4** What is the vanishing gradient problem?
- A. Gradients grow huge and destabilize training
- B. Gradients shrink, so long-range links can't be learned
- C. The model forgets its vocabulary over time
- D. The loss falls to zero too quickly

**2.5** What is gradient clipping used for?
- A. Fixing vanishing gradients
- B. Removing rare words from training
- C. Shortening very long sequences
- D. Fixing exploding gradients

**2.6** How does an LSTM improve on a basic RNN?
- A. It processes all words in parallel
- B. It removes the hidden state entirely
- C. Gates decide what to forget, keep, and output
- D. It uses attention instead of recurrence

**2.7** Which is a key weakness of RNNs that Transformers fix?
- A. They must process tokens one step at a time
- B. They can't use embeddings as input
- C. They need far more parameters per word
- D. They can only be trained without a loss

**2.8** When generating text, lowering the temperature makes the output:
- A. More random and creative
- B. More conservative and repetitive
- C. Longer on average
- D. Translated into another language

---

## 3. Embeddings

**3.1** What is the main problem with one-hot word vectors?
- A. They are too short to store any words
- B. They change every time the model runs
- C. They place similar words too close together
- D. They are huge and capture no meaning

**3.2** In a good embedding space, what is true of similar words?
- A. They have vectors that point in similar directions
- B. They always have identical vectors
- C. They are stored in separate matrices
- D. They have vectors with opposite signs

**3.3** Which idea is behind learning word embeddings from text?
- A. A word's meaning is given in a dictionary
- B. A word is known by the company it keeps
- C. Each dimension is labeled by a linguist
- D. Rare words carry no useful meaning

**3.4** What does the skip-gram method predict?
- A. The middle word from its neighbors
- B. The next sentence from the current one
- C. The neighbors from the middle word
- D. The part of speech of each word

**3.5** Why does word2vec use negative sampling?
- A. To make training a fast yes/no task
- B. To find words with opposite meanings
- C. To remove offensive words from the data
- D. To make embeddings longer and richer

**3.6** What does king − man + woman ≈ queen show?
- A. Each embedding dimension has a clear label
- B. Embeddings encode relationships as directions
- C. The model memorized a list of royal titles
- D. Word vectors are always exactly equal

**3.7** How is similarity between two embeddings usually measured?
- A. By counting shared letters
- B. By comparing their lengths only
- C. By the dot product or cosine similarity
- D. By checking which appears first in text

**3.8** What limitation of plain word embeddings does attention address?
- A. They take up too much memory
- B. They can't be learned from text
- C. They only work in English
- D. A word gets the same vector in every context

---

## 4. Attention

**4.1** In attention, what does a token's query represent?
- A. What that token is looking for
- B. What that token contains
- C. The information it hands over
- D. Its position in the sentence

**4.2** How are queries and keys compared?
- A. By adding them together
- B. By their dot product
- C. By counting matching words
- D. By subtracting their lengths

**4.3** After softmax, what are the attention weights used for?
- A. Picking the single best token to copy
- B. Updating the model's weights directly
- C. Taking a weighted sum of the value vectors
- D. Deciding which layer runs next

**4.4** Why are attention scores scaled by the square root of the key size?
- A. To keep numbers stable before softmax
- B. To make the model attend to later words
- C. To reduce the size of the vocabulary
- D. To turn the scores into probabilities

**4.5** How does masking stop a token from attending to future tokens?
- A. Future scores are multiplied by zero after softmax
- B. Future tokens are deleted from the input
- C. Future scores get negative infinity before softmax
- D. Future tokens get a lower positional encoding

**4.6** Why doesn't multiplying a score by zero before softmax mask it?
- A. Zero scores are rounded up to one
- B. Softmax ignores any score of zero
- C. Zero is treated as negative infinity
- D. e to the zero is one, so it still gets weight

**4.7** What's true of the heads in multi-head attention?
- A. They share one set of query, key, value weights
- B. Each has its own weights and catches different relations
- C. Their outputs are averaged into a single vector
- D. Only the strongest head's output is kept

**4.8** How are the outputs of multiple heads combined?
- A. Concatenated, then multiplied by an output matrix
- B. Averaged, then passed through softmax
- C. Added, then divided by the number of heads
- D. Only the first head's output is kept

**4.9** What is the attention output added to?
- A. The final probability distribution
- B. The token's existing vector, updating its meaning
- C. The loss function for that step
- D. The positional encoding of the next token

**4.10** How does attention's cost grow as the context gets longer?
- A. It stays constant
- B. It grows linearly
- C. It grows with the square
- D. It shrinks over time

**4.11** What makes it "self"-attention rather than cross-attention?
- A. It runs only during training
- B. It uses only a single head
- C. It skips the softmax step
- D. Q, K, and V all come from the same sequence

**4.12** Which statement about attention is true?
- A. It is built from matrix multiplications and a softmax
- B. Humans program what each head looks for
- C. It processes words strictly one at a time
- D. It works only for text, never for images

---

## 5. The Transformer as a system

**5.1** Which describes a decoder-only model like GPT?
- A. It reads both directions and classifies text
- B. It uses masked self-attention to generate text
- C. It needs an encoder to translate every input
- D. It processes one word per layer, like an RNN

**5.2** What is BERT, the encoder-only model, best suited for?
- A. Writing long stories one token at a time
- B. Translating speech into images
- C. Understanding and classifying text
- D. Running tools in an agent loop

**5.3** What does a residual connection let each layer do?
- A. Replace the input with a brand-new vector
- B. Skip training entirely for that layer
- C. Delete information it doesn't need
- D. Add an edit on top of the existing vector

**5.4** What are logits?
- A. Raw scores before softmax
- B. Probabilities after softmax
- C. The model's learned weights
- D. The tokens in the prompt

**5.5** Greedy decoding means:
- A. Keeping several candidate sentences at once
- B. Always choosing the single most likely token
- C. Sampling with a very high temperature
- D. Asking a second model to choose a token

**5.6** Beam search means:
- A. Always picking the top token at each step
- B. Picking a random token from the vocabulary
- C. Keeping the top few partial outputs, then choosing
- D. Generating every word at the same time

**5.7** Raising the sampling temperature makes the probability distribution:
- A. Flatter, so unlikely tokens get picked more
- B. Sharper, so the top token is picked more
- C. Unchanged, since temperature affects training only
- D. Empty, since all tokens get zero probability

**5.8** What does "autoregressive" generation mean?
- A. The model reads its training data backward
- B. Each new token is predicted from tokens before it
- C. The model retrains itself after each sentence
- D. All tokens are predicted in one single step

**5.9** What does layer normalization do?
- A. Removes layers that aren't helping
- B. Turns scores into probabilities
- C. Blocks attention to the future
- D. Keeps the numbers in a steady range

**5.10** Why could the Transformer train much faster than RNNs on GPUs?
- A. It has far fewer parameters
- B. It can process all positions in parallel
- C. It skips backpropagation
- D. It uses only one attention head

---

## 6. Information theory and what LLMs learn

**6.1** Which event carries the most information?
- A. One that happens 90% of the time
- B. One that happens 50% of the time
- C. One that happens 25% of the time
- D. One that happens 1% of the time

**6.2** An event with probability 1/8 carries how much information?
- A. 3 bits
- B. 8 bits
- C. 1/8 bit
- D. 1 bit

**6.3** What does high entropy mean?
- A. The outcomes are very predictable
- B. The outcomes are very uncertain
- C. The data has been perfectly compressed
- D. The model has finished training

**6.4** What does cross-entropy measure?
- A. Bits paid when you assume Q but reality is P
- B. The exact number of words in a dataset
- C. How fast a model runs on a GPU
- D. The distance between two embeddings

**6.5** When is cross-entropy at its minimum?
- A. When it reaches exactly zero
- B. When Q is the reverse of P
- C. When Q equals P, matching P's entropy
- D. When the vocabulary is smallest

**6.6** Why is "better prediction = better compression"?
- A. Predictable text can be stored in fewer bits
- B. Compressed files are always more accurate
- C. Models delete text they can't predict
- D. Compression removes the need for training

**6.7** What is an LLM's pre-training loss?
- A. The number of wrong words in a sentence
- B. The time it takes to finish one epoch
- C. Cross-entropy on the true next token
- D. A human rating of each output

**6.8** What is KL divergence?
- A. The entropy of the training data
- B. Cross-entropy minus entropy: the wasted bits
- C. The size of the model's vocabulary
- D. The temperature used during sampling

**6.9** In distillation, what does the small model learn from?
- A. Only the single correct next token
- B. Human rankings of the big model's outputs
- C. Random text unrelated to the big model
- D. The big model's full probability distribution

**6.10** Where do facts seem to be stored in an LLM?
- A. In the feed-forward (MLP) layers
- B. In the positional encodings
- C. In the softmax at the very end
- D. In the tokenizer's vocabulary

**6.11** In the MLP's fact-storing story, what role does ReLU play?
- A. It averages all the neurons together
- B. It acts like a yes/no gate on each question
- C. It sends information between tokens
- D. It converts scores into probabilities

**6.12** What is superposition?
- A. Adding positional encodings to embeddings
- B. Stacking many layers on top of each other
- C. Running several attention heads at once
- D. Storing many features as nearly perpendicular directions

---

## 7. Post-training (SFT, RL, RLHF)

**7.1** What is a base model after pre-training?
- A. A polite assistant ready to chat
- B. A reward model that scores answers
- C. An internet-document simulator that continues text
- D. A small model distilled from a bigger one

**7.2** What changes from pre-training to SFT?
- A. The algorithm is replaced with a new one
- B. Only the dataset, from documents to conversations
- C. The architecture is rebuilt from scratch
- D. Humans begin scoring every output

**7.3** In SFT, what do human labelers do?
- A. Rank several model answers best to worst
- B. Score each answer with a single number
- C. Write ideal answers following instructions
- D. Fix the model's weights by hand

**7.4** Why is RL used after SFT?
- A. Humans don't know which steps work best for the model
- B. SFT data is illegal to use in commercial models
- C. RL is far cheaper than any other kind of training
- D. RL lets the model skip the pre-training stage

**7.5** How does RL improve a model on math problems?
- A. It copies an expert's solution word for word
- B. It asks humans to rank every attempt
- C. It deletes tokens until only the answer remains
- D. It tries many solutions and reinforces correct ones

**7.6** Which task is in an unverifiable domain?
- A. Solving a math problem with a known answer
- B. Writing a funny joke about pelicans
- C. Checking whether code passes its tests
- D. Winning or losing a game of Go

**7.7** In RLHF, what do humans provide?
- A. Rankings that order several outputs
- B. Brand-new ideal responses
- C. Exact scores from 0 to 100
- D. Line-by-line code corrections

**7.8** What does the reward model output?
- A. A rewritten, better response
- B. A probability for every token
- C. A single score for the response
- D. A ranking of all the prompts

**7.9** Why might RLHF work, per the discriminator–generator gap?
- A. Reward models are smarter than humans
- B. Judging outputs is easier than creating them
- C. It removes the need for pre-training
- D. It lets training run forever safely

**7.10** Why must RLHF be stopped after a while?
- A. The model forgets its pre-training knowledge
- B. Human raters run out of time to rank
- C. The model learns to fool the reward model
- D. The reward model refuses to give scores

**7.11** Why could RL on Go run for a very long time?
- A. Go games are short and cheap to play
- B. Experts ranked every move in advance
- C. It used a carefully trained reward model
- D. Win or lose is a perfect scorer that can't be gamed

**7.12** What does SFT do before RL?
- A. It puts the model near good solutions for RL to refine
- B. It replaces RL completely, so RL isn't needed
- C. It scores the model's attempts during RL
- D. It runs only after RL, to fix any mistakes

**7.13** What does the "Swiss cheese" view of LLMs suggest?
- A. Models get weaker as they get larger
- B. Models are equally good at every task
- C. Models are strong but have random gaps, so check them
- D. Models only know what was in their SFT data

---

## 8. Reasoning models

**8.1** Why do models "need tokens to think"?
- A. Each token gets only a small, fixed amount of compute
- B. Every token is checked by a human labeler
- C. Tokens are needed to search the internet
- D. Longer answers are rated higher by users

**8.2** Why is "The answer is 3, because…" a worse training answer than working up to 3?
- A. It uses too many tokens to reach the answer
- B. It crams the whole calculation into one token
- C. It contains an arithmetic mistake
- D. It's written in the wrong format

**8.3** Why do models struggle to count letters or dots?
- A. They never saw letters during training
- B. Their context window is too short
- C. Too much work in one token, and tokens group characters
- D. Counting is banned by the model's instructions

**8.4** What is RLVR?
- A. RL with humans ranking each answer
- B. RL on tasks checked automatically
- C. RL that copies another model's reasoning
- D. RL that runs only during inference

**8.5** What happened to response length during DeepSeek-style RL training?
- A. It grew, along with accuracy
- B. It shrank as the model got smarter
- C. It stayed fixed by the template
- D. It fell while accuracy dropped

**8.6** How did "Wait, let me re-check" behavior arise?
- A. Labelers wrote it into SFT answers
- B. It was copied from another model
- C. Engineers added it as a special token
- D. It emerged from RL without being taught

**8.7** What is inference-time scaling?
- A. Training a model on more data
- B. Making the model bigger
- C. Letting the same model think longer when answering
- D. Shrinking the model for phones

**8.8** What is the main downside of using a reasoning model?
- A. It can't use tools like code
- B. It forgets pre-training knowledge
- C. It only answers math questions
- D. It costs more time and tokens

**8.9** Why might a lab hide its model's raw chain of thought?
- A. Others could train on it to copy the model's skill
- B. The chain of thought is always wrong
- C. It contains the user's passwords
- D. It's written in a secret language

**8.10** Why does RL on verifiable tasks produce reasoning, while RLHF doesn't?
- A. Verifiable rewards can't be gamed, so training can run long
- B. RLHF uses no neural networks at any point
- C. Verifiable tasks are always short and easy
- D. RLHF is applied before pre-training

---

## 9. Agents and harnesses

**9.1** What is an LLM agent, in the "tools in a loop" definition?
- A. An LLM that replaces a human employee
- B. An LLM that runs tools in a loop toward a goal
- C. A chatbot that remembers all past users
- D. A model trained only with RLHF

**9.2** Who actually executes an agent's tool calls?
- A. The LLM, inside its forward pass
- B. The user, by hand
- C. The reward model
- D. The harness around the model

**9.3** How does a model know which tools it can use?
- A. Tool descriptions are added to its prompt as text
- B. Tools are stored in its weights from pre-training
- C. It searches the web for available tools
- D. The user names each tool aloud

**9.4** What is the correct ReAct loop order?
- A. Act, retrain, observe, reason
- B. Observe, retrain, reason, act
- C. Reason, act, observe, repeat
- D. Retrain, reason, act, observe

**9.5** How does Anthropic distinguish workflows from agents?
- A. Workflows use tools; agents never do
- B. Workflows follow set code paths; agents choose steps
- C. Workflows need humans; agents never do
- D. Workflows use small models; agents use big ones

**9.6** What trade-off do agents usually make?
- A. Lower cost for lower accuracy
- B. Faster answers for lower quality
- C. More latency and cost for better results
- D. More safety for less flexibility

**9.7** A central LLM decides on the fly which subtasks a coding job needs and assigns them to workers. Which pattern?
- A. Routing
- B. Prompt chaining
- C. Parallelization
- D. Orchestrator-workers

**9.8** One LLM drafts, another critiques, and the first revises, repeatedly. Which pattern?
- A. Evaluator-optimizer
- B. Prompt chaining
- C. Routing
- D. Parallelization

**9.9** Incoming questions are classified and sent to different specialized prompts. Which pattern?
- A. Parallelization
- B. Routing
- C. Evaluator-optimizer
- D. Orchestrator-workers

**9.10** Where does a tools-in-a-loop agent get short-term memory?
- A. From retraining after each step
- B. From a separate database it must have
- C. From earlier steps kept in the conversation
- D. It has none and restarts each step

**9.11** Which change is harness engineering rather than model training?
- A. Running RL on coding tasks
- B. Fine-tuning on good tool calls
- C. Pre-training on more text
- D. Adding a retry when a tool call fails

**9.12** Which describes the "lethal trifecta" security risk?
- A. Private data, untrusted content, and a way to send data out
- B. Slow tools, long prompts, and a small model
- C. Too many agents, too few tools, and no memory
- D. Weak passwords, old software, and no backups

**9.13** Anthropic made its coding agent's file tool require absolute paths. What principle does this show?
- A. Use the largest framework available
- B. Hide the agent's planning steps
- C. Mistake-proof the tools the agent uses
- D. Let the agent design its own tools from scratch

**9.14** What is the typical way an agent weakness gets fixed over time?
- A. Training first, and the harness is never needed
- B. Harness first, then model training bakes the fix in
- C. Users fix it themselves by rewording prompts
- D. It stays unsolved, since agents can't improve

---

## 10. KV caching and attention variants

**10.1** What is the "prefill" stage?
- A. Generating output tokens one at a time
- B. Processing the whole prompt at once, in parallel
- C. Loading the model's weights from disk
- D. Training the model on the user's prompt

**10.2** Why is a KV cache useful during decoding?
- A. Earlier tokens' keys and values don't change, so reuse them
- B. It lets the model see future tokens before writing them
- C. It removes the need for attention in later layers
- D. It stores the final answers to common questions

**10.3** Why aren't query vectors cached?
- A. Queries are too large to store in memory
- B. Queries change every time a new token arrives
- C. Queries are computed only during training
- D. A token's query is used once, for its own output

**10.4** What does a KV cache mainly trade?
- A. Extra memory for less repeated computation
- B. Extra computation for less memory
- C. Lower accuracy for faster training
- D. A smaller vocabulary for longer context

**10.5** Which change makes a KV cache larger?
- A. Fewer layers in the model
- B. Fewer key-value heads
- C. A shorter context
- D. A longer context

**10.6** Why is token-by-token decoding usually limited by memory bandwidth?
- A. Each step reads all weights but does little math per byte
- B. GPUs can't do floating-point math quickly
- C. The vocabulary is too large to fit on the chip
- D. Attention has to be recomputed from scratch

**10.7** Why does quantizing weights speed up inference?
- A. It makes each token use fewer layers
- B. It adds more attention heads per layer
- C. It removes the need for a KV cache
- D. Fewer bytes must be read for the same math

**10.8** In multi-query attention (MQA), what is shared?
- A. One query set used by all heads
- B. One output matrix used by all layers
- C. One key-value set used by all heads
- D. One embedding used by all tokens

**10.9** What is grouped-query attention (GQA)?
- A. Each head gets its own keys and values
- B. Groups of heads share one set of keys and values
- C. Queries are grouped and cached between turns
- D. Tokens are grouped into sentences before attention

**10.10** Why is GQA popular compared with MQA?
- A. It needs no KV cache at all
- B. It works only on short prompts
- C. It removes the need for positional encoding
- D. It saves much memory but keeps quality closer to MHA

**10.11** What does prompt caching reuse?
- A. The model's final answer to an earlier request
- B. The saved KV cache for a shared prompt prefix
- C. The user's past ratings of earlier answers
- D. The weights from a smaller, cheaper model

**10.12** Why does one changed token near the start break the prompt cache?
- A. In deeper layers, each token's K and V depend on all earlier tokens
- B. The provider deletes the cache when any token changes
- C. Changed tokens are always too long to fit in the cache
- D. The model must be retrained whenever the prompt changes

**10.13** Which prompt layout is best for prompt caching?
- A. A timestamp first, then the system prompt
- B. User details first, then the instructions
- C. Stable content first, changing content last
- D. A different tool list on every single turn

**10.14** How do the KV cache and prompt caching relate?
- A. They are unrelated techniques
- B. Prompt caching replaces the KV cache
- C. The KV cache only works with prompt caching
- D. Same stored K and V, reused within vs. across requests

**10.15** Why are cached input tokens much cheaper than fresh ones (often about ten times)?
- A. Cached tokens are shorter than normal tokens
- B. Cached tokens skip the output softmax
- C. The provider skips recomputing their keys and values
- D. Cached tokens are processed by a smaller model

---

## 11. Mixture of Experts

**11.1** In an MoE Transformer, what replaces the single feed-forward layer?
- A. Several expert networks plus a router
- B. Several extra attention heads
- C. A larger embedding table
- D. A second softmax layer

**11.2** What does the router do?
- A. Picks the next output token
- B. Decides which layer runs first
- C. Splits the prompt into sentences
- D. Sends each token to a few chosen experts

**11.3** How does a top-k router choose experts?
- A. It picks k experts at random for every token
- B. It scores experts, applies softmax, and keeps the top k
- C. It always uses the same k experts for all tokens
- D. It asks a human which experts fit the token

**11.4** How are the chosen experts' outputs combined?
- A. Only the first expert's output is used
- B. They are concatenated into a longer vector
- C. They are weighted by the router's probabilities
- D. They are averaged with all unchosen experts

**11.5** Is routing decided per token?
- A. No, once per document
- B. No, once per conversation
- C. Yes, but only in the first layer
- D. Yes, so tokens in one sentence can differ

**11.6** What problem does load balancing address?
- A. A few experts getting most of the tokens
- B. The model overfitting to its training data
- C. The KV cache growing too large
- D. The router being too slow to compute

**11.7** Which is a common load-balancing tool?
- A. Adding more attention heads
- B. An auxiliary loss penalizing uneven expert use
- C. Raising the sampling temperature
- D. Removing the shared expert

**11.8** In standard MoE, what usually happens to a token when its expert is already at capacity?
- A. It is sent to the next most likely expert
- B. It waits until the expert is free
- C. It is dropped and skips that expert
- D. It is split across all experts

**11.9** What are "active" parameters?
- A. All parameters stored in the checkpoint
- B. Only the parameters in the router
- C. Parameters updated in the last training step
- D. Parameters actually used for one token

**11.10** What does MoE save, compared with a dense model of the same total size?
- A. Memory, since unused experts aren't stored
- B. Compute per token, though all experts are stored
- C. Training data, since experts need less
- D. KV cache, since attention is removed

**11.11** Why use many small experts instead of a few large ones?
- A. Same compute, but many more combinations per token
- B. Small experts need no router at all
- C. It removes the need for load balancing
- D. Each small expert becomes a topic specialist

**11.12** What is a shared expert?
- A. An expert used by only one token
- B. An expert every token always uses
- C. An expert that replaces the router
- D. An expert used only during training

**11.13** Do MoE experts specialize by topic, like "biology"?
- A. Yes, each expert masters one subject
- B. Yes, but only in the final layer
- C. No, they use no training signal
- D. No, specialization is messier and overlapping

**11.14** Why do MoE models need large batches of tokens when served?
- A. Larger batches reduce the model's total size
- B. Each expert must see every token in the batch
- C. Experts sit idle unless enough tokens route to them
- D. The router only works on batches over 1,000

**11.15** A model is labeled "235B-A22B." What does that mean?
- A. 235 billion active, 22 billion stored
- B. 235 layers and 22 attention heads
- C. 235 experts, with 22 chosen per token
- D. 235 billion stored, 22 billion active

---

## X. Mixed: connecting the course

**X1.** Softmax appears in all of these EXCEPT:
- A. Attention weights
- B. The final output layer
- C. The MoE router
- D. The residual connection

**X2.** Setting values to negative infinity before softmax is used in both:
- A. Causal masking and top-k expert routing
- B. Positional encoding and tokenization
- C. Gradient clipping and layer normalization
- D. Prompt caching and beam search

**X3.** Which pair both make answers better by spending more tokens?
- A. Quantization and grouped-query attention
- B. Chain-of-thought and reasoning models
- C. Negative sampling and skip-gram
- D. Layer norm and residual connections

**X4.** What do RLVR and coding agents have in common?
- A. Both rely on humans ranking outputs
- B. Both avoid using any tools at all
- C. Both benefit from automatically checkable results
- D. Both require an encoder-decoder model

**X5.** Which layer type stores many facts, holds most parameters, and is replaced by experts in MoE?
- A. Attention
- B. Positional encoding
- C. Softmax
- D. Feed-forward (MLP)

**X6.** Why does long context get expensive in more than one way?
- A. Attention grows with length squared and the KV cache grows too
- B. Longer prompts need a bigger vocabulary
- C. Long context forces the model to be retrained
- D. Each extra token adds a new layer to the model

**X7.** Which pairs a learned judge that can be gamed with an automatic checker that can't?
- A. SFT and pre-training
- B. RLHF and RLVR
- C. CBOW and skip-gram
- D. MQA and GQA

**X8.** Which statement about generation is true?
- A. Training and generation both produce all tokens at once
- B. Training can run in parallel, but generation goes token by token
- C. Generation is parallel, but training goes word by word
- D. Neither training nor generation uses masking

**X9.** Which is a way the model "stores but doesn't always use" information?
- A. Softmax stores every logit as a weight
- B. The KV cache stores queries but never keys
- C. Attention stores only the last token
- D. MoE stores all experts but uses a few per token

**X10.** Dot products measure similarity in which of these?
- A. Gradient clipping only
- B. Embeddings, attention scores, and MLP "questions"
- C. Tokenization and positional encoding only
- D. Prompt caching and load balancing only

---
---

## ANSWER KEY

### S. Sticker
| # | Ans | Why |
|---|---|---|
| S1 | A | Encoder = reads the input, builds context-aware vectors |
| S2 | C | Attention has no built-in order |
| S3 | B | Residual "skip" connection: add the input back |
| S4 | D | Causal mask: no peeking at later tokens |
| S5 | C | Cross-attention: Q from decoder, K/V from encoder |
| S6 | A | Shifted right = each position predicts the next token |
| S7 | C | Linear → logits, one per vocabulary token |
| S8 | B | Softmax → positive, sums to 1 |
| S9 | A | Nx = stacked N times (6 in the original) |
| S10 | D | Feed-forward = per token, no mixing |
| S11 | C | Encoder self, decoder masked self, cross |
| S12 | B | Decoder-only, no cross-attention |
| S13 | C | Pick, append, feed back (autoregressive) |
| S14 | D | MoE replaces feed-forward |
| S15 | A | Parallel + direct links (no bottleneck) |

### 1. Neural nets
| # | Ans | Why |
|---|---|---|
| 1.1 | B | Weighted sum + bias |
| 1.2 | C | Non-linearity |
| 1.3 | D | How wrong |
| 1.4 | A | Step downhill on the loss |
| 1.5 | B | Gradients for every weight, backward |
| 1.6 | C | Cheaper, noisier steps |
| 1.7 | D | Weights and biases |
| 1.8 | D | Same recipe at scale |

### 2. RNNs
| # | Ans | Why |
|---|---|---|
| 2.1 | B | Running memory |
| 2.2 | A | Same weights every step |
| 2.3 | C | Backprop through unrolled steps |
| 2.4 | B | Gradients shrink, so no long-range learning |
| 2.5 | D | Clipping fixes exploding |
| 2.6 | C | Gates |
| 2.7 | A | Sequential = slow |
| 2.8 | B | Low temperature = conservative |

### 3. Embeddings
| # | Ans | Why |
|---|---|---|
| 3.1 | D | Huge + meaningless |
| 3.2 | A | Similar direction |
| 3.3 | B | Company it keeps |
| 3.4 | C | Middle → neighbors |
| 3.5 | A | Fast yes/no |
| 3.6 | B | Relationships = directions |
| 3.7 | C | Dot / cosine |
| 3.8 | D | Context-free vectors |

### 4. Attention
| # | Ans | Why |
|---|---|---|
| 4.1 | A | What I'm looking for |
| 4.2 | B | Dot product |
| 4.3 | C | Weighted sum of values |
| 4.4 | A | Stability |
| 4.5 | C | −∞ before softmax |
| 4.6 | D | e⁰ = 1 |
| 4.7 | B | Own weights, different relations |
| 4.8 | A | Concatenate × W_O |
| 4.9 | B | Added to the token's vector |
| 4.10 | C | Quadratic |
| 4.11 | D | Same sequence |
| 4.12 | A | Matmuls + softmax |

### 5. Transformer system
| # | Ans | Why |
|---|---|---|
| 5.1 | B | Masked, generates |
| 5.2 | C | Understanding/classification |
| 5.3 | D | Add an edit |
| 5.4 | A | Raw scores |
| 5.5 | B | Always the top token |
| 5.6 | C | Keep the top few partials |
| 5.7 | A | Flatter = more random |
| 5.8 | B | Each token from earlier ones |
| 5.9 | D | Steady range |
| 5.10 | B | Parallel |

### 6. Info theory & facts
| # | Ans | Why |
|---|---|---|
| 6.1 | D | Rarest = most information |
| 6.2 | A | −log₂(1/8) = 3 |
| 6.3 | B | Uncertain |
| 6.4 | A | Assume Q, reality P |
| 6.5 | C | Q = P → equals entropy |
| 6.6 | A | Predictable = fewer bits |
| 6.7 | C | Cross-entropy on the next token |
| 6.8 | B | Wasted bits |
| 6.9 | D | Full distribution |
| 6.10 | A | MLPs |
| 6.11 | B | Yes/no gate (AND) |
| 6.12 | D | Nearly perpendicular directions |

### 7. Post-training
| # | Ans | Why |
|---|---|---|
| 7.1 | C | Document simulator |
| 7.2 | B | Only the dataset |
| 7.3 | C | Write answers |
| 7.4 | A | Model's cognition differs |
| 7.5 | D | Try many, reinforce correct |
| 7.6 | B | Jokes = unverifiable |
| 7.7 | A | Rankings |
| 7.8 | C | One score |
| 7.9 | B | Judging easier than creating |
| 7.10 | C | Gaming the reward model |
| 7.11 | D | Perfect scorer |
| 7.12 | A | Warm start for RL |
| 7.13 | C | Strong but holey: verify |

### 8. Reasoning
| # | Ans | Why |
|---|---|---|
| 8.1 | A | Fixed compute per token |
| 8.2 | B | Crams it into one token |
| 8.3 | C | One-token overload + tokenization |
| 8.4 | B | Automatically checked |
| 8.5 | A | Length and accuracy rise together |
| 8.6 | D | Emerged |
| 8.7 | C | Think longer at answer time |
| 8.8 | D | Time and tokens |
| 8.9 | A | Distillation risk |
| 8.10 | A | Ungameable, so long runs |

### 9. Agents
| # | Ans | Why |
|---|---|---|
| 9.1 | B | Tools, loop, goal |
| 9.2 | D | Harness |
| 9.3 | A | Descriptions as text |
| 9.4 | C | Reason → act → observe |
| 9.5 | B | Set paths vs. model-chosen |
| 9.6 | C | Latency/cost for performance |
| 9.7 | D | Orchestrator decides on the fly |
| 9.8 | A | Writer + critic loop |
| 9.9 | B | Classify and send |
| 9.10 | C | Conversation history |
| 9.11 | D | Retry = harness |
| 9.12 | A | Private data + untrusted content + exfiltration |
| 9.13 | C | Poka-yoke / ACI |
| 9.14 | B | Harness first, training catches up |

### 10. KV cache
| # | Ans | Why |
|---|---|---|
| 10.1 | B | Whole prompt, in parallel |
| 10.2 | A | Past K/V never change |
| 10.3 | D | Q used once |
| 10.4 | A | Memory for compute |
| 10.5 | D | Longer context = more K/V |
| 10.6 | A | Little math per byte read |
| 10.7 | D | Fewer bytes |
| 10.8 | C | One K/V for all heads |
| 10.9 | B | Groups share K/V |
| 10.10 | D | The memory–quality compromise |
| 10.11 | B | Saved prefix K/V |
| 10.12 | A | Deep layers mix in all earlier tokens |
| 10.13 | C | Stable first |
| 10.14 | D | Same mechanism, two time scales |
| 10.15 | C | No K/V recomputation |

### 11. MoE
| # | Ans | Why |
|---|---|---|
| 11.1 | A | Experts + router |
| 11.2 | D | Sends tokens to a few experts |
| 11.3 | B | Score → softmax → top k |
| 11.4 | C | Weighted by router probabilities |
| 11.5 | D | Per token |
| 11.6 | A | Experts hogging tokens (not overfitting) |
| 11.7 | B | Auxiliary loss |
| 11.8 | C | Dropped (Kyle's correction) |
| 11.9 | D | Used per token |
| 11.10 | B | Compute, not memory |
| 11.11 | A | More combinations, same compute |
| 11.12 | B | Always used |
| 11.13 | D | Messy, not topic-based |
| 11.14 | C | Keep experts busy |
| 11.15 | D | Total vs. active |

### X. Mixed
| # | Ans | Why |
|---|---|---|
| X1 | D | Residuals just add |
| X2 | A | Mask + top-k |
| X3 | B | More tokens = more thinking |
| X4 | C | Checkable results |
| X5 | D | Feed-forward |
| X6 | A | Quadratic attention + growing cache |
| X7 | B | RLHF (gameable) vs. RLVR |
| X8 | B | Parallel training, sequential generation |
| X9 | D | MoE |
| X10 | B | Dot products everywhere |
