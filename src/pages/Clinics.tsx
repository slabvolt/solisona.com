import { INTEREST_ISSUE, X_PROFILE } from "../config";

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

      <section className="section">
        <div className="wrap">
          <div className="clinic-grid">
            <div className="glass clinic-card">
              <h2>Get in touch</h2>
              <p className="muted">
                This site has no contact form and no published email address. Open a GitHub issue on
                the hardware repository, or write to Stefan Norval on X.
              </p>
              <div className="cta-row">
                <a className="btn btn-primary" href={INTEREST_ISSUE}>
                  Register interest on GitHub
                </a>
                <a className="btn btn-ghost" href={X_PROFILE}>
                  Write to @j4mj4r on X
                </a>
              </div>
            </div>
            <div className="glass clinic-card">
              <h2>Scope and regulation</h2>
              <p className="muted" style={{ marginBottom: 0 }}>
                Solisona is an open-source research project at pre-bench stage. It is not a
                certified or SAHPRA-registered medical device. Any future clinical deployment
                requires formal regulatory and ISO 13485 compliance.
              </p>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
