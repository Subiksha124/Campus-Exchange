import React from "react";
import "./TrustedBy.scss";

const TrustedBy = () => {
  return (
    <div className="trustedBy">
      <div className="container">
        <span className="lead-tag">Participating Campuses &amp; Verified Students:</span>
        <span className="uni-badge">🏛️ University of California</span>
        <span className="uni-badge">🎓 Stanford University</span>
        <span className="uni-badge">🏛️ Georgia Tech</span>
        <span className="uni-badge">🎓 University of Texas</span>
        <span className="uni-badge">🏛️ University of Michigan</span>
      </div>
    </div>
  );
};

export default TrustedBy;