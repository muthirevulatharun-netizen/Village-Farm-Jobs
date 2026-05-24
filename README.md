# Karshaka Seva (కర్షక సేవ)

A bilingual (Telugu + English) website that connects **farmers** who need field workers with **workers** looking for agricultural jobs.

## Features

- **Farmers** — Post jobs with crop, work type, village, wage, dates, and phone number
- **Workers** — Browse, search, and filter jobs; call or WhatsApp farmers directly
- **Languages** — Switch between English (EN) and Telugu (తెలుగు) anytime
- **Mobile-friendly** — Works on phones in rural areas
- **Demo data** — Sample jobs load on first visit; new posts save in your browser

## Run locally

Open `index.html` in a browser, or use a simple server:

```bash
# Python
python -m http.server 8080

# Node (if you have npx)
npx serve .
```

Then visit `http://localhost:8080`

## Files

| File        | Purpose                          |
|-------------|----------------------------------|
| `index.html`| Page structure and sections      |
| `styles.css`| Layout and visual design         |
| `i18n.js`   | Telugu & English translations    |
| `app.js`    | Jobs, forms, search, local storage |

## Next steps (optional)

- Add user login and a real database (Firebase, Supabase, etc.)
- Map view for villages
- SMS alerts for new jobs
- Admin panel to verify farmers

## License

Free to use and modify for your project.
