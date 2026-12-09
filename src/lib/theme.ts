// Options de mise en page de chaque template. Le thème est choisi au build par la variable
// d'environnement THEME (voir astro.config.mjs et README) ; couleurs et polices : src/styles/themes.css.
export type ThemeName = 'carnet' | 'paysage' | 'electricite' | 'terrassement';
export type Theme = {
  mode: 'light' | 'dark';
  hero: 'split' | 'photo-label' | 'type-grid' | 'coupe';
  services: 'index' | 'photo-bands' | 'spec-table' | 'strata';
  projects: 'asym' | 'strip' | 'fiches' | 'rows';
  steps: 'frise' | 'checklist' | 'frise-verticale';
  zones: 'columns' | 'paragraph' | 'table';
  radius: '2px' | '0';
  /** Couleur de la barre du navigateur mobile (= --c-ground). */
  themeColor: string;
  /** Type schema.org de l'entreprise (JSON-LD). */
  schemaType: string;
  /** Polices préchargées (public/fonts/). */
  fonts: string[];
  /** Nombre exact de services exigé par la mise en page (strates : 4). */
  exactServices?: number;
};

export const themes: Record<ThemeName, Theme> = {
  carnet: { mode: 'light', hero: 'split', services: 'index', projects: 'asym', steps: 'frise', zones: 'columns', radius: '2px', themeColor: '#f2eee6', schemaType: 'HomeAndConstructionBusiness', fonts: ['SourceSerif4-Variable.woff2', 'HankenGrotesk-Variable.woff2'] },
  paysage: { mode: 'light', hero: 'photo-label', services: 'photo-bands', projects: 'strip', steps: 'frise', zones: 'paragraph', radius: '0', themeColor: '#f1ecdf', schemaType: 'HomeAndConstructionBusiness', fonts: ['YoungSerif-Regular.woff2', 'HankenGrotesk-Variable.woff2'] },
  electricite: { mode: 'light', hero: 'type-grid', services: 'spec-table', projects: 'fiches', steps: 'checklist', zones: 'table', radius: '0', themeColor: '#ecedea', schemaType: 'Electrician', fonts: ['Archivo-Variable.woff2', 'MartianMono-Variable.woff2'] },
  terrassement: { mode: 'light', hero: 'coupe', services: 'strata', projects: 'rows', steps: 'frise-verticale', zones: 'columns', radius: '0', themeColor: '#e5d6bc', schemaType: 'GeneralContractor', fonts: ['HeptaSlab-Variable.woff2', 'PublicSans-Variable.woff2'], exactServices: 4 },
};
