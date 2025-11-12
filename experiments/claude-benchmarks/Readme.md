# Benchmarks for claude

Experiments to guide us in how to setup our AI pipelines.

## Statement Extraction

### Full context vs incremental context

Full context means we send our transcript in the form:

```
<context>
N tokens of previous transcript that are not relevant for statement extraction but may be relevant to resolve pronouns.
</context>
<transcript>
The transcript since the last statement.
</transcript>
```

Incremental context means we send our transcript incrementally as user messages:

```
# User
{Utterance 1}

# Assistant
No statements found

# User
{Utterance 2}

# Assistant
{Statement}

...
```

This should be better for caching and overall more performant.

Open questions:

- How to implement caching? We apparently have 5 caching breakpoints. It is unclear how to implement them in practice with convex/agent.
- Should we chunk the utterances? How long should they be? Should we break at sentence boundaries?

#### Results

|                     | Full Context | Incremental Context |
| ------------------- | ------------ | ------------------- |
| **Input Tokens**    | 13,740       | 14,617              |
| **Output Tokens**   | 611          | 480                 |
| **Statement Count** | 17           | 8                   |

##### Statements extracted with full context:

- Some people watching this have no idea what the FTC is or what it does.
- The speaker previously worked at the FTC.
- The FTC has relevance to regular people.
- The Federal Trade Commission is a government agency.
- The Federal Trade Commission was created in 1914 against the backdrop of the robber barons and the industrial era.
- The Federal Trade Commission is a government agency.
- The Federal Trade Commission was created in 1914 against the backdrop of the robber barons and the industrial trusts.
- Enormous companies had come to wield a tremendous amount of power around the time the FTC was created.
- Congress worried that large companies were able to abuse their power.
- Congress created the Federal Trade Commission to prevent large companies from abusing their power to harm everyday Americans.
- The Federal Trade Commission was given authority to address corporate abuses of power.
- The FTC has the authority to police mergers and police monopolies.
- The Federal Trade Commission later acquired consumer protection authorities.
- The Federal Trade Commission can address scams, frauds, surveillance by data brokers, and subscription traps.
- The FTC has authority to police mergers and monopolies.
- The FTC has consumer protection authorities.
- The speaker led the Federal Trade Commission for several years during the last year.

##### Statements extracted with incremental context:

- The Federal Trade Commission is a government agency.
- The Federal Trade Commission was created in 1914 against the backdrop of the robber barons and the industrial era.
- Trusts and enormous companies had come to wield a tremendous amount of power during the time the Federal Trade Commission was created.
- Congress worried that these companies were able to abuse their power in ways that were unjust.
- The Federal Trade Commission has authority to police mergers and monopolies.
- The Federal Trade Commission later received consumer protection authorities.
- The Federal Trade Commission has authority to address surveillance by data brokers and subscription traps.
- The speaker led the Federal Trade Commission for several years during the last year.

#### Conclusion

The extracted statements using incremental context are clearly more concise and topical.
With full context, statements are repeated.
Incremental context uses slightly more tokens.

#### Minimum caching length

Anthropic has minimum caching lengths depending on the model.

```
The minimum cacheable prompt length is:

- 1024 tokens for Claude 3.7 Sonnet, Claude 3.5 Sonnet and Claude 3 Opus
- 2048 tokens for Claude 3.5 Haiku and Claude 3 Haiku

Shorter prompts cannot be cached, even if marked with cacheControl.
Any requests to cache fewer than this number of tokens will be processed without caching.
```

We will probably not reach those lengths, therefore we can ignore caching.

#### Improvements in v2

We can reduce the number of tokens by excluding empty statement responses from the messages we send with incremental context.
We can also exploit the "array" function of generateObject.
We should still implement caching.
We should trim the incremental context to limit its growth.

The incremental context approach was rewritten using the array function of generateObject and a basic chunking function.
In the real world, the chunking function should not only depend on the query length,
but should also release the current chunk after a timeout to not get stuck.
I used a chunk size of minimum 200-300 tokens.
The chunking helps a lot to reduce token size and improves the extracted statements.
