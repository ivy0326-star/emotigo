import Link from "next/link";

export function SiteFooter() {
  return (
    <footer className="site-footer">
      <div className="site-footer-inner">
        <div>
          <p className="footer-brand">EmotiGo</p>
          <p className="footer-copy">Turn emotional friction into a starting move.</p>
        </div>
        <div className="footer-links">
          <Link href="/experience">Experience</Link>
          <Link href="/me">My state</Link>
          <Link href="/about">About</Link>
        </div>
      </div>
    </footer>
  );
}
