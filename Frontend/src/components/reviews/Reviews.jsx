import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import React, {useEffect, useState } from "react";
import { useLocation } from "react-router-dom";
import newRequest from "../../utils/newRequest";
import Review from "../review/Review";
import "./Reviews.scss";

const Reviews = ({ gigId }) => {
  const queryClient = useQueryClient();
  const currentUser = JSON.parse(localStorage.getItem("currentUser"));

  const [desc, setDesc] = useState("");
  const [star, setStar] = useState(5);
  const [feedback, setFeedback] = useState({ success: null, error: null });

  // 1. Fetch reviews for this service
  const { isLoading, error, data } = useQuery({
    queryKey: ["reviews", gigId],
    queryFn: () => newRequest.get(`/reviews/${gigId}`).then((res) => res.data),
  });

  // 2. Check if current user has a completed order for this service
  const currentUserId = currentUser?._id || currentUser?.id;

const { data: userOrders } = useQuery({
  queryKey: ["ordersForReview", gigId, currentUserId],
  queryFn: () => newRequest.get(`/orders`).then((res) => res.data),
  enabled: !!currentUserId,
  refetchOnMount: "always",
});

  const hasCompletedOrder = userOrders?.some(
    (order) => order.gigId === gigId && order.buyerId === currentUser?._id && order.status === "completed"
  );

  const hasAlreadyReviewed = data?.some(
    (review) => review.userId === currentUser?._id
  );

  // 3. Mutation to submit review
  const mutation = useMutation({
    mutationFn: (newReview) => newRequest.post("/reviews", newReview),
    onSuccess: () => {
      queryClient.invalidateQueries(["reviews", gigId]);
      queryClient.invalidateQueries(["gig", gigId]);
      setFeedback({ success: "Thank you! Your verified peer review has been posted.", error: null });
      setDesc("");
      setStar(5);
    },
    onError: (err) => {
      setFeedback({
        success: null,
        error:
          err.response?.data?.message ||
          err.response?.data ||
          "Could not submit review.",
      });
    },
  });

//=======for reviews button====
const { hash } = useLocation();

useEffect(() => {
  if (hash === "#reviews") {
    document.getElementById("reviews")?.scrollIntoView({
    
    behavior: "smooth",
    });
  }
}, [hash]);
//=========----------==========


  const handleSubmit = (e) => {
    e.preventDefault();
    setFeedback({ success: null, error: null });

    if (!desc.trim()) {
      setFeedback({ success: null, error: "Please write a brief review before submitting." });
      return;
    }

    mutation.mutate({ gigId, desc: desc.trim(), star: Number(star) });
  };

  return (
    <div className="reviews" id="reviews">
      <div className="reviews-header">
        <h2>Verified Peer Reviews</h2>
        <span className="reviews-badge">🎓 Authentic Campus Feedback</span>
      </div>

      {feedback.success && (
        <div style={{ background: "#dcfce7", color: "#166534", padding: "10px 14px", borderRadius: "8px", margin: "14px 0", fontSize: "14px" }}>
          {feedback.success}
        </div>
      )}
      {feedback.error && (
        <div style={{ background: "#fee2e2", color: "#991b1b", padding: "10px 14px", borderRadius: "8px", margin: "14px 0", fontSize: "14px" }}>
          {feedback.error}
        </div>
      )}

      {isLoading ? (
        <div style={{ padding: "24px 0", color: "#64748b" }}>Loading verified reviews...</div>
      ) : error ? (
        <div style={{ padding: "24px 0", color: "#ef4444" }}>Could not load reviews.</div>
      ) : data?.length === 0 ? (
        <div style={{ padding: "20px 0", color: "#64748b", fontStyle: "italic" }}>
          No peer reviews yet. Be the first student with a completed order to leave feedback!
        </div>
      ) : (
        data.map((review) => <Review key={review._id} review={review} />)
      )}

      {/* Review Submission Section */}
      <div className="add">
        <h3>Share Your Experience</h3>
        {!currentUser ? (
          <p style={{ color: "#64748b", fontSize: "14px" }}>
            Please log in to submit a review for completed orders.
          </p>
        ) : hasAlreadyReviewed ? (
          <div style={{ background: "#f1f5f9", padding: "12px 16px", borderRadius: "8px", color: "#475569", fontSize: "14px" }}>
            ✓ You have already submitted a review for this service.
          </div>
        ) : !hasCompletedOrder ? (
          <div style={{ background: "#f8fafc", border: "1px dashed #cbd5e1", padding: "14px 18px", borderRadius: "8px", color: "#64748b", fontSize: "13.5px", lineHeight: "1.5" }}>
            🔒 <strong>Verified Reviews Only:</strong> Only students who have booked and completed this service can write a review. Once your order status is marked as <em>Completed</em>, the review form will unlock.
          </div>
        ) : (
          <form className="addForm" onSubmit={handleSubmit}>
            <input
              type="text"
              placeholder="How was the session or deliverable? Share your feedback with other students..."
              value={desc}
              onChange={(e) => setDesc(e.target.value)}
              required
            />
            <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
              <label htmlFor="starSelect" style={{ fontSize: "13px", fontWeight: 600, color: "#475569" }}>
                Rating:
              </label>
              <select
                id="starSelect"
                value={star}
                onChange={(e) => setStar(e.target.value)}
                style={{ padding: "8px 12px", borderRadius: "6px", border: "1px solid #cbd5e1", outline: "none" }}
              >
                <option value={5}>⭐⭐⭐⭐⭐ (5 - Outstanding)</option>
                <option value={4}>⭐⭐⭐⭐ (4 - Very Good)</option>
                <option value={3}>⭐⭐⭐ (3 - Satisfactory)</option>
                <option value={2}>⭐⭐ (2 - Needs Improvement)</option>
                <option value={1}>⭐ (1 - Unsatisfactory)</option>
              </select>
            </div>
            <button
              type="submit"
              disabled={mutation.isPending}
              style={{
                backgroundColor: "#2ed573",
                color: "#0c2d48",
                fontWeight: 700,
                border: "none",
                borderRadius: "6px",
                padding: "10px 20px",
                cursor: "pointer",
              }}
            >
              {mutation.isPending ? "Submitting..." : "Post Verified Review"}
            </button>
          </form>
        )}
      </div>
    </div>
  );
};

export default Reviews;