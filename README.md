# Fix&Go Mobile Tire Service

**24/7 Emergency Mobile Tire and Auto Repair** — Serving New Jersey and Pennsylvania.

This repository contains the full source code for the Fix&Go Mobile Tire Service website, deployed on Vercel at [fixngomobile.com](https://fixngomobile.com/).

## Overview

Fix&Go provides professional mobile tire and auto repair services throughout New Jersey and Pennsylvania. The website allows customers to request service, browse available services, read reviews, and contact the business 24/7.

## Structure

```
mobile-tire-service/
├── index.html              # Main landing page
├── style.css               # Styles (45KB)
├── main.js                 # JavaScript (62KB) — service selection
│                           #   form, TikTok carousel, etc.
├── sitemap.xml             # Search engine sitemap
├── public/
│   └── assets/
│       ├── favicon.svg     # Favicon
│       ├── logo.svg        # Brand logo
│       └── hero-placeholder.jpg  # Hero image (placeholder)
├── mobile-tire-service.json  # Template data (for platform import)
└── README.md
```

## Features

- **24/7 Service Request** — Multi-step form with service selection, contact info, location, vehicle details, and scheduling
- **TikTok Video Carousel** — Embedded TikTok video showcase
- **Google Reviews Integration** — Real customer reviews pulled from Google Business Profile
- **SEO Optimized** — Full Open Graph, Twitter Cards, JSON-LD structured data (AutomotiveBusiness + FAQPage schemas)
- **Mobile-First Responsive** — Works on all devices
- **Accessible** — Skip links, ARIA labels, keyboard navigation, prefers-reduced-motion

## Services

| Service | Description |
|---------|-------------|
| 🚗 Tire Repair | Flat tire, puncture repair |
| 🔋 Battery Service | Battery replacement, jump starts |
| 🔄 Tire Replacement | New tire installation at your location |
| 🛢️ Oil Change | Engine oil and filter service |
| 🛑 Brake Service | Brake inspection and repair |
| 🔍 Diagnostic | Check engine light, warning light troubleshooting |
| ⚙️ Other Service | Custom repair services (quote provided) |

## Deployment

The site is deployed on **Vercel**. Pushes to the `main` branch automatically trigger a new deployment.

To deploy locally:
```bash
# Serve with any static file server
npx serve .
# or python3 -m http.server
```

## Social Media

- Facebook: [Fix&Go](https://www.facebook.com/share/14Pms3U1HUB/?mibextid=wwXIfr)
- Instagram: [@fixgomobile](https://www.instagram.com/fixgomobile)
- TikTok: [@fix.and.go.tires](https://www.tiktok.com/@fix.and.go.tires)

## License

Part of the Active Directory project.
