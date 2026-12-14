export const site = {
  name: "[Owner: business name]",
};

export const nav = {
  about: "About astrology",
  meet: "Meet Trinity",
  readings: "Reading types",
};

export const pages = {
  home: {
    tab: "Home",
    title: "[Owner: a short line about the practice]",
    paragraphs: [
      "[Owner: who you read for, in two or three sentences. This is the first thing a visitor reads.]",
      "[Owner: where readings happen, and whether you also meet over Zoom.]",
      "[Owner: how someone should begin. The path is Reading types, then the form, then the required card deposit.]",
    ],
  },
  aboutAstrology: {
    tab: "About astrology",
    title: "[Owner: title for the astrology page]",
    paragraphs: [
      "[Owner: what kind of astrology you practice.]",
      "[Owner: what a session feels like. Leave prices off this page.]",
      "[Owner: what you want someone to bring, or what they can leave knowing.]",
    ],
  },
  meetTrinity: {
    tab: "Meet Trinity",
    title: "[Owner: title for Trinity’s page]",
    paragraphs: [
      "[Owner: a short biography, in Trinity’s voice.]",
      "[Owner: training, years of practice, or the questions she likes to sit with.]",
      "[Owner: a personal note. Keep it to one paragraph.]",
    ],
  },
};

// Slugs stay in step with server/validate.js. type-3 asks for a second chart.
export const readings = [
  {
    slug: "type-1",
    name: "Reading type 1",
    duration: "[Owner: length]",
    price: "[Owner: price]",
    needsPartner: false,
    description:
      "[Owner: what this reading covers, and what the visitor leaves with.]",
  },
  {
    slug: "type-2",
    name: "Reading type 2",
    duration: "[Owner: length]",
    price: "[Owner: price]",
    needsPartner: false,
    description:
      "[Owner: what this reading covers. Say how it differs from the first.]",
  },
  {
    slug: "type-3",
    name: "Reading type 3",
    duration: "[Owner: length]",
    price: "[Owner: price]",
    needsPartner: true,
    description:
      "[Owner: this reading asks for a second person’s birth details. Say who it is for.]",
  },
];

export const meetings = [
  { value: "zoom", label: "Zoom" },
  { value: "in-person", label: "In person" },
];

export const formCopy = {
  tab: "Request a reading",
  heading:
    "[Owner: a line about what happens after this form. The next step is the required card deposit, and the reading is not booked until that deposit is paid.]",
};

export const depositCopy = {
  tab: "Deposit",
  heading: "[Owner: this step is the required card deposit.]",
  body: "[Owner: paste the Stripe card Payment Link into STRIPE_DEPOSIT_LINK. Write the deposit amount in place of the line below. A reading is not booked until that card deposit is paid.]",
  amount: "[Owner: deposit amount]",
  unavailable: "The card link is not connected yet.",
  button: "Pay deposit by card",
  held: "These details are held as awaiting deposit. The reading is not booked until the card deposit is paid.",
};

export function readingBySlug(slug) {
  return readings.find((reading) => reading.slug === slug) ?? null;
}

export function meetingLabel(value) {
  return meetings.find((meeting) => meeting.value === value)?.label ?? value;
}
