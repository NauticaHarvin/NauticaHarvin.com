// The collections: the row of cards after the intro, and what each card opens. In the same order as the
// opener's photos (js/gallery-data.js), so the site picks up the story where the opener left it.
//
//   id       used in the address (#city) and as the card's key
//   title    the card's label
//   blurb    one line under the title when the collection is open
//   photos   the collection's photos, the first is its cover; each { src, alt }
//
// To add a collection (birds!), add an entry here. To add photos, add them to img/ and list them here.

export const collections = [
  {
    id: 'city',
    title: 'City',
    blurb: 'Chicago after dark, murals and corner stands.',
    photos: [
      { src: 'img/street-hot-dog.webp', alt: 'A hot dog stand glowing at night' },
      { src: 'img/street-mural-artist.webp', alt: 'An artist painting a mural' },
      { src: 'img/street-graffiti.webp', alt: 'An artist spray-painting a graffiti wall' },
    ],
  },
  {
    id: 'church',
    title: 'Church',
    blurb: 'Worship nights and the people who lead them.',
    photos: [
      { src: 'img/event-worship-room.webp', alt: 'A crowd worshipping in a gallery space' },
      { src: 'img/event-worship-leader.webp', alt: 'A hand raised during a worship night' },
      { src: 'img/event-bible.webp', alt: 'A guest reading among a seated audience' },
    ],
  },
  {
    id: 'headshots',
    title: 'Headshots',
    blurb: 'Brand sessions for coaches, therapists and small businesses.',
    photos: [
      { src: 'img/brand-pose.webp', alt: 'A woman in a white blazer, hand at her chin' },
      { src: 'img/brand-arch.webp', alt: 'A woman in a white blazer, arms crossed, in front of a round arched niche' },
      { src: 'img/brand-seated.webp', alt: 'A woman in a white blazer seated in a white armchair beside a brick wall' },
      { src: 'img/brand-green-chair.webp', alt: 'A woman in a white blazer seated on a green chair against a brick wall' },
    ],
  },
  {
    id: 'events',
    title: 'Events',
    blurb: 'Holiday performances and community gatherings.',
    photos: [
      { src: 'img/event-carolers.webp', alt: 'Carolers in Victorian costume performing in a plaza' },
      { src: 'img/event-carolers-kid.webp', alt: 'A child waving at costumed carolers in a park' },
      { src: 'img/event-scrooge.webp', alt: 'Families gathered in a park for a holiday event' },
      { src: 'img/event-gloves.webp', alt: 'White-gloved hands stacked together' },
    ],
  },
  {
    id: 'portraits',
    title: 'Portraits',
    blurb: 'Studio or on location, for professionals and creatives.',
    photos: [
      { src: 'img/portrait-mural-1.webp', alt: 'A man in a white shirt and cap in front of a painted mural' },
      { src: 'img/portrait-mural-2.webp', alt: 'A man tipping his cap in front of a painted mural' },
      { src: 'img/portrait-caroler-1.webp', alt: 'A caroler in a Victorian dress in a city plaza' },
      { src: 'img/portrait-caroler-2.webp', alt: 'A caroler with a red scarf and white gloves' },
    ],
  },
  {
    id: 'street',
    title: 'Street',
    blurb: 'Artists at work and the streets they paint.',
    photos: [
      { src: 'img/street-graffiti.webp', alt: 'An artist spray-painting a graffiti wall' },
      { src: 'img/street-mural-artist.webp', alt: 'An artist painting a mural' },
      { src: 'img/street-festival-reading.webp', alt: 'A man in a red jacket reading a song sheet in a crowd' },
    ],
  },
  {
    id: 'travel',
    title: 'Travel',
    blurb: 'Festivals and cobblestones abroad.',
    photos: [
      { src: 'img/street-festival-hat.webp', alt: 'A man in a top hat with a rosette at a street festival' },
      { src: 'img/street-festival-robe.webp', alt: 'A man in a red and yellow robe on a cobblestone street' },
      { src: 'img/street-festival-reading.webp', alt: 'A man in a red jacket reading a song sheet in a crowd' },
    ],
  },
  {
    id: 'people',
    title: 'People',
    blurb: 'Good company, high fives and real conversations.',
    photos: [
      { src: 'img/event-high-five.webp', alt: 'Two guests high-fiving at a gallery event' },
      { src: 'img/event-conversation.webp', alt: 'Women laughing together at a gallery gathering' },
      { src: 'img/event-interview.webp', alt: 'A creator interviewing a guest with a microphone' },
      { src: 'img/brand-session.webp', alt: 'A woman in a white blazer by a sunlit loft window' },
      { src: 'img/brand-notes.webp', alt: 'A woman in a white blazer with a tablet, across from a client' },
    ],
  },
];
