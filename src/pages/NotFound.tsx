import { Link } from "../router";

export function NotFoundPage() {
  return (
    <section className="page-hero not-found">
      <div className="wrap">
        <p className="section-kicker">Missing page</p>
        <h1>That page is not on this site.</h1>
        <p className="lede">
          Use the navigation to open the overview, hardware notes, roadmap, or clinic interest
          page.
        </p>
        <div className="cta-row">
          <Link className="btn btn-primary" href="/">
            Back to home
          </Link>
          <Link className="btn btn-ghost" href="/hardware">
            Hardware
          </Link>
          <Link className="btn btn-ghost" href="/roadmap">
            Roadmap
          </Link>
        </div>
      </div>
    </section>
  );
}
