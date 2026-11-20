import React, { useEffect, useRef, useState } from "react";
import "./Gigs.scss";
import GigCard from "../../components/gigCard/GigCard";
import { useQuery } from "@tanstack/react-query";
import newRequest from "../../utils/newRequest";
import { useLocation } from "react-router-dom";

function Gigs() {
  const [sort, setSort] = useState("createdAt");
  const [open, setOpen] = useState(false);
  const [campusFilter, setCampusFilter] = useState("");
  const [deliveryTypeFilter, setDeliveryTypeFilter] = useState("");
  const minRef = useRef();
  const maxRef = useRef();

  const { search } = useLocation();

  const queryParams = new URLSearchParams(search);
  const cat = queryParams.get("cat");
  const searchWord = queryParams.get("search");

  const buildQuery = () => {
    const params = new URLSearchParams(search);
    if (minRef.current?.value) params.set("min", minRef.current.value);
    if (maxRef.current?.value) params.set("max", maxRef.current.value);
    if (campusFilter) params.set("campus", campusFilter);
    if (deliveryTypeFilter) params.set("deliveryType", deliveryTypeFilter);
    params.set("sort", sort);
    return `/gigs?${params.toString()}`;
  };

  const { isLoading, error, data, refetch } = useQuery({
    queryKey: ["gigs", search, sort, campusFilter, deliveryTypeFilter],
    queryFn: () => newRequest.get(buildQuery()).then((res) => res.data),
  });

  const reSort = (type) => {
    setSort(type);
    setOpen(false);
  };

  const apply = () => {
    refetch();
  };

  const categoryTitles = {
    tutoring: "Tutoring & Academic Help",
    coding: "Coding & Tech Support",
    writing: "Writing & Proofreading",
    design: "Design & Creative Media",
    "campus-errands": "Campus Errands & Moving",
    music: "Music & Performance",
    other: "Other Campus Services",
  };

  const pageTitle = cat
    ? categoryTitles[cat] || cat
    : searchWord
    ? `Services matching "${searchWord}"`
    : "Explore Campus Services";

  return (
    <div className="gigs">
      <div className="container">
        <span className="breadcrumbs">CampusExchange &gt; Services</span>
        <h1>{pageTitle}</h1>
        <p>
          Verified student-to-student services across universities and departments
        </p>

        {/* Filter controls */}
        <div className="menu" style={{ flexWrap: "wrap", gap: "14px" }}>
          <div className="left" style={{ flexWrap: "wrap", gap: "10px" }}>
            <span>Budget</span>
            <input ref={minRef} type="number" placeholder="min $" style={{ width: "70px" }} />
            <input ref={maxRef} type="number" placeholder="max $" style={{ width: "70px" }} />

            <span>Campus</span>
            <input
              type="text"
              placeholder="e.g. Stanford"
              value={campusFilter}
              onChange={(e) => setCampusFilter(e.target.value)}
              style={{ width: "120px" }}
            />

            <span>Delivery</span>
            <select
              value={deliveryTypeFilter}
              onChange={(e) => setDeliveryTypeFilter(e.target.value)}
              style={{ padding: "6px 10px", borderRadius: "5px", border: "1px solid #ccc", outline: "none" }}
            >
              <option value="">All Modes</option>
              <option value="online">Online / Remote</option>
              <option value="in-person">In-Person</option>
              <option value="both">Both</option>
            </select>

            <button onClick={apply}>Filter</button>
          </div>

          <div className="right">
            <span className="sortBy">Sort by</span>
            <span className="sortType">
              {sort === "sales" ? "Best Selling" : "Newest"}
            </span>
            <img src="/img/down.png" alt="" onClick={() => setOpen(!open)} />
            {open && (
              <div className="rightMenu">
                {sort === "sales" ? (
                  <span onClick={() => reSort("createdAt")}>Newest</span>
                ) : (
                  <span onClick={() => reSort("sales")}>Best Selling</span>
                )}
              </div>
            )}
          </div>
        </div>

        <div className="cards">
          {isLoading ? (
            <p style={{ padding: "20px" }}>Loading services...</p>
          ) : error ? (
            <p style={{ padding: "20px", color: "red" }}>Could not load services.</p>
          ) : data?.length === 0 ? (
            <p style={{ padding: "20px", color: "#666" }}>
              No campus services found matching your criteria.
            </p>
          ) : (
            data?.map((gig) => <GigCard key={gig._id} item={gig} />)
          )}
        </div>
      </div>
    </div>
  );
}

export default Gigs;