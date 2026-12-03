import { useEffect, useState } from "react";
import { apiRequest } from "../services/api";

function money(value) {
  return new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR", maximumFractionDigits: 2 }).format(Number(value) || 0);
}

export default function MemberDashboard({ member, onApplyShares, onApplyLoan, onLogout }) {
  const [data, setData] = useState(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    const memberId = encodeURIComponent(member.id);
    Promise.all([
      apiRequest(`/api/members/${memberId}`),
      apiRequest(`/api/shares?memberId=${memberId}`),
      apiRequest(`/api/loans?memberId=${memberId}`),
    ])
      .then(([profile, shares, loans]) => {
        if (!Array.isArray(shares) || !Array.isArray(loans)) throw new Error("The member record service returned an invalid response.");
        if (active) setData({ profile, shares, loans });
      })
      .catch((loadError) => { if (active) setError(loadError.message); })
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, [member.id]);

  const profile = data?.profile;

  return (
    <main className="member-page">
      <section className="member-welcome">
        <div>
          <span className="eyebrow eyebrow-light">MEMBER PORTAL</span>
          <h1>Hello, <em>{profile?.fullName || member.fullName || "Member"}.</em></h1>
          <p>View your applications and member records in one place.</p>
        </div>
        <button className="button button-outline" onClick={onLogout}>Sign out</button>
      </section>

      {loading && <div className="alert alert-neutral" role="status">Loading your member records…</div>}
      {error && <div className="alert alert-error" role="alert">{error}</div>}
      {data && (
        <>
          <section className="member-summary">
            <div className="summary-card"><span>MEMBER ID</span><strong>{profile.id}</strong></div>
            <div className="summary-card"><span>MEMBERSHIP STATUS</span><strong>{profile.status || "Under review"}</strong></div>
            <div className="summary-card"><span>SHARE RECORDS</span><strong>{data.shares.length}</strong></div>
            <div className="summary-card"><span>LOAN APPLICATIONS</span><strong>{data.loans.length}</strong></div>
          </section>

          <section className="member-actions">
            <article className="action-panel">
              <span className="service-icon">◈</span>
              <div><h2>Apply for shares</h2><p>Send a share application for review. Payment remains pending until verified by the admin team.</p></div>
              <button className="button button-dark" onClick={onApplyShares}>Start share application <span aria-hidden="true">↗</span></button>
            </article>
            <article className="action-panel">
              <span className="service-icon">↗</span>
              <div><h2>Request a loan</h2><p>Check your eligible limit and submit a request with two different member guarantors.</p></div>
              <button className="button button-dark" onClick={onApplyLoan}>Start loan application <span aria-hidden="true">↗</span></button>
            </article>
          </section>

          <section className="records-grid">
            <div className="records-card">
              <div className="records-heading"><div><span className="eyebrow eyebrow-light">YOUR ACCOUNT</span><h2>Share records</h2></div><span className="record-count">{data.shares.length}</span></div>
              {data.shares.length === 0 ? <p className="empty-state">No share records have been added yet.</p> : (
                <div className="record-list">
                  {data.shares.map((share) => (
                    <div className="record-row" key={share.id}>
                      <div><strong>{share.shareType || "Share"}</strong><small>{share.numberOfShares || 0} shares · {share.applicationDate || "Date not available"}</small></div>
                      <div className="record-value"><strong>{money(share.paymentAmount || (share.faceValue * share.numberOfShares))}</strong><small>{share.paymentStatus || share.status || "Pending"}</small></div>
                    </div>
                  ))}
                </div>
              )}
            </div>
            <div className="records-card">
              <div className="records-heading"><div><span className="eyebrow eyebrow-light">YOUR ACCOUNT</span><h2>Loan applications</h2></div><span className="record-count">{data.loans.length}</span></div>
              {data.loans.length === 0 ? <p className="empty-state">No loan applications have been submitted.</p> : (
                <div className="record-list">
                  {data.loans.map((loan) => (
                    <div className="record-row" key={loan.id}>
                      <div><strong>{loan.loanNo || `Application #${loan.id}`}</strong><small>{loan.termMonths || 0} month term · {loan.applicationDate || "Date not available"}</small></div>
                      <div className="record-value"><strong>{money(loan.amount)}</strong><small>{loan.status || "Pending"}</small></div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </section>
        </>
      )}
    </main>
  );
}
