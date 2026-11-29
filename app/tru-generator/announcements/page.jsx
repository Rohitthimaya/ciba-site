import TruShell from "@/components/tru/TruShell";
import { findImage } from "@/lib/serverImages";
import { getGeneratorAnnouncements, mediaPublicUrl } from "@/lib/cms";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Announcements — TRU Generator",
  description: "News and announcements from the TRU Generator.",
};

function imageSrc(path) {
  if (!path) return null;
  if (path.startsWith("http") || path.startsWith("/")) return path;
  return mediaPublicUrl(path);
}

export default async function TruGeneratorAnnouncementsPage() {
  const banner = findImage("images/generator/hero") ?? undefined;
  const items = await getGeneratorAnnouncements();

  return (
    <TruShell
      active="announcements"
      title="Announcements"
      truBar={false}
      banner={banner}
      crumbs={[
        { label: "TRU Home", href: "https://www.tru.ca/home.html" },
        { label: "TRU Generator", href: "/tru-generator" },
        { label: "Announcements" },
      ]}
    >
      <div className="row">
        <div className="columns">
          <p className="gen-announce-lead">
            Updates from the Generator — workshops, deadlines, and what&apos;s next.
          </p>

          {items.length === 0 && (
            <p>No announcements yet. Check back soon.</p>
          )}

          <div className="gen-announce-list">
            {items.map((item) => {
              const src = imageSrc(item.image_path);
              return (
                <article className="gen-announce" key={item.id}>
                  {src && (
                    <figure className="gen-announce__media">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img src={src} alt="" />
                    </figure>
                  )}
                  <div className="gen-announce__body">
                    <h3>{item.title}</h3>
                    {item.created_at && (
                      <p className="gen-announce__date">
                        {new Date(item.created_at).toLocaleDateString("en-CA", {
                          year: "numeric",
                          month: "long",
                          day: "numeric",
                        })}
                      </p>
                    )}
                    {item.body && (
                      <div className="gen-announce__text">
                        {item.body.split(/\n+/).filter(Boolean).map((para, i) => (
                          <p key={i}>{para}</p>
                        ))}
                      </div>
                    )}
                  </div>
                </article>
              );
            })}
          </div>
        </div>
      </div>
    </TruShell>
  );
}
