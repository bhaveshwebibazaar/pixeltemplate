/**
 * What can be changed under Reviews, Pages and Settings. Every entry of DOCS is one form: the panel draws it
 * (ContentForm.jsx) and the server checks what comes back (content.js), both from the `fields` here.
 *   file      public/data/<file>.json
 *   load      the part of the file the form is about (default: all of it)
 *   store     puts the checked values back: (values, file) => new file
 *   check     looks at all values together: null, or [message, field]
 * Values in the file that have no field here are kept as they are.
 */
const text = (label, more) => ({ kind: 'text', label, max: 120, ...more })
const area = (label, more) => ({ kind: 'text', label, max: 600, area: 3, ...more })
const lines = (label, more) => ({ kind: 'lines', label, max: 200, area: 4, hint: 'One per line.', ...more })
const number = (label, more) => ({ kind: 'number', label, min: 0, max: 100000, half: true, ...more })
const yes = (label, more) => ({ kind: 'yes', label, ...more })
const select = (label, options, more) => ({ kind: 'select', label, options, half: true, ...more })
const theme = (label = 'Theme', more) => ({ kind: 'theme', label, half: true, ...more })
const day = (label) => ({ kind: 'day', label, half: true }) // kept as "Nov 24, 2026"
const date = (label, more) => ({ kind: 'date', label, half: true, ...more }) // kept as "2026-11-24"
const url = (label, more) => ({ kind: 'url', label, ...more })
const page = (label = 'Opens the page', more) => ({ kind: 'page', label, half: true, ...more }) // a page of this site
const address = (label = 'Opens', more) => ({ kind: 'address', label, half: true, hint: 'A page of this site (/contact) or a full web address.', ...more }) // kept as `to` or `href`
const photo = (label, upload, more) => ({ kind: 'photo', label, upload, ...more })
const keep = (start) => ({ kind: 'keep', start }) // sent along, not shown; `start` is for new rows
const auto = (from) => ({ kind: 'auto', from }) // made from another field when it is new
const group = (label, fields, more) => ({ kind: 'group', label, fields, ...more })
/** Fields shown together that are not together in the file. */
const card = (label, fields, more) => group(label, fields, { flat: true, ...more })
const rows = (label, fields, more) => ({ kind: 'rows', label, fields, name: 'title', least: 0, most: 30, ...more })

const ICONS = {
  BadgeCheck: 'Badge', BadgePercent: 'Percent', Banknote: 'Banknote', BookOpen: 'Book', Building2: 'Building', CalendarClock: 'Calendar',
  CircleDollarSign: 'Dollar', Code2: 'Code', Eye: 'Eye', FileText: 'Document', Gauge: 'Speed', Gift: 'Gift', Globe2: 'Globe', Grid3x3: 'Grid',
  KeyRound: 'Key', LayoutGrid: 'Tiles', LayoutTemplate: 'Layout', LifeBuoy: 'Help', Link2: 'Link', Mail: 'Email', Megaphone: 'Megaphone',
  MessagesSquare: 'Chat', Network: 'Network', Package: 'Package', Paintbrush: 'Brush', PanelsTopLeft: 'Page', PenLine: 'Pen', Rocket: 'Rocket',
  ShieldCheck: 'Shield', ShoppingBag: 'Shopping bag', SlidersHorizontal: 'Sliders', Sparkles: 'Sparkles', Store: 'Shop', UserPlus: 'New user',
  Users: 'People', Video: 'Video', Wallet: 'Wallet',
  cases: 'Book', showcase: 'Tiles', premium: 'Sparkles', blog: 'Newspaper', news: 'Screen',
}
/** Only the icons the page knows. */
const icon = (...names) => select('Icon', names.map((name) => [name, ICONS[name]]))

const heading = (more) => ({
  eyebrow: text('Small label above the title', { max: 40, half: true }),
  title: text('Title', { half: true }),
  ...more,
})
const accent = (label = 'Highlighted words') => text(label, { max: 60, half: true })
const intro = (more) => area('Text', more)
const faq = (more) => rows('Question', { question: text('Question', { max: 200 }), answer: area('Answer', { max: 1000 }), ...more }, { add: 'Add question', name: 'question', twins: true, fold: true, least: 1 })
const steps = (count, icons) => rows('Step', { ...(icons && { icon: icon(...icons) }), title: text('Title', { half: Boolean(icons) }), text: area('Text', { area: 2 }) }, { least: count, most: count, twins: true })
const cards = (label, icons, more) => rows(label, { icon: icon(...icons), title: text('Title', { half: true }), text: area('Text', { area: 2 }) }, { add: `Add ${label.toLowerCase()}`, twins: true, least: 1, most: 12, ...more })
const DAYS = 'Write {days} for the number of days to claim.'

