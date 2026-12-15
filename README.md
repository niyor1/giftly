# Giftly

[![CI](https://github.com/niyor1/giftly/actions/workflows/ci.yml/badge.svg)](https://github.com/niyor1/giftly/actions/workflows/ci.yml)
[![License: MIT](https://img.shields.io/badge/license-MIT-purple.svg)](LICENSE)

[Giftly](https://giftly.green.vercel.app) helps UK shoppers find presents. Describe the recipient, choose a budget and select **Find gifts**. Gemini suggests a search term, then SerpApi finds products on Google Shopping.

- Start with a description or browse shortcuts by occasion and recipient.
- Filter by budget, sort by price and open a product at the retailer.
- Save gifts to named wishlists, copy a share link or open a draft in your email app.

Wishlists stay in this browser's local storage. Recent activity keeps up to five searches and six opened products in the current tab. Use **Clear history** on the home page to remove them. Anyone with a shared wishlist link can see the gifts in it. Giftly may earn a commission from some links at no extra cost to you. Prices and availability can change.

## Local development

Use Node.js 24 and npm to match [CI](.github/workflows/ci.yml). Run all npm commands from the [giftly/](giftly/) directory.

```sh
git clone https://github.com/niyor1/giftly.git
cd giftly/giftly
npm ci
npm run dev
```

Open the URL printed by Vite, usually <http://localhost:5173>. You can work on the interface, run tests and build without API keys. Vite proxies `/api` requests to `http://localhost:3000`. Live searches need the API functions running there.

### Live product searches

From the app directory, copy [the environment template](giftly/.env.example) to `.env.local` if you don't already have a local configuration.

```sh
cp .env.example .env.local
```

Set the keys in the server environment. Keep them out of source control and never prefix them with `VITE_`.

| Variable | Used for | Get a key |
| --- | --- | --- |
| `GEMINI_API_KEY` | Generating search terms for recommendations | [Google AI Studio](https://aistudio.google.com/apikey) |
| `SERPAPI_KEY` | Looking up both popular gifts and recommendations | [SerpApi](https://serpapi.com/) |

Run `npx vercel dev` from the app directory to serve the UI and API functions together. Follow the CLI prompts to link the project and open the URL it prints. If you run Vite separately, keep the API on port 3000.

### Commands

| Command | Purpose |
| --- | --- |
| `npm run dev` | Start the Vite development server |
| `npm run lint` | Check the code with Oxlint |
| `npm test` | Run Vitest in watch mode |
| `npm run test:run` | Run all tests once |
| `npm run build` | Build the frontend into `dist/` |
| `npm run preview` | Preview the production frontend locally |

## Project structure

The app uses React 19, React Router 7, Tailwind CSS 4 and Vite 8.

| Path | Contents |
| --- | --- |
| [giftly/api/](giftly/api/) | Serverless request handlers |
| [giftly/lib/](giftly/lib/) | Shared shopping search and product mapping |
| [giftly/src/App.jsx](giftly/src/App.jsx) | Routes and shared page layout |
| [giftly/src/](giftly/src/) | Pages, components, hooks, data and utilities |
| [giftly/src/tests/](giftly/src/tests/) | Vitest and React Testing Library tests |
| [giftly/public/](giftly/public/) | Brand artwork and web app manifest |
| [giftly/vite.config.js](giftly/vite.config.js) | Development proxy, build plugins and test configuration |

## API

### `POST /api/recommendations`

Send a JSON body with a recipient description and a budget string. The UI treats £500 as a cap and sends `"No strict budget"` only for uncapped searches. Recommendations may include a short `reason` for the gift.

```json
{ "query": "My dad loves making coffee", "budgetRange": "£0 – £50" }
```

The endpoint returns up to ten products. A missing query or budget returns HTTP 400.

### `GET /api/popular-gifts`

Returns up to six products for the search term `popular gifts uk`.

Both endpoints return a JSON array. The array is empty when required keys are missing or the shopping search yields no results. A product may have a null price, thumbnail, link or retailer.

```json
[
  {
    "title": "Coffee grinder",
    "price": "£29.99",
    "thumbnail": null,
    "productLink": "https://shop.example/grinder",
    "retailer": "Example Shop"
  }
]
```

## Deployment

Set the Vercel project root to `giftly/` and configure both server-side keys in the project environment. The frontend builds with `npm run build`. Deploy the API functions alongside the frontend so that searches work.

[GitHub Actions](.github/workflows/ci.yml) runs lint, tests and the build on pushes and pull requests to `main` and `master`. Deployment is managed separately.

## Roadmap

Future features we'd like to build:

- [ ] User accounts with cloud-synced wishlists
- [ ] Price comparison across multiple countries/regions
- [ ] "Similar gifts" suggestions based on a liked item
- [ ] Gift card options alongside physical products
- [ ] Social sharing (Twitter, WhatsApp, Facebook)
- [ ] Dark mode toggle
- [ ] Browser extension for quick gift saving
- [ ] Email newsletter with weekly trending gifts
- [ ] Review/rating system for saved gifts
- [ ] Voice input for gift descriptions

## Contributing

See the [contribution guide](CONTRIBUTING.md), [product brief](PRODUCT.md) and [changelog](CHANGELOG.md).

## License

[MIT](LICENSE) · [Niyor Gogoi](https://github.com/niyor1)
