/** Sites témoins servis sous /exemples/<slug>/ : slug → THEME du template (racine du dépôt). */
export const demos = { renovation: 'carnet', paysage: 'paysage', electricite: 'electricite', terrassement: 'terrassement' } as const;
export const demoPath = (slug: keyof typeof demos) => `/exemples/${slug}/`;
