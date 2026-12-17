import { useState } from "react";
import RegistrationForm from "./components/MemberRegistrationForm";
import LoginForm from "./components/LoginForm";
import MemberDashboard from "./components/MemberDashboard";
import ShareApplicationForm from "./components/ShareApplicationForm";
import LoanApplicationForm from "./components/LoanApplicationForm";
import "./App.css";

function readMemberSession() {
  try {
    const saved = JSON.parse(sessionStorage.getItem("savings-member-session") || "null");
    const token = sessionStorage.getItem("savings-member-token");
    if (saved && token && Number.isInteger(Number(saved.id)) && saved.role === "MEMBER") return saved;
  } catch {
    // Discard malformed local session data and require a new server login.
  }
  sessionStorage.removeItem("savings-member-session");
  sessionStorage.removeItem("savings-member-token");
  return null;
}

function Header({ member, view, navigate }) {
  return (
    <header className="site-header">
      <a className="brand" href="#home" onClick={(event) => { event.preventDefault(); navigate("home"); }}>
        <img className="brand-logo" src="/pj-soft-logo.png" alt="PJSoftTech logo" />
        <span className="brand-copy">
          <strong>PJSoftTech. Pvt.Ltd</strong>
          <small>Private Members Savings &amp; Loan Group</small>
        </span>
      </a>
      <nav className="main-nav" aria-label="Main navigation">
        <button className={view === "home" ? "nav-link active" : "nav-link"} onClick={() => navigate("home")}>Home</button>
        {member ? (
          <button className={view === "member" ? "nav-link active" : "nav-link"} onClick={() => navigate("member")}>My account</button>
        ) : (
          <button className={view === "register" ? "nav-link active" : "nav-link"} onClick={() => navigate("register")}>Membership</button>
        )}
      </nav>
      {member ? (
        <button className="button button-outline header-action" onClick={() => navigate("member")}>Member portal</button>
      ) : (
        <button className="button button-dark header-action" onClick={() => navigate("login")}>Member sign in</button>
      )}
    </header>
  );
}

function Home({ onRegister, onLogin }) {
  return (
    <main>
      <section className="hero">
        <div className="hero-copy">
          <span className="eyebrow"><span className="status-dot" /> Member-owned. Community-led.</span>
          <h1>Build your future,<br /><em>together.</em></h1>
          <p className="hero-description">
            A trusted place for members to grow savings, apply for shares and access
            responsible loan support.
          </p>
          <div className="hero-actions">
            <button className="button button-gold" onClick={onRegister}>Apply for membership <span aria-hidden="true">↗</span></button>
            <button className="button button-text" onClick={onLogin}>Already a member? Sign in <span aria-hidden="true">→</span></button>
          </div>
          <div className="hero-footnote"><span aria-hidden="true">✦</span> Your application is reviewed by our membership team.</div>
        </div>
        <div className="hero-art" aria-label="Savings and member support illustration">
          <div className="art-glow" />
          <div className="art-orbit orbit-one" />
          <div className="art-orbit orbit-two" />
          <div className="art-card">
            <div className="art-card-top"><span className="art-icon">P</span><span className="art-dots">•••</span></div>
            <div className="art-label">MEMBER SAVINGS</div>
            <div className="art-balance">Growing, together</div>
            <div className="art-card-bottom"><span>COMMUNITY FIRST</span><span>✦ ✦ ✦</span></div>
          </div>
          <div className="art-note note-top"><span className="note-icon">↗</span><span><strong>Save with purpose</strong><small>Steady progress, shared goals</small></span></div>
          <div className="art-note note-bottom"><span className="note-icon note-icon-light">✓</span><span><strong>Member support</strong><small>People before paperwork</small></span></div>
          <span className="art-star star-one">✦</span><span className="art-star star-two">✧</span>
        </div>
      </section>

      <section className="trust-strip" aria-label="Member services">
        <div><span className="trust-number">01</span><span><strong>Membership</strong><small>Join our savings community</small></span></div>
        <div><span className="trust-number">02</span><span><strong>Share applications</strong><small>Participate in member capital</small></span></div>
        <div><span className="trust-number">03</span><span><strong>Loan support</strong><small>Apply for responsible assistance</small></span></div>
      </section>

      <section className="intro-section">
        <div>
          <span className="eyebrow eyebrow-light">A simpler way to manage your membership</span>
          <h2>Financial progress<br />starts with <em>community.</em></h2>
        </div>
        <p>Register once, then use your member account to submit share and loan applications. The admin team reviews each request and keeps your records in one place.</p>
      </section>

      <section className="service-grid" aria-label="Member services">
        <article className="service-card">
          <span className="service-index">01 / JOIN</span>
          <span className="service-icon">◎</span>
          <h3>Become a member</h3>
          <p>Submit your details for membership. Your request is recorded for the admin team to review.</p>
          <button className="service-link" onClick={onRegister}>Start registration <span aria-hidden="true">↗</span></button>
        </article>
        <article className="service-card">
          <span className="service-index">02 / SHARES</span>
          <span className="service-icon">◈</span>
          <h3>Apply for shares</h3>
          <p>Send a share application linked to your member record for review by the group.</p>
          <button className="service-link" onClick={onLogin}>Member sign in <span aria-hidden="true">↗</span></button>
        </article>
        <article className="service-card">
          <span className="service-index">03 / LOANS</span>
          <span className="service-icon">↗</span>
          <h3>Request a loan</h3>
          <p>Check your current eligibility and submit a loan request with two member guarantors.</p>
          <button className="service-link" onClick={onLogin}>Member sign in <span aria-hidden="true">↗</span></button>
        </article>
      </section>
    </main>
  );
}

