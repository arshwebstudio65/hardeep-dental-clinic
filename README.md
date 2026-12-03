# Hardeep Dental Clinic Website

A responsive React + Vite website starter for Hardeep Dental Clinic, Barnala, Punjab. Includes a custom Three.js 3D tooth hero, pointer-driven rotation, scroll-driven movement, bilingual English/Punjabi text toggle, treatment cards, clinic introduction, contact section, and appointment enquiry form UI.

## Run locally

1. Install **Node.js 20 or newer**.
2. Extract this ZIP.
3. Open the extracted `hardeep-dental-clinic` folder in Antigravity (or VS Code).
4. Open the terminal in that folder and run:

```bash
npm install
npm run dev
```

5. Open the local URL Vite prints (usually `http://localhost:5173`).

## Production build

```bash
npm run build
npm run preview
```

The deployable website files are generated in `dist/`.

## GitHub

Create an empty GitHub repository, then run these commands in the project folder:

```bash
git init
git add .
git commit -m "Initial Hardeep Dental Clinic website"
git branch -M main
git remote add origin https://github.com/YOUR-USERNAME/YOUR-REPOSITORY.git
git push -u origin main
```

You can deploy the repository with GitHub Pages (using a Vite Pages workflow), Netlify, or Vercel. For the simplest setup, import the GitHub repository into Netlify or Vercel and use:
- Build command: `npm run build`
- Publish/output directory: `dist`

## Before publishing — important checklist

- `src/main.jsx` contains the clinic configuration near the top. Verify the full address, phone number, opening hours, dentist name/qualification, and exact treatments with the clinic.
- Phone number is intentionally blank, as requested. The design reserves a phone/contact area but does not display the previously found number.
- Treatment cards are examples and must be checked against services actually offered by the clinic.
- The appointment form is currently a **front-end demo only**. It validates the fields and displays a notice, but does not send or store enquiries. Connect a secure form backend (for example Formspree, Netlify Forms, or a clinic booking API) before accepting real patient details.
- Do not publish fabricated patient testimonials, ratings, qualifications, experience, or treatment claims. Add genuine approved content only.
- Replace stock photos with clinic-owned/approved photos where available. External Unsplash image URLs require internet access and may be replaced with licensed images.
- The 3D tooth is generated in Three.js in the browser. Mouse/pointer movement rotates it; scroll interaction animates the model through the story section. On touch devices it remains scroll-friendly.

## Main files

- `src/main.jsx` — website content and interactions
- `src/style.css` — layout, branding, responsive styling
- `public/assets/hardeep-dental-logo.png` — generated logo concept
- `public/assets/homepage-design-reference.png` — approved homepage design reference
