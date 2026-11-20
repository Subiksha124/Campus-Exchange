import React from "react";
import "./Footer.scss";
import { Link } from "react-router-dom";

function Footer() {
  return (
    <footer className="footer">
      <div className="container">
        <div className="top">
          <div className="item">
            <h2>Campus Services</h2>
            <Link to="/gigs?cat=tutoring">Peer Tutoring &amp; Exam Prep</Link>
            <Link to="/gigs?cat=coding">Coding &amp; Technical Help</Link>
            <Link to="/gigs?cat=writing">Writing &amp; Proofreading</Link>
            <Link to="/gigs?cat=design">Design, Posters &amp; Media</Link>
            <Link to="/gigs?cat=campus-errands">Campus Moving &amp; Errands</Link>
            <Link to="/gigs?cat=music">Music &amp; Instrument Lessons</Link>
          </div>
          <div className="item">
            <h2>About CampusExchange</h2>
            <span>Student Marketplace Mission</span>
            <span>University Verification Guide</span>
            <span>Safety &amp; Community Guidelines</span>
            <span>Honor Code &amp; Academic Integrity</span>
            <span>Terms of Use</span>
          </div>
          <div className="item">
            <h2>Trust &amp; Verification</h2>
            <span>Brevo Email OTP Protocol</span>
            <span>Authorized University Domains</span>
            <span>Peer Review Integrity</span>
            <span>Order Protection</span>
          </div>
          <div className="item">
            <h2>Community</h2>
            <span>Campus Ambassador Network</span>
            <span>Student Developer Initiative</span>
            <span>Placement Interview Case Study</span>
            <span>Campus Feedback Forum</span>
          </div>
        </div>

        <hr />

        <div className="bottom">
          <div className="brand-col">
            <div className="brand-title">
              <span className="brand-icon">🎓</span>
              <h2>CampusExchange</h2>
            </div>
            <p className="copyright">
              © 2026 CampusExchange. The student-to-student university services marketplace.
            </p>
          </div>

          <div className="notice-card">
            <span className="notice-tag">Institutional Notice</span>
            <p className="notice-body">
              University domain verification confirms authenticated access to an official institutional email address (.edu / .ac.in). It does not independently prove or guarantee active student enrollment.
            </p>
          </div>
        </div>
      </div>
    </footer>
  );
}

export default Footer;