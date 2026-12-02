# Front-end TaskD (`taskd-web`)

Implémentation frontend complète de la plateforme **TaskD** conformément au Cahier des Charges v1.0 et aux maquettes Figma fournies.

## Stack technique

- **Next.js 16.4.6** (App Router)
- **React 19.3.0** & **TypeScript strict**
- **Tailwind CSS v4.3.3**
- **Lucide React** (icônes)
- **Vitest** (tests unitaires)

## Installation & Démarrage

```bash
pnpm install
pnpm dev
```

## Remplacement des visuels Figma dans `public/images/`

Des visuels de remplacement prêts à l'emploi sont déjà présents dans `public/images/`. Remplacez-les par vos exports Figma découpés aux noms suivants :

- Accueil (`index.jpg`) : `hero-woman.jpg`, `3d-yellow-chair.png`, `banner-laptop.jpg`, `happy-freelancer.jpg`, `testimonial-marc.jpg`, `testimonial-ella.jpg`
- Authentification & Onboarding (`8.jpeg`, `c.jpeg`, `b.jpeg`) : `3d-cloud-login.png`, `3d-rocket-register.png`, `3d-profile-cards.png`
- Délégation & Wizard (`n.jpeg`, `m.jpeg`, `l.jpeg`, `j.jpeg`) : `3d-delegate-hero.png`, `3d-desk-offer.png`, `step1-colleagues.jpg`, `step3-woman.jpg`
- Offres & Candidats (`g.jpeg`, `f.jpeg`, `e.jpeg`, `7.jpeg`, `6.jpeg`) : `offer-1.jpg`..`offer-4.jpg`, `task-thumb.jpg`, `cand-jim.jpg`, `cand-elene.jpg`, `cand-fulgence.jpg`, `cand-rose.jpg`, `cand-bernice.jpg`, `avatar-1.jpg`..`avatar-4.jpg`, `att-1.jpg`..`att-3.jpg`
