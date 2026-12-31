import { APP_DEMO_URL, INTEREST_ISSUE, X_PROFILE } from "../config";
import { Link } from "../router";

export function ClinicsPage() {
  return (
    <>
      <section className="page-hero">
        <div className="wrap">
          <p className="section-kicker">South Africa</p>
          <h1>For SA audiologists, clinics, and early supporters</h1>
          <p className="lede">
            South African audiologists, hearing clinics, university audiology departments, and early
            supporters can register interest for pilot feedback, later clinical evaluation
            partnerships once hardware is verified, or letters of support.
          </p>
        </div>
      </section>

      <section className="section section-tight">
        <div className="wrap">
          <div className="clinic-contact">
            <div className="clinic-copy">
              <h2>Get in touch</h2>
              <p className="muted">
                This site has no contact form and no published email address. Open a GitHub issue on
                the hardware repository, or write to Stefan Norval on X.
              </p>
            </div>
            <div className="cta-row">
              <a className="btn btn-primary" href={INTEREST_ISSUE}>
                Register interest on GitHub
              </a>
              <a className="btn btn-ghost" href={X_PROFILE}>
                Write to @j4mj4r on X
              </a>
            </div>
            <div className="safety-notice clinic-reg" role="note">
              <p>
                <strong>Scope and regulation.</strong> Solisona is an open-source research project
                at pre-bench stage. It is not a certified or SAHPRA-registered medical device. Any
                future clinical deployment requires formal regulatory and ISO 13485 compliance.
              </p>
            </div>
          </div>
          <div className="clinic-split">
            <div>
              <h2>Fitting curves for clinic review</h2>
            </div>
            <div>
              <p className="muted">
                The hardware page has a teaching 8-band LR4 WDRC explorer with left and right
                audiograms, soft / speech / loud curves, and the 100 dB SPL default MPO. It is
                not a clinical fitting. The full browser simulator, including Blend 0x0007 and
                Comfort 0x0008, is at app.solisona.com.
              </p>
              <div className="cta-row">
                <Link className="btn btn-ghost" href="/hardware#wdrc">
                  Open the WDRC explorer
                </Link>
                <a className="btn btn-ghost" href={APP_DEMO_URL} target="_blank" rel="noopener noreferrer">
                  Open the full simulator
                </a>
              </div>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
