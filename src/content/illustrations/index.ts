// The artworks on the Illustration page (src/pages/illustration.astro), in the order they appear.
//
// To add a piece: put the image in this folder, import it below, and add an entry to the list.
//   title    the name under the image
//   medium   what it was made in, e.g. 'Clip Studio Paint'
//   year     optional
//   note     optional, a sentence or two under the title
//   span     'half' sits side by side with the next half piece. Leave it out for full width.
//   blend    blends white paper into the site's paper colour (on by default; set false for photos)

import type { ImageMetadata } from 'astro';
import claudia from './claudia.jpg';
import monostatos from './monostatos.jpg';
import monostatosBust from './monostatos-bust.jpg';
import landscapeCastle from './landscape-castle.jpg';
import fieldAndManor from './field-and-manor.jpg';
import lakeAndTower from './lake-and-tower.jpg';
import hoopoe from './hoopoe-in-flight.jpg';
import fiat500 from './fiat-500.jpg';
import studebaker from './studebaker.jpg';
import portraitStudy from './portrait-study.jpg';
import panelStudy from './panel-study.jpg';

export interface Artwork {
  src: ImageMetadata;
  alt: string;
  title: string;
  medium: string;
  year?: number;
  note?: string;
  span?: 'half';
  blend?: boolean;
}

const CSP = 'Clip Studio Paint';

export const ARTWORKS: Artwork[] = [
  {
    src: claudia,
    alt: 'Watercolour study of a young woman in a white bonnet and a long white dress, with a close-up of her face and a stone building behind her.',
    title: 'Claudia',
    medium: CSP,
    note: 'A character study for a young socialite set in the regency period: a face study, a full figure and a loose background on one sheet, with the palette left on the page.',
  },
  {
    src: monostatos,
    alt: 'An old wizard in a tall black hat and ragged black robes, with a long white beard, holding a forked staff in a field of dry golden grass beside a smoking post.',
    title: 'Old Wizard',
    medium: CSP,
    year: 2026,
    note: 'Monostatos, full figure.',
    span: 'half',
  },
  {
    src: monostatosBust,
    alt: 'Close portrait of the old wizard in a black pointed hood, with pale eyes, a weathered face and a long grey beard, on a loose ochre ground.',
    title: 'Old Wizard, portrait',
    medium: CSP,
    year: 2026,
    note: 'Monostatos, a closer look at the face.',
    span: 'half',
  },
  {
    src: landscapeCastle,
    alt: 'Loosely painted landscape of a walled castle with pale towers among bright yellow-green trees, a hillside to the right and a grey sky above.',
    title: 'Castle landscape',
    medium: CSP,
    year: 2026,
  },
  {
    src: fieldAndManor,
    alt: 'Two pale houses and a bare tree on the horizon of a wide brown field under a grey-green sky.',
    title: 'Field and manor',
    medium: CSP,
    year: 2026,
    span: 'half',
  },
  {
    src: lakeAndTower,
    alt: 'A white tower among trees on a small island in a calm lake, with reeds and a sandy shore in the foreground and a stormy sky.',
    title: 'Lake and tower',
    medium: CSP,
    year: 2026,
    span: 'half',
  },
  {
    src: hoopoe,
    alt: 'A hoopoe in flight, wings spread wide in brown and white bands, painted in loose strokes over patches of ochre, olive and grey.',
    title: 'Hoopoe in flight',
    medium: 'Photoshop',
    year: 2026,
    span: 'half',
  },
  {
    src: fiat500,
    alt: "A pink Fiat 500 parked in front of an orange wall and a wooden gate, framed by out-of-focus leaves.",
    title: 'Fiat 500',
    medium: CSP,
    year: 2026,
    note: "A friend's car.",
    span: 'half',
  },
  {
    src: studebaker,
    alt: 'Ink and wash sketch of an open black vintage touring car with spoked wheels, carrying a driver and two passengers in hats.',
    title: 'Studebaker',
    medium: CSP,
    year: 2026,
    note: 'A quick sketch.',
  },
  {
    src: portraitStudy,
    alt: 'Charcoal style portrait of a woman with dark curled hair on a khaki ground, with construction lines still visible.',
    title: 'Portrait study',
    medium: CSP,
    note: 'After the cover of Loomis’ guide to drawing the head and hands, kept close to traditional graphite.',
    span: 'half',
  },
  {
    src: panelStudy,
    alt: 'Six sepia comic panels showing a forest, a girl with long hair, and a small chapel with its doors open.',
    title: 'Panel study',
    medium: CSP,
    note: 'Six panels from a storyboard for a short story I am working on.',
    span: 'half',
  },
];
