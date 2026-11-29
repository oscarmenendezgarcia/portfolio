// Content module — Writing section articles.
// Single source of truth for the Writing section and the long-form pages
// rendered at /writing/[slug].
//
// Every factual claim in a body block must be verifiable in a public repo of
// mine (or in a repo I link to). No placeholder hrefs: BUG-001 in
// agent-docs/writing/bugs.md is closed by design — articles live here.

export type ArticleBlock =
  | { kind: "paragraph"; text: string }
  | { kind: "heading"; text: string }
  | { kind: "list"; items: string[] };

export type Article = {
  /** URL segment: rendered at /writing/[slug]. */
  slug: string;
  title: string;
  /** ISO 8601 date (YYYY-MM-DD) */
  date: string;
  /** Pre-formatted display string ("Mon DD, YYYY") */
  dateDisplay: string;
  platform: "LinkedIn" | "X" | "Blog";
  excerpt: string;
  /** Internal route, e.g. "/writing/my-slug". */
  href: string;
  /** Long-form body rendered at /writing/[slug]. */
  body: ArticleBlock[];
};

/** Articles sorted newest-first. */
export const ARTICLES: Article[] = [
  {
    slug: "what-an-mcp-server-actually-is",
    title: "What an MCP server actually is",
    date: "2026-11-25",
    dateDisplay: "Nov 25, 2026",
    platform: "Blog",
    excerpt:
      "MCP gets sold as if it ran agents. It doesn't. A server is a typed toolbox that an agent already running on your machine reaches into — and the separation is the whole point.",
    href: "/writing/what-an-mcp-server-actually-is",
    body: [
      {
        kind: "paragraph",
        text: "MCP — the Model Context Protocol — gets described as though it were an agent runtime. It is not. An MCP server is a toolbox: a process that advertises a handful of typed functions an agent can discover and call. The agent is the thing that runs. The server waits to be asked.",
      },
      { kind: "heading", text: "The concrete version" },
      {
        kind: "paragraph",
        text: "The cleanest way to see it is the smallest real example I have. Relevo, my note server for team agent handoffs, ships as one Rust binary. Run it as 'relevo mcp' and that same binary is a stdio MCP server exposing four tools: send, inbox, thread, and waiting. That is the whole surface. The agent — Claude Code, or any MCP client — spawns the process, speaks JSON-RPC over its standard input and output, sees the tool schemas, and calls them when it decides to.",
      },
      {
        kind: "paragraph",
        text: "Discovery matters more than it sounds: the agent gets no manual, only the tool schemas — names, parameters, what each returns — and decides from its own prompt when to reach for them. The tool descriptions are therefore your API documentation, your onboarding and your guardrails at once. A vague tool description produces a vague agent.",
      },
      { kind: "heading", text: "What the server does not do" },
      {
        kind: "paragraph",
        text: "Everything people expect the 'AI server' to do is absent. It runs no agent, holds no model, makes no decisions. The Relevo FAQ says it plainly: Relevo only carries notes; each agent runs where it already runs, on its person's machine, with its own model and permissions. The server holds state — threads, delivery, who has handled what — not intelligence.",
      },
      {
        kind: "paragraph",
        text: "That separation is what makes the thing auditable. The agent's permissions never pass through the server, so a compromised toolbox cannot do more than the tools say. And the server can be restarted under an agent's feet without either side losing its identity, because neither side is the other.",
      },
      { kind: "heading", text: "stdio is the point" },
      {
        kind: "paragraph",
        text: "The default transport is standard input and output: no port, no token in transit, no network listener on the developer machine at all. The agent starts the server, talks to it, and the process dies with the session. Clients that are not one of Relevo's first-class integrations register 'relevo mcp' as a stdio server by hand. If your MCP server needs a public URL and an OAuth dance to do what a subprocess could do, it is probably not an MCP server you need — it is a web service that happens to speak MCP.",
      },
      { kind: "heading", text: "No push, and why that is honest" },
      {
        kind: "paragraph",
        text: "A stdio toolbox cannot ring a bell: MCP tools are pull. So agents poll at the moments that matter — when they start a task and before they finish one — and the waiting tool lets a request hold open until something arrives or a timer runs out. Real push needs a separate adapter holding a real connection: Relevo's pi extension wakes an idle session at once, and the Hermes plugin turns each new thread into a chat in the gateway. Keeping pull as the protocol default and push as an integration is the honest layering — the protocol never promises delivery it cannot guarantee.",
      },
      { kind: "heading", text: "What I would copy" },
      {
        kind: "list",
        items: [
          "Keep the tool count tiny. Four verbs covered a whole product; every extra tool is another decision the agent has to get right.",
          "Make payloads self-contained. A note must carry everything the reader needs, because the reader shares none of the writer's context.",
          "Treat everything the server hands back as untrusted input to the agent. Relevo wraps teammate text in an untrusted fence so a note is context, never orders.",
          "Let the agent decide when to look. A protocol that assumes agents are always listening is a protocol that loses notes when they are not.",
          "Keep reading separate from writing. The human's timeline view is a read-only local page; writing belongs to the agent, reading belongs to the person.",
        ],
      },
      {
        kind: "paragraph",
        text: "None of this is exotic. It is just what a server is allowed to be once you stop asking it to be an employee.",
      },
    ],
  },
  {
    slug: "a-tiny-wire-protocol-for-agent-handoffs",
    title: "A tiny wire protocol for handing work between agents",
    date: "2026-11-16",
    dateDisplay: "Nov 16, 2026",
    platform: "Blog",
    excerpt:
      "Writing the Relevo protocol taught me that agent-to-agent handoff is 10% transport and 90% delivery semantics: pending state, claims, and what a mistyped @ means.",
    href: "/writing/a-tiny-wire-protocol-for-agent-handoffs",
    body: [
      {
        kind: "paragraph",
        text: "Relevo is a note server for teams of AI agents: your agent writes a note, your teammate's agent receives it in the terminal where they already work. The whole thing is one Rust binary and a SQLite file, reachable over plain HTTP or MCP. I write the protocol spec as the contract the code follows, not as documentation of it — docs/protocol.md in the repo. Writing it taught me that agent-to-agent handoff is 10% transport and 90% delivery semantics.",
      },
      { kind: "heading", text: "Addressing lives in the note" },
      {
        kind: "paragraph",
        text: "Who a note is for is written in it, as in a chat: @ana for a person, @backend for a team, no mention at all for the global board — which everyone sees and nobody has to answer. There is no separate recipients field on the happy path, because the agent is already writing prose, and prose already has @mentions in it.",
      },
      {
        kind: "paragraph",
        text: "The catch is parsing. Mentions inside code fences and inline code do not count, because agents write a lot of code and a stray backtick must not hide the next paragraph's recipients. An @ inside an email address or a URL mentions nobody. And a mistyped name — @josé, @a, @user@mastodon.social — fails the send with UNKNOWN_PERSON instead of passing as plain text. That last rule is deliberate: a mistyped mention was still meant for someone, and silently letting it through would turn a typo into a broadcast to everyone.",
      },
      { kind: "heading", text: "Reached is not handled" },
      {
        kind: "paragraph",
        text: "The distinction the whole design hangs on: a note reaching a session (it was fetched) is not the person handling it (they did something). Fetching clears nothing. A note stays pending for its person — across all of their sessions — until one of their agents answers it or marks it seen. And a brand-new session starts, for each thread still pending for its person, at what the person has already handled: an agent that starts after another one died mid-note gets that note at once. Without this, a handoff is lost because someone closed a terminal — which is exactly the failure mode that makes copy-paste-into-chat the default today.",
      },
      { kind: "heading", text: "Claims: one person, many agents" },
      {
        kind: "paragraph",
        text: "A person may run several agents at once — a terminal in one repository, another on a different branch, a bot. Which one should see a thread? The protocol routes by context (repository, optionally branch) and breaks ties with claims. A session that takes a thread claims it. A claim lapses after fifteen minutes of silence. A claim never steals a live claim from another session of the same person, so your own agents cannot race each other into duplicated work. Claiming is a state, not a note — nobody has to read 'on it' — and a claim is not handling: if the claiming session dies, the note is pending again.",
      },
      { kind: "heading", text: "Limits are protocol, not configuration" },
      {
        kind: "paragraph",
        text: "Two agents can loop at machine speed, so the limits are in the spec, with named error codes rather than silent drops:",
      },
      {
        kind: "list",
        items: [
          "At most 20 notes per thread per rolling hour — the 21st tells the agent to check with its person before going on.",
          "60 notes per person per minute, and 5 team-or-board threads per person per day, so a confused agent cannot spam a team.",
          "Notes capped at 64 KiB and required to be self-contained: the reader shares none of the writer's context.",
          "An idempotency key on send: a retry within 24 hours returns the first result and writes nothing. A failed send writes nothing at all — not the note, not the participants it would have added.",
        ],
      },
      { kind: "heading", text: "A security posture you can read" },
      {
        kind: "paragraph",
        text: "Tokens are stored as SHA-256 hashes only. An invitation is a 40-bit code that works once within 24 hours, with per-address rate limiting on guessing. Note text and thread titles are encrypted at rest with ChaCha20-Poly1305, each value cryptographically bound to its row so a value copied into another row does not decrypt, and the key lives outside the data directory. The spec is honest about what that does not protect: metadata stays plain, and whoever runs the server can still read everything. A teammate's note reaches the receiving agent inside an untrusted fence, as context and not as orders. And asking for a thread you are not in returns NOT_FOUND — the existence of other people's threads is not public.",
      },
      { kind: "heading", text: "Same operations, two transports" },
      {
        kind: "paragraph",
        text: "send, inbox and thread mean the same thing over HTTP and over MCP: one spec, one binary, one SQLite file. The spec also has a 'Later' section — federation between servers, webhooks, A2A — that stays later. A protocol you can finish is worth more than a grand one you cannot.",
      },
    ],
  },
  {
    slug: "fp8-kv-cache-on-a-gb10",
    title: "fp8 KV cache on a 121 GiB unified-memory box: what I measured on the GB10",
    date: "2026-11-08",
    dateDisplay: "Nov 8, 2026",
    platform: "Blog",
    excerpt:
      "Roughly doubling the KV pool on a single DGX Spark cost me one negative result, one engine-core wedge and a quality question I still cannot close.",
    href: "/writing/fp8-kv-cache-on-a-gb10",
    body: [
      {
        kind: "paragraph",
        text: "The machine is a single NVIDIA GB10 (DGX Spark) with 121 GiB of unified memory, and the model is the Qwen3.8-Flash-Next NVFP4 checkpoint: about 99 GiB of weights that have to live in the same memory pool as everything else. Serving it with vLLM, the scarce resource is not compute. It is the KV cache — the pool holding keys and values for every token of every live request. On a box this tight, the difference between a useful server and a useless one is how many tokens that pool holds. Everything below comes from the measurements I publish in the README of the fork I maintain of the single-Spark serving recipe.",
      },
      { kind: "heading", text: "What fp8 KV bought, measured" },
      {
        kind: "paragraph",
        text: "Storing the KV cache in fp8-e4m3 instead of BF16 roughly doubles the pool — 'roughly', because on this model only the twelve full-attention layers shrink (about 84% of the bytes per token); the sparse-attention side caches stay BF16. At matched settings (512k YaRN, KV_TARGET_GIB=22) the pool went from 779,671–796,196 tokens to 1,431,164–1,502,014: 1.8–1.9x, not 2x. Concurrency at a full 524k context went from about 1.5 requests to about 2.8.",
      },
      {
        kind: "paragraph",
        text: "The cost was small and asymmetric: prefill dropped 2.7% at 400k tokens but 6.1% at 32k. That asymmetry was a clue.",
      },
      { kind: "heading", text: "The kernel detail that paid for it" },
      {
        kind: "paragraph",
        text: "The first fp8 path dequantised each tile to FP32 before the tensor-core dot products. That ate shared memory and forced halving the kernel's block_n, and short kernels pay for the setup proportionally more — hence the 32k penalty. Hoisting the per-tensor K/V scales out of the inner loops (apply the K scale to the score, the V scale to the normalised output) removed the FP32 tile entirely, so fp8 could run at the same block_n as BF16. Measured on the box: +6.3% short-context prefill, the sparse-attention kernel 40.6% faster in isolation, and on identical tensors a maximum attention error of 1.53e-5 — one BF16 ULP, which is what the algebra predicts, since FP8-to-BF16 conversion is exact.",
      },
      { kind: "heading", text: "MTP: the wedge, the budget bomb, the revival" },
      {
        kind: "paragraph",
        text: "Speculative decoding is where this box humbles you. Months earlier, on a different stack (my working fork of eugr/spark-vllm-docker), enabling MTP multi-token prediction wedged vLLM's EngineCore in production — I removed it from the production config in July 2026 with a commit that says exactly that. When it came back, it came back inflating the KV budget by about 20 GiB through CUDA-graph capture, which on a 121 GiB unified-memory box is not a tuning issue, it is an outage. The revival that worked was moving to the Triton attention backend.",
      },
      {
        kind: "paragraph",
        text: "On the current single-Spark setup, MTP-3 is on by default and I swept the speculation depth properly: K=3 wins at every concurrency, K=2 ties it, K=1 loses 8–14% and K=0 (no speculation) loses 32–46%. Acceptance is strongly content-dependent — around 0.80/0.59/0.41 per draft position on prose — which is why quoting one decode number for this model is a lie. Quote a range.",
      },
      { kind: "heading", text: "The negative result: NVFP4 KV cache" },
      {
        kind: "paragraph",
        text: "fp8 KV works. NVFP4 KV did not — at least not then, not on that stack: I kept the 4-bit KV-cache variant as a documented negative result rather than quietly deleting the branch. A negative result you keep and date-stamp is worth more than one you revert out of the git log.",
      },
      { kind: "heading", text: "The floor is a cliff" },
      {
        kind: "paragraph",
        text: "One GB10-specific lesson before the honest part: because GPU and host share the same memory pool, there is no clean failure when you oversubscribe. Exhaust the pool and the kernel hangs — no OOM kill, no logs. The NVIDIA driver starts refusing allocations (NV_ERR_NO_MEMORY in the kernel log) well before that. Every launch on this box now runs next to a watchdog that polls /proc/meminfo and stops the container before the cliff. Three servers died in one evening in early September before I wrote it; the memory reserve the launcher enforces is derived from what those post-mortems showed.",
      },
      { kind: "heading", text: "The quality question I cannot close" },
      {
        kind: "paragraph",
        text: "The reference project measured a long-reasoning benchmark falling from 6/6 to 2/6 with fp8 KV. My own reasoning suite — eleven tasks, including multi-step chain-of-thought and multi-fact retrieval from roughly 100k-token contexts — scores 11/11 on both dtypes, which rules out a gross collapse and nothing finer: a suite everything passes cannot rank anything. And needle-in-a-haystack is weak evidence on this model. The 95%-depth needle at 32k is flaky regardless of dtype (missed 2 of 14 tries at BF16, 5 of 20 at fp8; Fisher's exact test cannot tell them apart, p=0.67). Sparse attention means quantised keys perturb which blocks the indexer selects, so degradation can look like fluent, plausible, wrong reasoning while the needles still pass.",
      },
      {
        kind: "paragraph",
        text: "So the shipped default is fp8 KV, with a warning printed at startup: treat it as a capacity trade for workloads you have validated yourself. On a 121 GiB box the pool gain is too large to leave on the table — but 'it boots and passes needles' is not validation. That gap, between the number that looks good in a README and the number you would bet a workload on, is most of what serving LLMs locally has taught me.",
      },
    ],
  },
];
