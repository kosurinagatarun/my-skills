# Query bank

Swap `<city>`, `<niche>` and `<country>`. Run a few, not all: platforms rate-limit, and 6–10 good
queries beat 50 noisy ones. Wrap exact phrases in quotes where the platform supports it.

## Universal buyer phrases (any platform)

- "looking for a web designer" / "looking for a web developer"
- "need a website for my" / "need someone to build a website"
- "recommend a web designer" / "anyone recommend a website developer"
- "website redesign" + "quote" / "how much should a website cost"
- "my website is outdated" / "my website looks old" / "hate my website"
- "Wix or hire someone" / "Squarespace or hire" / "WordPress developer needed"
- "website for my small business" / "first website for my business"
- "need online booking on my website" / "appointment booking website"
- "[Hiring] web" / "[Task] website"

## Per industry (matches the repo's templates)

| Industry | Phrases | Where |
|---|---|---|
| Clinic / dental / doctor | "website for my clinic", "dental practice website", "patients book online", "doctor website developer" | r/Dentistry, r/medicine (careful: professionals), r/smallbusiness, X |
| Hospital | "hospital website redesign", "hospital tender website" | web search, LinkedIn jobs, govt tender portals |
| Restaurant / cafe | "restaurant website", "online menu website", "table reservation website", "opening a cafe" | r/restaurantowners, r/KitchenConfidential (light), city subs |
| Gym / sports | "gym website", "fitness studio website", "membership signup website", "sports academy website" | r/gymowner, r/personaltraining, X |
| Real estate | "real estate website IDX", "realtor website", "property listing website" | r/realtors, r/RealEstate, X |
| School / coaching | "school website", "coaching institute website", "admission form online" | city subs, LinkedIn, web search |
| E-commerce | "Shopify developer", "need an online store", "move from Instagram selling to a website" | r/shopify, r/ecommerce, r/Entrepreneur |
| SaaS / app | "landing page for my app", "need a landing page designer", "waitlist page" | r/SaaS, r/startups, r/indiehackers, X |

## Local signals

- Reddit: `agent-reach reddit subreddit <city>` and search the city sub for "website", "web designer", "recommend".
- X: `"<city>" "web designer" recommend`, `"opening soon" "<city>" restaurant`.
- New business: `"grand opening" <niche> <city>`, `"now open" <niche> <city>`, `"coming soon" <niche> <city>`.
- Reviews (web search): `"<city>" <niche> reviews "couldn't book online"`, `"website not working"`, `"menu on the website is old"`.

## Hiring signals

- LinkedIn: `wordpress developer`, `web designer contract`, `freelance front end developer`, `shopify developer`, `website manager` (+ `--location <city>`).
- Reddit: r/forhire, r/hiring, r/slavelabour (low budgets), r/jobbit.

## Competitor-client mining (web search)

- `"designed by <competitor agency>"`, `"website by <competitor>"`, `"powered by <old builder>"`
- `"© 2018" <niche> <city>`, `"© 2019" <niche> <city>` (old copyright years = not maintained)
- `inurl:wix <niche> <city>`, `"site built with Wix" <niche>`

## Noise to skip

Posts by other agencies and freelancers advertising themselves; "for exposure" or unpaid;
students wanting a project idea; full-time in-house job ads from large companies; anything older
than 30 days unless still unanswered.
