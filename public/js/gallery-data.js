// The opener's photos, in order. One of each kind of photo, so the walk-through shows the range.
//
//   textureSrc       the photo (img/)
//   position.x       how far left (-) or right (+) of centre it floats
//   accentColor      its colour chip (and the HEX / RGB / CMYK readout)
//   backgroundColor  the gradient behind it; blob1Color / blob2Color the two soft colour clouds in it
//   label.word       the big word in the corner (the kind of photo); label.pms the SHOT line under it
//   label.color      the overlay's text colour: dark over a light background, light over a dark one
//
// The colours were pulled from each photo. Change them freely; swap a photo by changing textureSrc and its
// colours. Add or remove entries to change how many photos the opener walks through.

const galleryPlaneData = [
  {
    fallbackColor: '#14315f',
    accentColor: '#14315f',
    textureSrc: 'img/street-hot-dog.webp',
    position: { x: -0.9, y: 0 },
    backgroundColor: '#311f33',
    blob1Color: '#7e3f83',
    blob2Color: '#496397',
    label: {
      word: 'city',
      pms: 'Chicago after dark',
      color: '#f4f4f4',
    },
  },
  {
    fallbackColor: '#90583a',
    accentColor: '#90583a',
    textureSrc: 'img/event-worship-room.webp',
    position: { x: 0.8, y: 0 },
    backgroundColor: '#302822',
    blob1Color: '#835d3f',
    blob2Color: '#976c49',
    label: {
      word: 'church',
      pms: 'Worship night',
      color: '#f4f4f4',
    },
  },
  {
    fallbackColor: '#906145',
    accentColor: '#906145',
    textureSrc: 'img/brand-pose.webp',
    position: { x: -0.7, y: 0 },
    backgroundColor: '#e5e6e6',
    blob1Color: '#d1b19f',
    blob2Color: '#b3cfdb',
    label: {
      word: 'headshots',
      pms: 'Brand session',
      color: '#2e2e2e',
    },
  },
  {
    fallbackColor: '#bc4e48',
    accentColor: '#bc4e48',
    textureSrc: 'img/event-carolers.webp',
    position: { x: 1.0, y: 0 },
    backgroundColor: '#2c2725',
    blob1Color: '#835b3f',
    blob2Color: '#975e49',
    label: {
      word: 'events',
      pms: 'Holiday carolers',
      color: '#f4f4f4',
    },
  },
  {
    fallbackColor: '#a4714c',
    accentColor: '#a4714c',
    textureSrc: 'img/portrait-mural-1.webp',
    position: { x: -0.8, y: 0 },
    backgroundColor: '#eae5e1',
    blob1Color: '#d1c59f',
    blob2Color: '#dbc6b3',
    label: {
      word: 'portraits',
      pms: 'Mural wall',
      color: '#2e2e2e',
    },
  },
  {
    fallbackColor: '#f55f44',
    accentColor: '#f55f44',
    textureSrc: 'img/street-graffiti.webp',
    position: { x: 0.9, y: 0 },
    backgroundColor: '#351d24',
    blob1Color: '#916931',
    blob2Color: '#994760',
    label: {
      word: 'street',
      pms: 'Spray in progress',
      color: '#f4f4f4',
    },
  },
  {
    fallbackColor: '#ef4c57',
    accentColor: '#ef4c57',
    textureSrc: 'img/street-festival-hat.webp',
    position: { x: -0.7, y: 0 },
    backgroundColor: '#ede2de',
    blob1Color: '#d1aa9f',
    blob2Color: '#dbb3b5',
    label: {
      word: 'travel',
      pms: 'Festival day',
      color: '#2e2e2e',
    },
  },
  {
    fallbackColor: '#d08f41',
    accentColor: '#d08f41',
    textureSrc: 'img/event-high-five.webp',
    position: { x: 0.8, y: 0 },
    backgroundColor: '#2f2823',
    blob1Color: '#845f3e',
    blob2Color: '#976d49',
    label: {
      word: 'people',
      pms: 'Good energy',
      color: '#f4f4f4',
    },
  },
]

export { galleryPlaneData }
