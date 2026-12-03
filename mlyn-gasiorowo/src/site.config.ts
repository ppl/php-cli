export const SITE = {
  name: 'Młyn Gąsiorowo',
  legalName: 'Ośrodek Szkoleniowo-Integracyjny „Młyn Gąsiorowo”',
  url: 'https://mlyn-gasiorowo.pl',
  phone: '+48 514 614 714',
  phoneHref: 'tel:+48514614714',
  email: 'biuro@mlyn-gasiorowo.pl',
  street: 'Gąsiorowo 25',
  postalCode: '06-150',
  city: 'Świercze',
  region: 'mazowieckie',
  hours: 'Kontakt telefoniczny: 9:00 – 18:00',
  sundayDinners: 'Obiady w Gospodzie: niedziele 13:00 – 18:00',
  facebook: 'https://www.facebook.com/osrodekmlyngasiorowo',
  instagram: 'https://www.instagram.com/mlyn_gasiorowo/',
  // Adres obsługi formularza. Domyślnie skrypt PHP dołączony w public/api/ (hosting z PHP).
  // Na Netlify/Cloudflare można podmienić na np. Formspree / Web3Forms.
  mapQuery: 'Ośrodek Szkoleniowo - Integracyjny Młyn Gąsiorowo',
  formAction: '/api/kontakt.php',
};

export const NAV = [
  { label: 'Aktualności', href: '/aktualnosci/' },
  {
    label: 'Oferta', href: '/dla-szkol/', children: [
      { label: 'Dla szkół', href: '/dla-szkol/' },
      { label: 'Dla przedszkoli', href: '/dla-przedszkoli/' },
      { label: 'Dla rodzin', href: '/dla-rodzin/' },
      { label: 'Wesela', href: '/wesela/' },
      { label: 'Dla firm', href: '/dla-firm/' },
      { label: 'Catering', href: '/catering/' },
    ],
  },
  { label: 'Gospoda', href: '/gospoda/' },
  { label: 'Pensjonat', href: '/pensjonat/' },
  { label: 'Galeria', href: '/galeria/' },
  {
    label: 'O nas', href: '/informacje-o-nas/', children: [
      { label: 'Nasza historia', href: '/informacje-o-nas/' },
      { label: 'Nagrody', href: '/nagrody/' },
      { label: 'Blog', href: '/blog/' },
    ],
  },
  { label: 'Kontakt', href: '/kontakt/' },
];

export const CATEGORY_NAMES: Record<string, string> = {
  aktualnosci: 'Aktualności',
  blog: 'Blog',
  uncategorized: 'Bez kategorii',
  wyroznione: 'Wyróżnione',
};
