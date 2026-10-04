# Searlo AI Answers

Live answers from AI answer engines as clean JSON. Ask **ChatGPT, Copilot, Gemini, Grok, AI Mode or Perplexity** your prompts, the way a person would, and get each **answer with the sources it cited** and the cited domains. Add your **brands** and every answer also says whether it **names your brand** and whether it **cites your site**.

It calls the [Searlo](https://searlo.tech) API with **your own Searlo API key**, so you see every credit in your Searlo dashboard. New Searlo accounts get **3,000 free credits** and no card is needed.

## What you can use it for

- **AI visibility tracking:** how often each engine recommends your brand for the questions your buyers ask.
- **Share of voice:** which competitors and which sites each engine names and cites.
- **Content planning:** the sources AI engines trust for your topics.
- **Change monitoring:** schedule the Actor and compare answers week to week.

## How to use it

1. Create a Searlo account at [searlo.tech](https://searlo.tech) and copy your API key (it starts with `sk_`).
2. Paste the key into **Searlo API key**. Apify stores it encrypted.
3. Add your **prompts**, one per line.
4. Pick the **AI engines**. Each prompt is asked on every engine you pick.
5. Optionally add **brands to track**: brand names or domains.
6. Click **Start**. Download the answers as JSON, CSV, Excel or HTML, or read them through the Apify API.

## Input example

```json
{
    "apiKey": "sk_...",
    "prompts": ["What is the best CRM for a small agency?", "Which CRM is easiest to set up?"],
    "engines": ["chatgpt", "gemini", "copilot"],
    "brands": ["HubSpot", "pipedrive.com"],
    "freshAnswers": false
}
```

## Output example

One dataset item per prompt and engine:

```json
{
    "prompt": "What is the best CRM for a small agency?",
    "engine": "gemini",
    "answer": "For a small agency, **HubSpot** and **Pipedrive** are the most common picks...",
    "citations": [{ "title": "Best CRMs for agencies", "link": "https://www.pipedrive.com/en/blog/best-crm" }],
    "sources": [{ "domain": "pipedrive.com" }],
    "related": ["crm for creative agencies"],
    "cached": false,
    "fetchedAt": "2026-10-04T12:00:00.000Z",
    "brandMentions": [
        { "brand": "HubSpot", "inAnswer": true, "cited": false },
        { "brand": "pipedrive.com", "inAnswer": false, "cited": true }
    ]
}
```

If an engine cannot answer, the dataset gets an item with the `prompt`, the `engine` and the `error`, and the run continues.

## Pricing

A run has two costs:

- **Searlo credits**, billed to your Searlo API key, per answer:

    | Engine     | Credits per answer |
    | ---------- | ------------------ |
    | ChatGPT    | 8                  |
    | Copilot    | 8                  |
    | Grok       | 6                  |
    | AI Mode    | 5                  |
    | Gemini     | 4                  |
    | Perplexity | 2                  |

    For example, 50 prompts on ChatGPT and Gemini is 50 × (8 + 4) = 600 credits. An engine that is switched off returns an error item and uses no credits.

- **Apify platform usage** for the run itself, as with any Actor. The Actor runs in 256 MB by default and mostly waits on the API.

Searlo credits cost from $0.80 per 1,000 (5,000 credits for $3.99) down to $0.20 per 1,000 on the largest pack, so the example above costs between $0.12 and $0.48 in credits. Current prices: [searlo.tech/pricing](https://searlo.tech/pricing).

## Speed and freshness

An AI answer often takes 20 to 70 seconds. The Actor asks 3 at a time and waits up to 150 seconds for each. Searlo keeps an answer for one hour: the same prompt on the same engine within the hour returns that answer (`cached: true`). Turn on **Fresh answers only** to ask again; each fresh answer is charged.

## FAQ

**Do I need a Searlo account?** Yes. The Actor uses your Searlo API key and your credits. Sign up at [searlo.tech](https://searlo.tech); new accounts get 3,000 free credits.

**Why do two runs give different answers?** AI engines generate a new answer each time. That variation is what AI visibility tracking measures, so run the same prompts on a schedule and compare.

**How is a brand mention decided?** `inAnswer` is true when the answer text contains the brand name; `cited` is true when a citation or cited domain contains it. Matching ignores case. Use a domain, such as `pipedrive.com`, to track citations of your site.

**What happens when my credits run out?** The run stops with the message "Not enough Searlo credits" and keeps everything it saved so far. An invalid key stops the run the same way.

**Other Searlo Actors:** **Searlo Search Results** (web, news, image and shopping results, or the full results page) and **Searlo Places and Reviews** (local businesses with their reviews).

**Support:** hello@searlo.tech
