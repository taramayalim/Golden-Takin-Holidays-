# Golden Takin Holidays — Bhutan to India

Exact frontend prototype of the Golden Takin Holidays website, organized into a clean, maintainable structure.

## Structure

```
golden-takin-holidays/
├── index.html              # Main page
├── css/
│   └── styles.css          # All styles
├── js/
│   └── main.js             # Hero slider, filters, booking helpers
├── assets/
│   └── images/             # Optimized WebP images (extracted from original)
│       ├── image_1_*.webp  # Hero / package images
│       └── ...
└── README.md
```

## How to run

Open `index.html` in any modern browser, or serve locally:

```bash
# Python
python3 -m http.server 8080

# or Node
npx serve .
```

Then visit http://localhost:8080

## Features (preserved exactly)

- Sticky header with mega menu (Destinations)
- Hero image slider
- Package grid with category filters
- Ticketing / Cab / Hotel / Visa services
- Online booking / enquiry form
- FAQ accordion
- Floating WhatsApp + AI Support buttons
- Fully responsive

## Notes

- Currency shown in Nu. (Bhutanese Ngultrum)
- All original images, colors, copy, and behavior kept identical
- Google Fonts (Playfair Display + Poppins) loaded from CDN
