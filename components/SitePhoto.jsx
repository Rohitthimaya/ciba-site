import Image from "next/image";

const PHOTOS = {
  workshop: ["/images/about.jpg", 2048, 1536, "Entrepreneurs discussing their work around a meeting table", "A small-group workshop with CIBA"],
  talks: ["/images/hero/hero-3.jpeg", 500, 500, "An audience watching a presentation", "Learning together at a CIBA event"],
  programs: ["/images/hero/hero-2.jpeg", 500, 500, "People seated around tables during a talk", "A session with the CIBA community"],
  community: ["/images/hero/hero-1.jpeg", 500, 500, "A group posing behind the CIBA banner", "The CIBA community"],
  networking: ["/images/hero/hero-8.jpeg", 500, 500, "Attendees near a regional innovation networking sign", "Regional innovation networking"],
  campus: ["/images/generator/tru-campus.webp", 1800, 910, "People walking past a building at Thompson Rivers University", "Thompson Rivers University"],
};

export default function SitePhoto({ scene, className = "", priority = false, decorative = false }) {
  const [src, width, height, alt, caption] = PHOTOS[scene];
  const sizes = width === 500 ? "(max-width: 540px) 92vw, 500px" : "(max-width: 760px) 92vw, (max-width: 1440px) 40vw, 575px";

  return (
    <figure className={`site-photo ${className}`} data-scene={scene} data-compact={width === 500 ? "" : undefined}>
      <Image src={src} width={width} height={height} alt={decorative ? "" : alt} sizes={sizes} loading={priority ? "eager" : "lazy"} fetchPriority={priority ? "high" : undefined} />
      {!decorative && <figcaption>{caption}</figcaption>}
    </figure>
  );
}
