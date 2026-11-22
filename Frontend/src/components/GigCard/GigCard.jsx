import React from "react";
import "./GigCard.scss";
import { Link } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import newRequest from "../../utils/newRequest";

const GigCard = ({ item }) => {
  const { isLoading, error, data } = useQuery({
    queryKey: [item.userId],
    queryFn: () =>
      newRequest.get(`/users/${item.userId}`).then((res) => {
        return res.data;
      }),
  });

  return (
    <Link to={`/gig/${item._id}`} className="link">
      <div className="gigCard">
        <img src={item.cover || "/img/noavatar.jpg"} alt="" />
        <div className="info">
          {isLoading ? (
            "loading"
          ) : error ? (
            "Student seller"
          ) : (
            <div className="user">
              <img src={data?.img || "/img/noavatar.jpg"} alt="" />
              <span>{data?.username}</span>
              {data?.isVerified && (
                <span
                  style={{
                    fontSize: "11px",
                    color: "#117a4b",
                    background: "#e8f8f1",
                    padding: "1px 6px",
                    borderRadius: "10px",
                    fontWeight: 700,
                  }}
                  title="Verified Student"
                >
                  âœ“ Verified
                </span>
              )}
            </div>
          )}
          <p>{item.title || item.desc}</p>
          {(item.campus || item.deliveryType) && (
            <div style={{ display: "flex", gap: "6px", flexWrap: "wrap", margin: "6px 0", fontSize: "11px" }}>
              {item.campus && (
                <span style={{ background: "#f3f4f6", color: "#374151", padding: "2px 6px", borderRadius: "4px" }}>
                  ðŸ“ {item.campus}
                </span>
              )}
              {item.deliveryType && (
                <span style={{ background: "#eff6ff", color: "#1d4ed8", padding: "2px 6px", borderRadius: "4px", textTransform: "capitalize" }}>
                  {item.deliveryType === "both" ? "Online & In-person" : item.deliveryType}
                </span>
              )}
            </div>
          )}
          <div className="star">
            <img src="/img/star.png" alt="" />
            <span>
              {!isNaN(item.totalStars / item.starNumber) &&
                Math.round(item.totalStars / item.starNumber)}
            </span>
          </div>
        </div>
        <hr />
        <div className="detail">
          <img src="/img/heart.png" alt="" />
          <div className="price">
            <span>STARTING AT</span>
            <h2>$ {item.price}</h2>
          </div>
        </div>
      </div>
    </Link>
  );
};

export default GigCard;