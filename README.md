# Searlo AI Answers

Live answers from AI answer engines as clean JSON. Ask **ChatGPT, Gemini, Microsoft Copilot, Google AI Mode or Grok** your prompts, the way a person would, and get each **answer with the sources it cited** and the cited domains. Add your **brands** and every answer also says whether it **names your brand** and whether it **cites your site**.

It calls the [Searlo API](https://searlo.tech) with **your own Searlo API key**, so every credit shows up in your Searlo dashboard. [Sign up](https://dashboard.searlo.tech/auth) to get a key: new accounts get free credits and no card is needed.

## What you can use it for

- **AI visibility tracking:** how often each engine recommends your brand for the questions your buyers ask.
- **Share of voice:** which competitors and which sites each engine names and cites.
- **Content planning:** the sources AI engines trust for your topics.
- **Change monitoring:** schedule the Actor and compare answers week to week.

## How to use it

1. Create a Searlo account at [dashboard.searlo.tech](https://dashboard.searlo.tech/auth) and copy your API key (it starts with `sk_`).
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
    "citations": [
        {
            "index": 1,
            "title": "Best CRMs for agencies",
            "url": "https://www.pipedrive.com/en/blog/best-crm",
            "domain": "pipedrive.com"
        }
    ],
    "sources": ["pipedrive.com"],
    "related": ["crm for creative agencies"],
    "cached": false,
    "fetchedAt": "2026-10-04T12:00:00.000Z",
    "brandMentions": [
        { "brand": "HubSpot", "inAnswer": true, "cited": false },
        { "brand": "pipedrive.com", "inAnswer": false, "cited": true }
    ]
}
```

`citations` lists each cited page (`url`, `title`, `domain`); `sources` is the list of cited domains, for share-of-voice counts. `answer` is the answer in Markdown.

If an engine cannot answer, the dataset gets an item with the `prompt`, the `engine` and the `error`, and the run continues.

## Pricing

The Actor itself is free. A run has two costs:

- **Searlo credits**, billed to your Searlo API key, per answer. Each prompt is asked once on every engine you pick, so a run uses prompts × engines answers. An engine that is switched off returns an error item and uses no credits, and failed calls are refunded. Credits per answer and pack prices: [searlo.tech/pricing](https://searlo.tech/pricing).
- **Apify platform usage** for the run itself, as with any Actor. The Actor runs in 256 MB by default and mostly waits on the API, so this is small.

## Speed and freshness

An AI answer often takes 20 to 70 seconds. The Actor asks 3 at a time and waits up to 150 seconds for each. Searlo keeps an answer for one hour: the same prompt on the same engine within the hour returns that answer (`cached: true`), billed like any other answer. Turn on **Fresh answers only** to ask the engine again instead.

## FAQ

**Do I need a Searlo account?** Yes. The Actor uses your Searlo API key and your credits. [Sign up](https://dashboard.searlo.tech/auth); new accounts get free credits.

**Which engines are available?** ChatGPT, Gemini, Microsoft Copilot, Google AI Mode and Grok. Perplexity is not offered. The live list is the free [`/search/capabilities`](https://searlo.tech/docs) endpoint.

**Why do two runs give different answers?** AI engines generate a new answer each time. That variation is what AI visibility tracking measures, so run the same prompts on a schedule and compare.

**How is a brand mention decided?** `inAnswer` is true when the answer text contains the brand name; `cited` is true when a citation or cited domain contains it. Matching ignores case. Use a domain, such as `pipedrive.com`, to track citations of your site.

**What happens when my credits run out?** The run stops with the message "Not enough Searlo credits" and keeps everything it saved so far. An invalid key stops the run the same way.

**Other Searlo Actors:** **Searlo Search Results** (web, news, image and shopping results, or the full results page) and **Searlo Places and Reviews** (local businesses with their reviews).

**Support:** hello@searlo.tech · [API docs](https://searlo.tech/docs)

Searlo is independent and not affiliated with or endorsed by OpenAI, Google, Microsoft or xAI. All trademarks belong to their owners.
