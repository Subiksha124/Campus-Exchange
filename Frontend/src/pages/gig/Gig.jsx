import React, { useState } from "react";
import "./Gig.scss";
import { Swiper, SwiperSlide } from "swiper/react";
import { Navigation, Pagination } from "swiper/modules";
import { Link, useParams } from "react-router-dom";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useNavigate } from "react-router-dom";
import newRequest from "../../utils/newRequest";
import Reviews from "../../components/reviews/Reviews";

import "swiper/css";
import "swiper/css/navigation";
import "swiper/css/pagination";


function Gig() {
  const { id } = useParams();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const currentUser = JSON.parse(localStorage.getItem("currentUser"));

  const [bookingNotes, setBookingNotes] = useState("");
  const [bookingError, setBookingError] = useState(null);

  const bookMutation = useMutation({
    mutationFn: () =>
      newRequest.post("/orders/book/" + id, {
        notes: bookingNotes,
        paymentMethod: "campus_exchange",
      }),
    onSuccess: () => {
      queryClient.invalidateQueries(["orders"]);
      navigate("/orders");
    },
    onError: (err) => {
      setBookingError(
        err.response?.data?.message ||
          err.response?.data ||
          "Failed to submit booking request."
      );
    },
  });

  const handleBooking = () => {
    if (!currentUser) {
      navigate("/login");
      return;
    }
    setBookingError(null);
    bookMutation.mutate();
  };

  const { isLoading, error, data } = useQuery({
    queryKey: ["gig",id],
    queryFn: () =>
      newRequest.get(`/gigs/single/${id}`).then((res) => {
        return res.data;
      }),
  });

  
  const userId = data?.userId;
  const isOwner=Boolean(currentUser?._id && currentUser?._id === userId);

   const {
    isLoading: isLoadingUser,
    error: errorUser,
    data: dataUser,
  } = useQuery({
    queryKey: ["user",userId],
    queryFn: () =>
      newRequest.get(`/users/${userId}`).then((res) => {
        return res.data;
      }),
    enabled: !!userId,
  });

  return (
   <div className="gig">
      {isLoading ? (
        "loading"
      ) : error ? (
        "Something went wrong!"
      ) : (
        <div className="container">
          <div className="left">
            <span className="breadcrumbs">
              CampusExchange &gt; Services &gt; {data.cat || "General"}
            </span>
            <h1>{data.title}</h1>
            {isLoadingUser ? (
              "loading"
            ) : errorUser ? (
              "Something went wrong!"
            ) : (
              <div className="user">
                <Link to={`/profile/${dataUser._id}`} style={{ display: "flex", alignItems: "center", gap: "10px", textDecoration: "none", color: "inherit" }}>
                  <img
                    className="pp"
                    src={dataUser.img || "/img/noavatar.jpg"}
                    alt=""
                  />
                  <span style={{ fontWeight: 600 }}>{dataUser.username}</span>
                </Link>
                {dataUser.isVerified && (
                  <span
                    style={{
                      display: "inline-flex",
                      alignItems: "center",
                      gap: "3px",
                      backgroundColor: "#e8f8f1",
                      color: "#117a4b",
                      fontSize: "11px",
                      fontWeight: 700,
                      padding: "2px 7px",
                      borderRadius: "12px",
                      border: "1px solid #1dbf73",
                    }}
                    title="Verified Student"
                  >
                    ÃƒÂ¢Ã…â€œÃ¢â‚¬Å“ Verified Student
                  </span>
                )}
                {!isNaN(data.totalStars / data.starNumber) && (
                  <div className="stars">
                    {Array(Math.round(data.totalStars / data.starNumber))
                      .fill()
                      .map((item, i) => (
                        <img src="/img/star.png" alt="" key={i} />
                      ))}
                    <span>{Math.round(data.totalStars / data.starNumber)}</span>
                  </div>
                )}
              </div>
            )}
            <Swiper
              modules={[Navigation, Pagination]}
              navigation
              pagination={{ clickable: true }}

              slidesPerView={1}
              className="slider"
            >
              <SwiperSlide >
              {data.images.map((img) => (
                <img key={img} src={img} alt="" />
              ))}
              </SwiperSlide>
            </Swiper>
            <h2>About This Gig</h2>
            <p>{data.desc}</p>
            {isLoadingUser ? (
              "loading"
            ) : errorUser ? (
              "Something went wrong!"
            ) : (
              <div className="seller">
                <h2>About The Seller</h2>
                <div className="user">
                  <Link to={`/profile/${dataUser._id}`}>
                    <img src={dataUser.img || "/img/noavatar.jpg"} alt="" />
                  </Link>
                  <div className="info">
                    <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
                      <Link to={`/profile/${dataUser._id}`} style={{ textDecoration: "none", color: "inherit", fontWeight: 700, fontSize: "16px" }}>
                        {dataUser.username}
                      </Link>
                      {dataUser.isVerified && (
                        <span
                          style={{
                            display: "inline-flex",
                            alignItems: "center",
                            gap: "3px",
                            backgroundColor: "#e8f8f1",
                            color: "#117a4b",
                            fontSize: "11px",
                            fontWeight: 700,
                            padding: "2px 7px",
                            borderRadius: "12px",
                            border: "1px solid #1dbf73",
                          }}
                        >
                          ÃƒÂ¢Ã…â€œÃ¢â‚¬Å“ Verified Student
                        </span>
                      )}
                    </div>
                    {!isNaN(data.totalStars / data.starNumber) && (
                      <div className="stars">
                        {Array(Math.round(data.totalStars / data.starNumber))
                          .fill()
                          .map((item, i) => (
                            <img src="/img/star.png" alt="" key={i} />
                          ))}
                        <span>
                          {Math.round(data.totalStars / data.starNumber)}
                        </span>
                      </div>
                    )}
                    <Link to={`/profile/${dataUser._id}`} style={{ textDecoration: "none" }}>
                      <button style={{ cursor: "pointer" }}>View Student Profile</button>
                    </Link>
                  </div>
                </div>
                <div className="box">
                  <div className="items">
                    <div className="item">
                      <span className="title">From</span>
                      <span className="desc">{dataUser.country}</span>
                    </div>
                    <div className="item">
                      <span className="title">Member since</span>
                      <span className="desc">Aug 2022</span>
                    </div>
                    <div className="item">
                      <span className="title">Avg. response time</span>
                      <span className="desc">4 hours</span>
                    </div>
                    <div className="item">
                      <span className="title">Last delivery</span>
                      <span className="desc">1 day</span>
                    </div>
                    <div className="item">
                      <span className="title">Languages</span>
                      <span className="desc">English</span>
                    </div>
                  </div>
                  <hr />
                  <p>{dataUser.desc}</p>
                </div>
              </div>
            )}
            <Reviews gigId={id} />
          </div>
          <div className="right">
            <div className="price">
              <h3>{data.shortTitle}</h3>
              <h2>$ {data.price}</h2>
            </div>
            <p>{data.shortDesc}</p>
            <div className="details">
              <div className="item">
                <img src="/img/clock.png" alt="" />
                <span>{data.deliveryTime} Days Delivery</span>
              </div>
              <div className="item">
                <img src="/img/recycle.png" alt="" />
                <span>{data.revisionNumber} Revisions</span>
              </div>
            </div>
            <div className="features">
              {data.features.map((feature) => (
                <div className="item" key={feature}>
                  <img src="/img/greencheck.png" alt="" />
                  <span>{feature}</span>
                </div>
              ))}
            </div>
            
{!isOwner && (
  <textarea
    placeholder="Add booking notes (preferred time, campus spot, or requirements)..."
    value={bookingNotes}
    onChange={(e) => setBookingNotes(e.target.value)}
    rows={3}
    style={{
      width: "100%",
      padding: "10px",
      borderRadius: "6px",
      border: "1px solid #cbd5e1",
      resize: "vertical",
      marginBottom: "10px",
    }}
  />
)}

{bookingError && (
  <div
    style={{
      color: "#991b1b",
      background: "#fee2e2",
      padding: "8px 12px",
      borderRadius: "6px",
      fontSize: "13px",
      marginBottom: "10px",
    }}
  >
    {bookingError}
  </div>
)}

{isOwner ? (
  <button disabled style={{ opacity: 0.6, cursor: "not-allowed" }}>
    Your Service Listing
  </button>
) : (
  <button
    onClick={handleBooking}
    disabled={bookMutation.isPending}
  >
    {bookMutation.isPending
      ? "Sending Request..."
      : "Request Booking (Pay on Campus)"}
  </button>
)}

          </div>
        </div>
      )}
    </div>
  );
}

export default Gig;