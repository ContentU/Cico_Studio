import Link from "next/link";
import { coverProps } from "../../lib/media";

// Show only published articles, never editorial placeholders presented as articles.
export default function BlogSection({ posts, category }) {
  const items = posts;
  if (!items.length) return null;
  return (
    <section className="blog">
      <div className="blog-container">
        <div className="section-head">
          <span className="section-label">Approfondimenti dal Blog</span>
          <h2 className="section-title">Per saperne di più</h2>
        </div>
        <div className="blog-grid">
          {items.map((post, i) => {
            const cover = coverProps(post.image, i, ["22", "55"], 2);
            const inner = (
              <>
                <div className={`b-media ${cover.className}`} style={cover.style} />
                <div className="b-meta">{post.cat || category}</div>
                <h3>{post.title}</h3>
                <p>{post.excerpt}</p>
                <span className="btn-tertiary">
                  Leggi l&apos;articolo <span className="arrow">→</span>
                </span>
              </>
            );
            return post.slug ? (
              <Link href={`/blog/${post.slug}`} className="b-card" key={post.slug}>
                {inner}
              </Link>
            ) : (
              <div className="b-card" key={post.title}>
                {inner}
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
