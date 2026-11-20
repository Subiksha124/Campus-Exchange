import TrustedBy from "../../components/trustedBy/TrustedBy";
import React from "react";
import Featured from "../../components/featured/Featured";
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

      {/* Popular campus categories carousel */}
      <div className="section-header-home">
        <div className="container">
          <h2>Browse Services by Academic Field</h2>
          <p>Find trusted help from peers in your university or neighboring campuses</p>
        </div>
      </div>

      <Slide navigation loop spaceBetween={20} slidesPerView={4}>
        {cards.map((card) => (
          <CatCard key={card.id} card={card} />
        ))}
      </Slide>

      {/* Value pillars section */}
      <div className="features">
        <div className="container">
          <div className="item">
            <h1>Why university students choose CampusExchange</h1>

            <div className="title">
              <img src="/img/check.png" alt="" />
              Strict University Email Verification
            </div>
            <p>
              Only students with verified institutional email domains (.edu, .ac.in) can publish services and transact safely.
            </p>

            <div className="title">
              <img src="/img/check.png" alt="" />
              In-Person &amp; Remote Flexibility
            </div>
            <p>
              Coordinate tutoring in the university library, dorm moving help across campus, or remote project debugging.
            </p>

            <div className="title">
              <img src="/img/check.png" alt="" />
              Direct Student-to-Student Communication
            </div>
            <p>
              Direct chat and transparent order lifecycle: requests must be explicitly accepted by the service provider before work starts.
            </p>
          </div>

          <div className="item feature-graphic">
            <div className="campus-badge-box">
              <div className="badge-icon">ðŸŽ“</div>
              <h3>Empowering Student Freelancers</h3>
              <p>Monetize your academic strengths, earn on your own schedule, and build real project credentials for placement interviews.</p>
              <Link to="/register">
                <button className="cta-btn">Join CampusExchange</button>
              </Link>
            </div>
          </div>
        </div>
      </div>

      {/* Featured peer projects */}
      <div className="section-header-home">
        <div className="container">
          <h2>Peer Highlights &amp; Student Portfolios</h2>
          <p>Real coursework tutoring, software mentoring, and creative projects completed by fellow students</p>
        </div>
      </div>

      <Slide navigation loop spaceBetween={20} slidesPerView={4}>
        {projects.map((project) => (
          <ProjectCard key={project.id} project={project} />
        ))}
      </Slide>
    </div>
  );
};

export default Home;