const review = {
  store: text('Store', { max: 80, half: true }),
  date: day('Date'),
  text: area('Review', { max: 3000, area: 4, hint: 'Copy it word for word from the Shopify Theme Store.' }),
}
const partOf = (key) => ({ load: (file) => file[key], store: (values, file) => ({ ...file, [key]: values }) })

export const DOCS = {
  // ── Reviews
  testimonials: {
    menu: 'reviews', file: 'testimonials', title: 'Home page reviews', about: 'The review slider on the home page', page: '/',
    count: (file) => `${file.reviews.length} reviews`,
    fields: {
      _heading: card('Heading (optional)', {
        eyebrow: text('Small label above the title', { max: 40, half: true, optional: true }),
        heading: text('Title', { half: true, optional: true }),
        intro: intro({ optional: true }),
      }),
      _reviews: card('Reviews', {
        reviews: rows('Review', { theme: theme(), ...review }, { add: 'Add review', addFirst: true, name: 'store', fold: true, least: 3, most: 60, twins: (row) => `${row.store}, ${row.date}` }),
      }, { hint: 'The page shows them with 5 stars and links to the theme’s reviews on Shopify, so use real reviews only. The first three also fill the Theme Setup page when its own are gone.' }),
    },
  },
  'theme-reviews': {
    menu: 'reviews', file: 'theme-reviews', title: 'Theme ratings', about: 'Numbers and reviews in each theme’s tab, on the Themes page and in the menu', page: '/themes',
    count: (file) => `${Object.values(file).reduce((sum, item) => sum + (item?.total ?? 0), 0)} ratings`,
    load: (file, { themes }) => ({
      themes: themes.map(([id, name]) => {
        const { positive = 0, neutral = 0, negative = 0, items = [] } = file[id] ?? {}
        return { id, name, positive, neutral, negative, items }
      }),
    }),
    check({ themes }) {
      const i = themes.findIndex((item) => (item.positive + item.neutral + item.negative > 0) !== item.items.length > 0)
      if (i < 0) return null
      return themes[i].items.length ? [`Fill in the numbers of ${themes[i].name}.`, `themes.${i}.positive`] : [`Add at least one review of ${themes[i].name}.`, `themes.${i}.items`]
    },
    store: ({ themes }, file) => ({
      ...file,
      ...Object.fromEntries(themes.map(({ id, positive, neutral, negative, items }) => {
        const total = positive + neutral + negative
        const share = (positive / total) * 100
        const percent = positive === total ? 100 : Math.min(99, Math.round(share)) // 100 only when all are positive
        return [id, total ? { percent, total, positive, neutral, negative, items } : file[id] === undefined ? undefined : null]
      })),
    }),
    fields: {
      _themes: card('Themes', {
        themes: rows('Theme', {
          id: keep(),
          name: keep(),
          positive: number('Positive', { third: true }),
          neutral: number('Neutral', { third: true }),
          negative: number('Negative', { third: true }),
          items: rows('Review', review, { add: 'Add review', addFirst: true, name: 'store', fold: true, most: 12, twins: (row) => `${row.store}, ${row.date}` }),
        }, { name: 'name', fold: true, fixed: true }),
      }, { hint: 'The numbers of the theme’s page on the Shopify Theme Store; Themes, Update from Shopify brings them here. All 0 means: no reviews yet.' }),
    },
  },
  videos: {
    menu: 'reviews', file: 'video-testimonials', title: 'Video testimonials', about: 'Customer videos on the home page', page: '/',
    count: (file) => `${file.videos.length} videos`,
    load: (file) => ({
      ...file,
      videos: file.videos.map(({ video, ...item }) => ({
        ...item, source: video?.youtube ? `https://youtu.be/${video.youtube}` : video?.src, poster: video?.poster, portrait: video?.portrait,
      })),
    }),
    store: (values) => ({
      ...values,
      videos: values.videos.map(({ source, poster, portrait, ...item }) => {
        const youtube = source?.match(/^https:\/\/youtu\.be\/([\w-]{11})$/)?.[1]
        return { ...item, video: source && { ...(youtube ? { youtube } : { src: source, poster }), portrait } }
      }),
    }),
    fields: {
      _heading: card('Heading', { eyebrow: text('Small label above the title', { max: 40, half: true }), heading: text('Title', { half: true }), headingAccent: accent(), intro: intro() }),
      _videos: card('Videos', {
        videos: rows('Video', {
          id: auto('name'),
          source: { kind: 'video', label: 'Video', placeholder: 'https://www.youtube.com/watch?v=…', hint: 'A YouTube link, or a file in the public/videos folder: /videos/name.mp4. After you add a new file there, build the site again.' },
          name: text('Who is speaking', { max: 60, half: true }),
          store: text('Store (optional)', { max: 60, half: true, optional: true }),
          url: url('Store link (optional)', { optional: true, half: true }),
          role: text('Role (optional)', { max: 60, half: true, optional: true, placeholder: 'Owner' }),
          theme: theme('Theme (optional)', { optional: true }),
          duration: text('Length (optional)', { max: 8, half: true, optional: true, placeholder: '1:07' }),
          quote: text('Short quote (optional)', { max: 160, optional: true }),
          portrait: yes('Upright phone video'),
          poster: photo('Cover photo', 'poster', { shape: 'is-tall', optional: true, hint: 'Only for a video file. YouTube videos bring their own.' }),
        }, { add: 'Add video', name: 'name', fold: true, least: 1, most: 20 }),
      }),
    },
  },
  'case-studies': {
    menu: 'reviews', file: 'case-studies', title: 'Case studies', about: 'The Case studies page', page: '/case-studies',
    count: (file) => `${file.length} case studies`,
    load: (file) => ({ cases: file }),
    store: ({ cases }) => cases,
    fields: {
      _cases: card('Case studies', {
        cases: rows('Case study', {
          slug: auto('name'),
          img: photo('Photo of the homepage', 'store', { shape: 'is-tall' }),
          name: text('Store name', { max: 60, half: true }),
          url: url('Store link', { half: true }),
          industry: text('Industry', { max: 40, half: true }),
          market: text('Market', { max: 40, half: true, placeholder: 'Peru' }),
          language: text('Language', { max: 40, half: true }),
          theme: theme(),
          intro: area('Introduction', { max: 400 }),
          highlights: lines('What stands out on their homepage', { max: 160, most: 8 }),
        }, { add: 'Add case study', name: 'name', fold: true, least: 1, most: 40, twins: true }),
      }, { hint: 'Only write facts everyone can check. Add results or quotes only when the merchant agrees.' }),
    },
  },

  // ── Pages
  home: {
    menu: 'pages', file: 'site', title: 'Home page', about: 'Texts of the home page sections', page: '/',
    fields: {
      hero: group('Top of the page', { title: text('Title', { half: true }), titleAccent: accent(), text: intro(), rating: text('Positive ratings', { max: 10, half: true, placeholder: '98%+' }) }),
      whyUs: group('A theme for every ambition', {
        ...heading(), text: intro(),
        items: rows('Card', { tag: text('Small label', { max: 30, half: true }), title: text('Title', { max: 40, half: true }), text: area('Text', { max: 200, area: 2 }) }, { fixed: true, twins: true }),
      }),
      storeSetup: group('Store setup and design', heading({ titleAccent: accent(), titleEnd: text('End of the title', { half: true }), text: area('Text', { max: 800 }) })),
      services: group('What we do', heading({
        titleAccent: accent(), text: intro(),
        items: rows('Service', { label: text('Name', { max: 60, half: true }), to: page() }, { add: 'Add service', name: 'label', twins: true, least: 1, most: 9 }),
      }), { hint: 'Also on the Services page.' }),
      mission: group('Our mission and numbers', heading({
        titleAccent: accent(), text: intro(),
        stats: rows('Number', {
          value: { kind: 'count', label: 'Number', half: true, hint: 'Leave empty to count the presets of all themes.' },
          suffix: text('After the number (optional)', { max: 4, half: true, optional: true, placeholder: '+' }),
          label: text('Name', { max: 40, half: true }), note: text('Note', { half: true }), icon: keep(),
        }, { name: 'label', fixed: true, twins: true }),
      }), { hint: 'Also on the About page.' }),
      portfolio: group('Discover our themes', { ...heading(), text: intro() }),
      showcase: group('Stores', heading({ titleAccent: accent(), titleEnd: text('End of the title', { half: true }), text: intro() })),
      contactSection: group('Contact us', { ...heading(), text: intro() }, { hint: 'Also on other pages.' }),
    },
  },
  'sales-features': {
    menu: 'pages', file: 'sales-features', title: 'Home page: sales features', about: 'The moving feature cards on the home page', page: '/',
    fields: {
      _heading: card('Heading', { eyebrow: text('Small label above the title', { max: 40, half: true }), heading: text('Title', { half: true }), headingAccent: accent(), intro: intro() }),
      _items: card('Cards', {
        items: rows('Card', { id: keep(), wide: keep(), title: text('Title', { max: 60 }), text: area('Text', { max: 200, area: 2 }), link: url('Demo link (optional)', { optional: true }) }, { fixed: true, twins: true, fold: true }),
      }, { hint: 'Each card has its own drawing, so cards cannot be added or moved here.' }),
    },
  },
  about: {
    menu: 'pages', file: 'about', title: 'About us', about: 'Story, values and office', page: '/about',
    fields: {
      hero: group('Top of the page', heading({
        titleAccent: accent(), text: intro({ hint: 'Google shows this text too.' }),
        primary: group('First button', { label: text('Text', { max: 40, half: true }), to: page() }),
        secondary: group('Second button', { label: text('Text', { max: 40, half: true }), to: page() }),
      })),
      story: group('Who we are', heading({
        titleAccent: accent(),
        text: lines('Paragraphs', { max: 1000, area: 8, most: 10, hint: 'Every new line is a paragraph.' }),
        facts: rows('Number', { value: keep(), label: text('Words after the number', { max: 60, hint: 'The numbers are counted by the site. {year} is the year of the newest release.' }) }, { name: 'label', fixed: true }),
      })),
      values: group('What matters to us', heading({ titleAccent: accent(), items: cards('Value', ['Grid3x3', 'Gauge', 'SlidersHorizontal', 'LifeBuoy'], { most: 8 }) })),
      work: group('What we do', heading({
        titleAccent: accent(),
        items: rows('Service', { title: text('Title', { max: 60, half: true }), to: page(), text: area('Text', { max: 200, area: 2 }) }, { add: 'Add service', twins: true, least: 1, most: 8 }),
      })),
      stores: group('Stores', heading({
        titleAccent: accent(), text: intro(), link: group('Button', { label: text('Text', { max: 40, half: true }), to: page() }),
        slugs: rows('Store', { store: { kind: 'store', label: 'Store', hint: 'Type a name and choose a store from the showcase.' } }, { add: 'Add store', name: 'store', one: 'store', twins: true, least: 1, most: 12 }),
      })),
      office: group('Office', heading({ titleAccent: accent(), text: intro(), link: text('Map link text', { max: 40, half: true }) }), { hint: 'The address itself is in Settings.' }),
    },
  },
  affiliate: {
    menu: 'pages', file: 'pages', title: 'Affiliate Program', about: 'Commission, steps and questions', page: '/affiliate', ...partOf('affiliate'),
    fields: {
      _program: card('Program', { commission: number('Commission in %', { min: 1, max: 90 }), termsLink: url('Link to the terms', { half: true }) }, { hint: 'Write {commission} in a text for this number, so it changes everywhere.' }),
      hero: group('Top of the page', { title: text('Title', { half: true }), titleAccent: accent(), titleEnd: text('End of the title', { half: true }), text: intro() }),
      _steps: card('Steps', { steps: steps(3, ['UserPlus', 'Link2', 'CircleDollarSign']) }),
      _audience: card('Who it is for', { audience: cards('Group', ['PenLine', 'Video', 'Code2', 'Megaphone'], { most: 8 }) }),
      _payouts: card('Payout methods', { payouts: rows('Method', { icon: icon('Wallet', 'Banknote', 'FileText'), name: text('Name', { max: 40, half: true }) }, { add: 'Add method', name: 'name', twins: true, least: 1, most: 6 }) }),
      application: group('Application form', {
        title: text('Title'), text: intro(),
        programs: rows('Program', { label: text('Name', { max: 40 }), text: area('Text', { max: 160, area: 2 }) }, { add: 'Add program', name: 'label', twins: true, least: 1, most: 4 }),
        points: lines('Points', { max: 100, most: 6 }),
      }),
      _faq: card('Questions', { faq: faq({ terms: yes('Add a link to the terms after the answer') }) }),
    },
  },
  'buy-more-pay-less': {
    menu: 'pages', file: 'pages', title: 'Buy More Pay Less', about: 'Cashback, rules and questions', page: '/buy-more-pay-less', ...partOf('buyMorePayLess'),
    fields: {
      hero: group('Top of the page', {
        title: text('Title'), titleAccent: accent('Highlighted words, line 1'), titleAccentEnd: accent('Highlighted words, line 2'),
        text: intro({ hint: 'Write {cashback} for the highest cashback, for example “30% cashback”.' }),
      }),
      _tiers: card('Cashback', {
        tiers: rows('Level', { from: number('From license number', { min: 2, max: 100, third: true }), cashback: number('Cashback in %', { min: 1, max: 90, third: true }), label: text('Name', { max: 30, third: true }) }, { add: 'Add level', name: 'label', twins: 'from', least: 1, most: 4, rising: 'from' }),
      }, { hint: 'The calculator uses these numbers. Check the answers under Questions too when you change them.' }),
      _rules: card('Rules', { rules: rows('Rule', { icon: icon('Wallet', 'BadgePercent', 'ShieldCheck'), text: text('Text', { max: 200 }) }, { add: 'Add rule', name: 'text', twins: true, least: 1, most: 6 }) }),
      _audience: card('Who it is for', { audience: cards('Group', ['Globe2', 'Store', 'Users', 'Network', 'Building2'], { most: 8 }) }),
      _steps: card('Steps to claim', { steps: steps(3) }),
      _faq: card('Questions', { faq: faq() }),
    },
  },
  'free-perks': {
    menu: 'pages', file: 'pages', title: 'Free Perks', about: 'The three free perks and days to claim', page: '/free-perks',
    load: ({ claimDays, freePerks }) => ({ claimDays, ...freePerks }),
    store: ({ claimDays, ...freePerks }, file) => ({ ...file, claimDays, freePerks }),
    fields: {
      _days: card('Days to claim', { claimDays: number('Days after the purchase', { min: 1, max: 365 }) }, { hint: 'Used on all pages and in the popup. Write {days} in a text for this number.' }),
      hero: group('Top of the page', { title: text('Title', { half: true }), titleAccent: accent(), text: intro({ hint: DAYS }) }),
      _perks: card('Perks', {
        perks: rows('Perk', {
          id: keep(), icon: keep(), tone: keep(),
          title: text('Title', { max: 60 }), short: text('Short text', { hint: 'In the popup and at the top of the page.' }), text: area('Text', { max: 400 }),
          points: lines('Points', { most: 6 }), note: text('Note', { half: true }), cta: text('Button', { max: 40, half: true }),
        }, { fixed: true, twins: true, fold: true }),
      }),
      _steps: card('Steps to claim', { steps: steps(3) }),
      _faq: card('Questions', { faq: faq() }),
    },
  },
  'theme-setup': {
    menu: 'pages', file: 'pages', title: 'Theme Design & Setup', about: 'Free setup of three pages', page: '/theme-setup-design', ...partOf('themeSetup'),
    fields: {
      hero: group('Top of the page', { title: text('Title', { half: true }), titleAccent: accent(), text: intro({ hint: DAYS }) }),
      _trust: card('Short points', { trust: rows('Point', { icon: icon('BadgeCheck', 'LayoutTemplate', 'Sparkles', 'CalendarClock'), text: text('Text', { max: 60, half: true }) }, { add: 'Add point', name: 'text', twins: true, least: 1, most: 4 }) }),
      _pages: card('Pages we set up', { pages: cards('Page', ['PanelsTopLeft', 'LayoutGrid', 'ShoppingBag', 'FileText'], { least: 4, most: 4 }) }),
      _process: card('How it works', { process: steps(5, ['Package', 'Gift', 'MessagesSquare', 'Paintbrush', 'Rocket']) }),
      _terms: card('Terms', {
        terms: rows('Tab', {
          id: keep(), title: text('Title', { max: 40 }), items: lines('Terms', { max: 400, area: 5, most: 12 }),
          link: group('Link below (optional)', { label: text('Text', { max: 60, half: true }), to: page() }, { optional: true }),
        }, { fixed: true, twins: true }),
      }),
    },
  },
  ...Object.fromEntries([['support', 'Support Policy'], ['refund', 'Refund Policy']].map(([id, title]) => [`${id}-policy`, {
    menu: 'pages', file: 'policies', title, about: 'Rules, sections and date', page: `/${id}-policy`, ...partOf(id),
    fields: {
      _top: card('Top of the page', {
        label: text('Small label above the title', { max: 40, half: true }), updated: date('Last updated', { hint: 'Change it when the rules change.' }),
        title: text('Title', { half: true }), titleAccent: accent(), intro: intro(),
      }),
      _highlights: card('Short points', { highlights: cards('Point', ['FileText', 'LifeBuoy', 'BookOpen', 'Mail', 'Store', 'Eye', 'KeyRound'], { least: 1, most: 3 }) }),
      _sections: card('Sections', {
        sections: rows('Section', {
          id: auto('title'),
          title: text('Title', { max: 80 }),
          text: lines('Paragraphs (optional)', { max: 1500, area: 3, most: 12, optional: true, hint: `Every new line is a paragraph. ${DAYS}` }),
          items: lines('List (optional)', { max: 300, area: 4, most: 20, optional: true }),
          style: select('Marks in the list', [['', 'Plain'], ['yes', 'Green ticks'], ['no', 'Crosses']], { optional: true }),
          note: text('Note (optional)', { max: 400, optional: true }),
          link: group('Link (optional)', { label: text('Text', { max: 60, half: true }), address: address() }, { optional: true }),
        }, { add: 'Add section', fold: true, twins: true, least: 1, most: 20 }),
      }),
    },
  }])),

  // ── Settings
  general: {
    menu: 'settings', file: 'settings', title: 'Contact, announcement and popup', about: 'Phone, email, address, the bar at the top and the offer popup', page: '/',
    fields: {
      contact: group('Contact details', {
        email: { kind: 'email', label: 'Email', half: true, hint: 'All forms and claims go to this address.' },
        phone: { kind: 'phone', label: 'Phone and WhatsApp', half: true, placeholder: '+91 98765 43210', hint: 'Start with the country code.' },
        whatsappMessage: text('First WhatsApp message', { max: 200, hint: 'Already typed for the visitor when the chat opens.' }),
        address: lines('Address', { max: 100, area: 3, most: 5 }),
        mapSearch: text('Address for Google Maps', { max: 200 }),
      }, { hint: 'Used everywhere on the site.' }),
      announcement: group('Announcement at the top', { text: text('Text', { max: 160 }), button: text('Button', { max: 30, half: true }), link: { ...address('Button opens'), as: 'link' } }),
      popup: group('Offer popup', {
        enabled: yes('Show the popup'),
        delaySeconds: number('Opens after (seconds)', { min: 0, max: 600 }),
        label: text('Small label', { max: 40, half: true }),
        title: text('Title', { max: 60, half: true }), titleAccent: accent(),
        button: text('Button', { max: 40, half: true }), themesLink: text('Second link', { max: 40, half: true }),
      }, { hint: 'The perks in it are changed under Pages, Free Perks.' }),
    },
  },
  menu: {
    menu: 'settings', file: 'menu', title: 'Menu', about: 'Links at the top of every page', page: '/',
    fields: {
      _primary: card('Main menu', {
        primary: rows('Link', {
          id: auto('label'),
          label: text('Name', { max: 24, third: true }),
          menu: select('Opens', [['', 'A page'], ['themes', 'Themes menu'], ['services', 'Services menu'], ['resources', 'Resources menu'], ['documents', 'Documents menu']], { optional: true, third: true }),
          href: { ...address('Page'), as: 'href', half: false, third: true, hint: undefined, placeholder: '/contact', when: (row) => !row.menu },
        }, { add: 'Add link', name: 'label', twins: true, least: 1, most: 7 }),
      }, { hint: 'Up to 7. Look at the site on a laptop after you add one: long names need room.' }),
      themes: group('Themes menu', {
        featured: rows('Theme', { theme: theme() }, { add: 'Add theme', name: 'theme', one: 'theme', twins: true, least: 1, most: 6 }),
        banner: group('Showcase banner', { title: text('Title', { max: 60 }), cta: text('Link text', { max: 30, half: true }), to: page() }),
        gallery: group('Moving photos banner', { label: text('Name for screen readers', { half: true }), to: page() }),
      }),
      _services: card('Services menu', {
        services: rows('Service', {
          id: auto('title'), width: keep(720), height: keep(405),
          image: photo('Photo', 'menu', { shape: 'is-wide', hint: 'Cut to 720 × 405.' }),
          title: text('Title', { max: 50, half: true }), to: page(), alt: text('What the photo shows', { max: 120 }),
          extra: group('Extra link below (optional)', { label: text('Text', { max: 30, third: true }), to: page('Opens the page', { half: false, third: true }), badge: text('Badge', { max: 20, third: true }) }, { optional: true }),
        }, { add: 'Add service', twins: true, least: 1, most: 3 }),
      }),
      resources: group('Resources menu', {
        links: rows('Link', { id: auto('label'), icon: icon('cases', 'showcase', 'premium', 'blog', 'news'), label: text('Name', { max: 30, half: true }), text: text('Text', { max: 60, half: true }), to: page() }, { add: 'Add link', name: 'label', twins: true, least: 1, most: 6 }),
      }),
    },
  },
  footer: {
    menu: 'settings', file: 'settings', title: 'Footer', about: 'Links, social media and copyright', page: '/', ...partOf('footer'),
    fields: {
      _texts: card('Texts', { title: text('Small label', { max: 40, half: true }), lead: text('Title', { max: 60, half: true }), text: text('Text', { max: 200 }), copyright: text('Copyright') }),
      _social: card('Social media', {
        social: rows('Network', { label: select('Network', ['Instagram', 'Facebook', 'LinkedIn', 'YouTube'].map((name) => [name, name])), href: url('Link to your page', { half: true, optional: true, blank: '#', hint: 'Empty: the icon is shown but opens nothing.' }) }, { add: 'Add network', name: 'label', twins: true, most: 4 }),
      }),
      _columns: card('Links', {
        columns: rows('Column', {
          split: keep(),
          groups: rows('Group', {
            title: text('Title of the list', { max: 40 }),
            links: rows('Link', { label: text('Name', { max: 40, half: true }), address: address('Opens', { optional: true, blank: '#', hint: undefined, placeholder: '/contact or https://…' }) }, { add: 'Add link', name: 'label', twins: true, least: 1, most: 10 }),
          }, { fixed: true }),
        }, { fixed: true }),
      }, { hint: 'A page of this site (/contact) or a full web address. Empty: the link opens nothing.' }),
    },
  },
}

