import React from 'react';
import "./CatCard.scss";
import { Link } from "react-router-dom";

const CatCard = ({ card }) => {
  const targetCategory = card.cat || "tutoring";

  return (
    <Link to={`/gigs?cat=${targetCategory}`} className="link">
      <div className="catCard">
        <div className="card-image-wrapper">
          <img src={card.img} alt={card.title} />
          <div className="overlay-gradient"></div>
        </div>
        <div className="card-content">
          <span className="desc">{card.desc}</span>
          <span className="title">{card.title}</span>
          <span className="explore-tag">Explore &rarr;</span>
        </div>
      </div>
    </Link>
  );
};

export default CatCard;