function App() {
  const [member, setMember] = useState(readMemberSession);
  const [view, setView] = useState(() => (readMemberSession() ? "member" : "home"));
  const [registrationNotice, setRegistrationNotice] = useState("");

  const navigate = (nextView) => {
    if (["member", "shares", "loan"].includes(nextView) && !member) {
      setView("login");
      return;
    }
    setView(nextView);
  };

  const handleLogin = (loggedInMember) => {
    sessionStorage.setItem("savings-member-session", JSON.stringify(loggedInMember));
    setMember(loggedInMember);
    setRegistrationNotice("");
    setView("member");
  };

  const handleLogout = () => {
    sessionStorage.removeItem("savings-member-session");
    sessionStorage.removeItem("savings-member-token");
    setMember(null);
    setView("home");
  };

  const handleRegistration = (result) => {
    setRegistrationNotice(`Your registration was received. Your member number is ${result.memberId}. Sign in with your mobile number and the password you created.`);
    setView("login");
  };

  return (
    <div className="app-shell">
      <Header member={member} view={view} navigate={navigate} />
      {view === "home" && <Home onRegister={() => navigate("register")} onLogin={() => navigate("login")} />}
      {view === "register" && <RegistrationForm onSuccess={handleRegistration} onCancel={() => navigate("home")} />}
      {view === "login" && (
        <LoginForm
          notice={registrationNotice}
          onLogin={handleLogin}
          onRegister={() => { setRegistrationNotice(""); navigate("register"); }}
          onCancel={() => navigate("home")}
        />
      )}
      {view === "member" && member && (
        <MemberDashboard
          member={member}
          onApplyShares={() => navigate("shares")}
          onApplyLoan={() => navigate("loan")}
          onLogout={handleLogout}
        />
      )}
      {view === "shares" && member && (
        <ShareApplicationForm
          member={member}
          onBack={() => navigate("member")}
          onSuccess={() => navigate("member")}
        />
      )}
      {view === "loan" && member && (
        <LoanApplicationForm
          member={member}
          onBack={() => navigate("member")}
          onSuccess={() => navigate("member")}
        />
      )}
      <footer className="site-footer">
        <div><strong>PJSoftTech</strong><span>Private Members Savings &amp; Loan Group</span></div>
        <p>Member applications are subject to review and approval by the group.</p>
      </footer>
    </div>
  );
}

export default App;