export const MENUS = {
  reviews: ['Reviews', 'What customers say about your themes.'],
  pages: ['Pages', 'Texts of the pages. Some small headings are part of the design and are not here.'],
  settings: ['Settings', 'Things that are on every page.'],
}
export const docsOf = (menu) => Object.entries(DOCS).filter(([, doc]) => doc.menu === menu)
export const findDoc = (id) => (Object.hasOwn(DOCS, id ?? '') ? DOCS[id] : null)
export const labelOf = (field) => field.label.replace(' (optional)', '')

/** File content → form values: lists become text, `to` and `href` become one address. */
export function toForm(fields, data = {}, withKeys = (rows) => rows) {
  const values = {}
  for (const [key, field] of Object.entries(fields)) {
    const value = data[key]
    if (field.flat) Object.assign(values, toForm(field.fields, data, withKeys))
    else if (field.kind === 'group') values[key] = toForm(field.fields, value, withKeys)
    else if (field.kind === 'rows') values[key] = withKeys((value ?? []).map((item) => toForm(field.fields, field.one ? { [field.one]: item } : item, withKeys)))
    else if (field.kind === 'lines') values[key] = (value ?? []).join('\n')
    else if (field.kind === 'count') values[key] = value === 'auto' ? '' : value
    else if (field.kind === 'day') values[key] = value ? new Date(`${value} UTC`).toISOString().slice(0, 10) : ''
    else if (field.kind === 'address') {
      const link = field.as ? data[field.as] : data.to ?? data.href
      values[key] = link === field.blank ? '' : link
    } else values[key] = value === field.blank ? '' : value
  }
  return values
}
