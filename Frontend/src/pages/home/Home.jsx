import React from "react";
import Featured from "../../components/featured/Featured";
import TrustedBy from "../../components/trustedBy/TrustedBy";
import Slide from "../../components/slide/Slide";
import CatCard from "../../components/catCard/CatCard";
import { cards, projects } from "../../data";
import ProjectCard from "../../components/projectCard/ProjectCard";
import "swiper/css";
import "swiper/css/navigation";
import "./Home.scss";
import { Link } from "react-router-dom";

const Home = () => {
  return (
    <div className="home">
      <Featured />
      <TrustedBy />

      {/* Services Categories Section */}
      <section className="home-section">
        <div className="container">
          <div className="section-title-wrap">
            <span className="section-kicker">Academic &amp; Campus Categories</span>
            <h2>Explore Student Services</h2>
            <p>Connect with peers offering tutoring, technical help, coursework assistance, and campus support.</p>
          </div>
        </div>

        <Slide navigation loop spaceBetween={20} slidesPerView={4}>
          {cards.map((card) => (
            <CatCard key={card.id} card={card} />
          ))}
        </Slide>
      </section>

      {/* Why CampusExchange Section */}
      <section className="features-section">
        <div className="container">
          <div className="features-content">
            <div className="features-text">
              <span className="section-kicker">Built for Students</span>
              <h2>Why Students Trust CampusExchange</h2>
              <p className="features-intro">
                A dedicated peer-to-peer ecosystem designed to make university collaboration safe, verifiable, and mutually beneficial.
              </p>

              <div className="pillar-list">
                <div className="pillar-item">
                  <div className="pillar-icon">🎓</div>
                  <div className="pillar-details">
                    <h3>Verified University Credentials</h3>
                    <p>Registration and logins are strictly verified through official institutional email addresses (.edu, .ac.in) via OTP.</p>
                  </div>
                </div>

                <div className="pillar-item">
                  <div className="pillar-icon">📍</div>
                  <div className="pillar-details">
                    <h3>On-Campus &amp; Remote Flexibility</h3>
                    <p>Meet in the university library for exam prep, get in-person dorm moving help, or collaborate online via code review.</p>
                  </div>
                </div>

                <div className="pillar-item">
                  <div className="pillar-icon">🛡️</div>
                  <div className="pillar-details">
                    <h3>Controlled Order Acceptance</h3>
                    <p>Service providers review and explicitly accept or decline booking requests before any commitment or payment.</p>
                  </div>
                </div>
              </div>
            </div>

            <div className="features-card-wrap">
              <div className="campus-highlight-card">
                <div className="card-badge">Campus Creator</div>
                <h3>Offer Your Skills On Campus</h3>
                <p>
                  Earn on your own academic schedule, build a portfolio of peer reviews, and gain real-world experience for campus placement interviews.
                </p>
                <Link to="/register">
                  <button className="highlight-cta">Get Started Free</button>
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Peer Highlights & Student Portfolios */}
      <section className="home-section">
        <div className="container">
          <div className="section-title-wrap">
            <span className="section-kicker">Student Spotlights</span>
            <h2>Recent Campus Peer Projects</h2>
            <p>Browse successful tutoring sessions, software mentorships, and creative projects completed by fellow students.</p>
          </div>
        </div>

        <Slide navigation loop spaceBetween={20} slidesPerView={4}>
          {projects.map((project) => (
            <ProjectCard key={project.id} project={project} />
          ))}
        </Slide>
      </section>
    </div>
  );
};

export default Home;