export const EVENT_CONFIG = {
  communityName: 'The Common Bench Vijayawada',
  tagline: 'Build memories, create moments.',
  venue: {
    name: 'Nicoli Pasticceria',
    city: 'Vijayawada',
    fullAddress: 'Nicoli Pasticceria, Vijayawada, Andhra Pradesh',
    mapsUrl: '[MAPS_LINK_PLACEHOLDER]',
    embedMapUrl:
      'https://www.google.com/maps?q=Nicoli+Pasticceria+Vijayawada&output=embed',
  },
  contact: {
    phone: '7842575105',
    email: 'thecommonbenchvja@gmail.com',
    instagramHandle: '@thecommonbench_vijayawada',
    instagramUrl: '[INSTAGRAM_URL_PLACEHOLDER]',
  },
  form: {
    viewUrl:
      'https://docs.google.com/forms/d/e/1FAIpQLSe79eTzq7HUe2WkLmOMiu23_lpjwV7zgnt9933ez4RjT79P_w/viewform?usp=header',
    embedUrl:
      'https://docs.google.com/forms/d/e/1FAIpQLSe79eTzq7HUe2WkLmOMiu23_lpjwV7zgnt9933ez4RjT79P_w/viewform?embedded=true',
  },
  ticketRule:
    'After registering, you will receive a confirmation email with your unique Ticket ID. Show this email at the venue counter on the event day to collect your physical ticket.',
  countdownTargetIso: '2026-12-26T14:00:00+05:30',
  events: [
    {
      id: 'tambola',
      day: '26',
      month: 'DEC',
      title: 'Tambola Evening',
      subtitle: 'Classic numbers, silver coins & exciting gifts',
      time: '2:00 PM – 4:00 PM IST',
      venue: 'Nicoli Pasticceria, Vijayawada',
      price: '₹99/-',
      prizes: 'Two Silver Coins & One Exciting Gift',
      tag: 'Games & Prizes',
    },
    {
      id: 'cassette',
      day: '27',
      month: 'DEC',
      title: 'Cassette X Spotify',
      subtitle: 'Gen Z vs 90s — Live Jamming Session featuring Tarab',
      time: '7:30 PM – 9:30 PM IST',
      venue: 'Nicoli Pasticceria, Vijayawada',
      price: '₹249/-',
      tag: 'Live Music',
    },
  ],
  logos: {
    community: '/assets/Common bench logo.png',
    tarab: '/assets/tarab logo.jpeg',
  },
  tarab: {
    intro: 'Tollywood | Bollywood | Live Band — Vijayawada | Guntur | Hyderabad | Bangalore',
    members: [
      {
        name: 'Mohammad Ali',
        role: 'Male Vocalist',
        image: '/assets/Mohammad Ali - Male vocalist.jpeg',
        alt: 'Mohammad Ali - Male Vocalist of Tarab',
      },
      {
        name: 'Mahathi',
        role: 'Female Vocalist',
        image: '/assets/Mahathi - Female vocalist.jpeg',
        alt: 'Mahathi - Female Vocalist of Tarab',
      },
      {
        name: 'Likhith',
        role: 'Guitarist',
        image: '/assets/Likhith - Guitarist.jpeg',
        alt: 'Likhith - Guitarist of Tarab',
      },
    ],
  },
  cassetteTracklist: {
    sideA: {
      label: 'SIDE A — 90s NOSTALGIA',
      accent: 'amber',
      tracks: [
        { no: '01', title: 'Acoustic Warmup & Retro Classics', time: '7:30 PM' },
        { no: '02', title: '90s Bollywood & Indie Sing-Along', time: '7:55 PM' },
        { no: '03', title: 'Unplugged Cassette Favorites', time: '8:20 PM' },
      ],
    },
    sideB: {
      label: 'SIDE B — GEN Z ANTHEMS',
      accent: 'mint',
      tracks: [
        { no: '04', title: 'Viral Indie & Bedroom Pop Mashup', time: '8:45 PM' },
        { no: '05', title: '90s vs Gen Z Crowd Battle', time: '9:05 PM' },
        { no: '06', title: 'Full-Crowd Encore Jam', time: '9:20 PM' },
      ],
    },
  },
  gallery: [
    {
      src: '/assets/IMG_6403.jpg.jpeg',
      caption: 'Live acoustic vibes & community nights',
      alt: 'The Common Bench Vijayawada community event highlight 1',
    },
    {
      src: '/assets/WhatsApp Image 2026-12-15 at 12.41.19 PM.jpeg',
      caption: 'Jamming sessions that bring everyone together',
      alt: 'The Common Bench Vijayawada community event highlight 2',
    },
    {
      src: '/assets/Screenshot_2026-12-04-17-36-55-03_6012fa4d4ddec268fc5c7112cbb265e7.jpg.jpeg',
      caption: 'Unplugged melodies at Nicoli Pasticceria',
      alt: 'The Common Bench Vijayawada community event highlight 3',
    },
  ],
};
