/*
 * Link data for the TRU Generator page chrome (components/tru/TruShell.jsx).
 * Mirrors the navigation on https://www.tru.ca/generator.html.
 */

/** TRU's "Contact TRU Generator" form (hosted on tru.ca; submissions go to TRU). */
export const GENERATOR_CONTACT_FORM = "https://www.tru.ca/forms/generator/contact/";

/** Section menu under the banner. `key` is matched against TruShell's `active` prop. */
export const SECTION_NAV = [
  { key: "home", label: "TRU Generator", href: "/tru-generator" },
  { key: "events", label: "Events", href: "/tru-generator/events" },
  { key: "announcements", label: "Announcements", href: "/tru-generator/announcements" },
  { key: "programs", label: "Programs", href: "/tru-generator/programs" },
  { key: "contact", label: "Contact Us", href: "/tru-generator/contact" },
  { key: "resources", label: "Resources", href: "/tru-generator/resources" },
];

/** Footer link columns. The first (untitled) list sits under the FIND / YOUR / TRU motto. */
export const FOOTER_MOTTO_LINKS = [
  { label: "Terms & Privacy", href: "https://www.tru.ca/disclaimer" },
  { label: "Emergency Information", href: "https://www.tru.ca/alerts" },
  { label: "Accreditation", href: "https://www.tru.ca/about/accreditation" },
  { label: "TRU Policy", href: "https://www.tru.ca/policy" },
  {
    label: "Accessibility Feedback",
    href: "https://www.tru.ca/contact/accessibility-feedback.html",
  },
];

export const FOOTER_COLUMNS = [
  {
    title: "Information",
    links: [
      { label: "Current Students", href: "https://www.tru.ca/current" },
      { label: "Prospective Students", href: "https://www.tru.ca/future" },
      { label: "TRU Open Learning Students", href: "https://www.tru.ca/distance" },
      { label: "Faculty & Staff", href: "https://www.tru.ca/staff" },
      { label: "Alumni", href: "https://www.tru.ca/alumni" },
      { label: "Donors", href: "https://www.tru.ca/foundation" },
      { label: "Media", href: "https://www.tru.ca/marcom/media/info" },
    ],
  },
  {
    title: "Students",
    links: [
      { label: "Financial Aid", href: "https://www.tru.ca/awards" },
      { label: "Library", href: "https://www.tru.ca/library" },
      { label: "Wolfie's Campus Store", href: "https://thebookstore.tru.ca/" },
      { label: "Student Email", href: "http://mywebmail.mytru.ca/" },
      { label: "Moodle", href: "https://moodle.tru.ca/" },
      { label: "IT Support", href: "https://www.tru.ca/its" },
      { label: "All Student Services", href: "https://tru.ca/current.html" },
    ],
  },
  {
    title: "Community",
    links: [
      { label: "Careers at TRU", href: "https://www.tru.ca/careers" },
      { label: "News & Events", href: "http://inside.tru.ca/" },
      { label: "Parking", href: "https://www.tru.ca/transportation/parking.html" },
      { label: "Conference Centre", href: "https://www.tru.ca/conferencecentre" },
      { label: "Find a space", href: "https://www.tru.ca/about/campuses/roombookings" },
      { label: "Tours", href: "https://www.tru.ca/future/visit" },
      { label: "Campus Map", href: "https://www.tru.ca/map.html" },
    ],
  },
];

export const FOOTER_SOCIALS = [
  { icon: "instagram", label: "TRU Instagram", href: "https://instagram.com/thompsonriversu" },
  { icon: "tiktok", label: "TRU TikTok", href: "https://www.tiktok.com/@thompsonriversu" },
  {
    icon: "youtube",
    label: "TRU YouTube",
    href: "https://www.youtube.com/ThompsonRiversUniversityOfficial",
  },
  { icon: "facebook", label: "TRU Facebook", href: "https://www.facebook.com/thompsonriversu" },
  {
    icon: "linkedin",
    label: "TRU LinkedIn",
    href: "https://ca.linkedin.com/school/thompson-rivers-university/",
  },
  {
    icon: "wolfpack",
    label: "TRU WolfPack Athletics",
    href: "https://www.gowolfpack.ca/",
    className: "social-wolfpack",
  },
];
