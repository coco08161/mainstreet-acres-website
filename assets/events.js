/* Mainstreet Acres — events calendar
   To add an event, copy one block below and change it. Past events hide on their own.
   category: "music" (Live music & concerts), "festival" (Seasonal festivals),
             "family" (Family experiences), "special" (Special events)
   start / end: date and time with the Miami offset (-05:00 in winter, -04:00 in summer)
   featured: true puts it in the big "Featured" box on the Events page (the first upcoming one wins)
   tickets: the Eventbrite (or other) link; leave it out to show "Call for details" */
window.MSA_EVENTS = [
  {
    id: "nye-2026",
    title: "New Year's Eve with Willy Chirino",
    category: "music",
    featured: true,
    start: "2026-12-31T20:00:00-05:00",
    end: "2027-01-01T02:00:00-05:00",
    image: "assets/img/willy-chirino.jpg",
    imageAlt: "Willy Chirino in concert, Fiesta de Año Nuevo, December 31",
    summary: "Say goodbye to 2026 and welcome 2027 with a night of music, dancing and tradition: a spectacular Willy Chirino concert, then our DJ keeps the party going until 2:00 AM.",
    tickets: "https://www.eventbrite.com/e/recibe-el-ano-nuevo-con-willy-chirino-en-concierto-en-mainstreet-acres-tickets-1997054311204"
  },
  {
    id: "weekend-market",
    recurring: true,
    title: "The Farmers Market at Mainstreet Acres",
    category: "family",
    when: "Every Saturday & Sunday, 10 AM – 3 PM",
    summary: "Local produce, fresh baked goods, artisan vendors, food and family fun.",
    link: "market.html"
  }
];
