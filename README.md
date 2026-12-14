# Word Lens

A one-page dictionary that asks an AI model for a word's meaning, examples, synonyms and origin.
Static site: `index.html` only. The API key lives in a small Cloudflare Worker, never in the page.

## 1. Deploy the proxy (keeps your key private)

1. Create a free Cloudflare account, then **Workers & Pages → Create → Worker**.
2. Paste the contents of `worker.js`, then **Deploy**.
3. In the Worker's **Settings → Variables and Secrets** add:
   - `ANTHROPIC_API_KEY` (type: Secret) = your key from console.anthropic.com
   - `ALLOWED_ORIGIN` = `https://YOUR-USERNAME.github.io` (no path, no trailing slash)
4. Copy the Worker URL (looks like `https://word-lens.YOUR-NAME.workers.dev`).
5. Recommended: add a rate-limiting rule in Cloudflare and set a spend limit in the Anthropic console.

## 2. Point the page at the proxy

In `index.html`, find `var PROXY_URL="";` and put your Worker URL between the quotes.

## 3. Publish on GitHub Pages

1. Create a public repo, e.g. `word-lens`, and upload `index.html` and `README.md` to the top level.
2. **Settings → Pages → Build and deployment → Deploy from a branch → main / (root) → Save**.
3. Your site appears at `https://YOUR-USERNAME.github.io/word-lens/` after a minute or two.

## No proxy?

Leave `PROXY_URL` empty. The page then shows a field where each visitor pastes their own Anthropic key.
That is fine for personal use; do not put your own key in the file.

## Notes

- Model: `claude-haiku-5-5` (change it in `worker.js`).
- Recent searches are saved in the visitor's browser only.
- The origin check blocks other websites, not determined scripts, so keep the rate limit and spend cap.
