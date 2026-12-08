import Navbar from "@/components/Navbar";
import PageIntro from "@/components/PageIntro";
import Footer from "@/components/Footer";
import { getPublishedNews } from "@/lib/cms";
import { findImage } from "@/lib/serverImages";

export const metadata = {
  title: "News — Central Interior Business Accelerator",
  description: "News, announcements, and success stories from the Central Interior Business Accelerator.",
};

export default async function NewsPage() {
  const NEWS = await getPublishedNews();

  return (
    <>
      <Navbar />
      <main className="site-page site-page--news">
        <PageIntro label="News" title="What’s happening." note="From the Central Interior">
          Announcements, press releases, and success stories from across the Central Interior.
        </PageIntro>

        <section className="section">
          <div className="container news-list">
            {NEWS.map((n, i) => (
              <a
                href={`/news/${n.slug}`}
                className={`news-row${i === 0 ? " news-row--lead" : ""}`}
                key={n.slug}
              >
                <div className="news-row__media">
                  <img src={(n.base && findImage(n.base)) || n.image || n.fallback} alt="" loading={i === 0 ? "eager" : "lazy"} />
                </div>
                <div className="news-row__body">
                  <div className="news-meta">
                    <span className="news-meta__avatar" aria-hidden="true">
                      {n.author.slice(0, 1)}
                    </span>
                    <span>
                      {n.author} · {n.date} · {n.readTime}
                    </span>
                  </div>
                  <h2>{n.title}</h2>
                  <p>{n.text}</p>
                  <div className="news-row__foot">
                    <span>{n.views} views</span>
                    <span className="news-likes">
                      {n.likes > 0 ? n.likes : ""}{" "}
                      <span aria-hidden="true">{n.likes > 0 ? "♥" : "♡"}</span>
                    </span>
                  </div>
                </div>
              </a>
            ))}
          </div>
        </section>
      </main>
      <Footer />
    </>
  );
}
