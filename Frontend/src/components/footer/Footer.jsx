import React from "react";
import "./Footer.scss";
import { Link } from "react-router-dom";

function Footer() {
  return (
    <div className="footer">
      <div className="container">
        <div className="top">
          <div className="item">
            <h2>Campus Services</h2>
            <Link to="/gigs?cat=tutoring">Peer Tutoring & Exam Prep</Link>
            <Link to="/gigs?cat=coding">Coding & Technical Help</Link>
            <Link to="/gigs?cat=writing">Writing & Proofreading</Link>
            <Link to="/gigs?cat=design">Design, Posters & Media</Link>
            <Link to="/gigs?cat=campus-errands">Campus Moving & Errands</Link>
            <Link to="/gigs?cat=music">Music & Instrument Lessons</Link>
          </div>
          <div className="item">
            <h2>About CampusExchange</h2>
            <span>Student Marketplace Mission</span>
            <span>University Verification Guide</span>
            <span>Safety Guidelines</span>
            <span>Institutional Policies</span>
            <span>Terms of Community Use</span>
          </div>
          <div className="item">
            <h2>Trust & Verification</h2>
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
          <div className="left">
            <h2>🎓 CampusExchange</h2>
            <span>© 2026 CampusExchange — Verified University Student Marketplace.</span>
          </div>
          <div className="right">
            <div className="institutional-notice">
              <small>Notice: University domain verification confirms access to an authorized campus email. It does not independently prove enrollment.</small>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default Footer;