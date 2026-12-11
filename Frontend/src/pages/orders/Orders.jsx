import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import "./Orders.scss";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import newRequest from "../../utils/newRequest";

const Orders = () => {
  const currentUser = JSON.parse(localStorage.getItem("currentUser"));
  const navigate = useNavigate();
  const queryClient = useQueryClient();

  const [activeTab, setActiveTab] = useState("all"); // "all", "buying", "selling"
  const [feedback, setFeedback] = useState({ success: null, error: null });

  const { isLoading, error, data } = useQuery({
    queryKey: ["orders"],
    queryFn: () => newRequest.get(`/orders`).then((res) => res.data),
  });

  // Seller Action: Accept
  const acceptMutation = useMutation({
    mutationFn: (orderId) => newRequest.put(`/orders/${orderId}/accept`),
    onSuccess: () => {
      queryClient.invalidateQueries(["orders"]);
      setFeedback({ success: "Booking accepted successfully!", error: null });
    },
    onError: (err) => {
      setFeedback({
        success: null,
        error: err.response?.data?.message || err.response?.data || "Failed to accept booking",
      });
    },
  });

  // Seller Action: Reject
  const rejectMutation = useMutation({
    mutationFn: (orderId) => newRequest.put(`/orders/${orderId}/reject`),
    onSuccess: () => {
      queryClient.invalidateQueries(["orders"]);
      setFeedback({ success: "Booking rejected.", error: null });
    },
    onError: (err) => {
      setFeedback({
        success: null,
        error: err.response?.data?.message || err.response?.data || "Failed to reject booking",
      });
    },
  });

  // Status progression (e.g. In Progress, Completed, Cancelled)
  const statusMutation = useMutation({
    mutationFn: ({ orderId, status }) => newRequest.put(`/orders/${orderId}/status`, { status }),
    onSuccess: () => {
      queryClient.invalidateQueries(["orders"]);
      setFeedback({ success: "Order status updated!", error: null });
    },
    onError: (err) => {
      setFeedback({
        success: null,
        error: err.response?.data?.message || err.response?.data || "Failed to update status",
      });
    },
  });

  const handleContact = async (order) => {
    const isSeller = order.sellerId === currentUser?._id;
    const partnerId = isSeller ? order.buyerId : order.sellerId;
    const conversationId = order.sellerId + order.buyerId;

    try {
      const res = await newRequest.get(`/conversations/single/${conversationId}`);
      navigate(`/message/${res.data.id}`);
    } catch (err) {
      if (err.response?.status === 404) {
        try {
          const res = await newRequest.post(`/conversations/`, { to: partnerId });
          navigate(`/message/${res.data.id}`);
        } catch (createErr) {
          navigate(`/messages`);
        }
      } else {
        navigate(`/messages`);
      }
    }
  };

  const getStatusBadge = (status) => {
    const styles = {
      pending: { bg: "#fef3c7", text: "#92400e", label: "Pending Acceptance" },
      accepted: { bg: "#dcfce7", text: "#166534", label: "Accepted" },
      in_progress: { bg: "#e0f2fe", text: "#075985", label: "In Progress" },
      completed: { bg: "#d1fae5", text: "#065f46", label: "Completed" },
      rejected: { bg: "#fee2e2", text: "#991b1b", label: "Rejected" },
      cancelled: { bg: "#f3f4f6", text: "#4b5563", label: "Cancelled" },
    };
    const s = styles[status] || { bg: "#f1f5f9", text: "#334155", label: status };
    return (
      <span
        style={{
          background: s.bg,
          color: s.text,
          padding: "4px 10px",
          borderRadius: "16px",
          fontSize: "12px",
          fontWeight: 700,
          textTransform: "capitalize",
        }}
      >
        {s.label}
      </span>
    );
  };

  const filteredOrders = data?.filter((order) => {
    if (activeTab === "buying") return order.buyerId === currentUser?._id;
    if (activeTab === "selling") return order.sellerId === currentUser?._id;
    return true;
  });

  return (
    <div className="orders">
      <div className="container">
        <div className="orders-header">
          <div>
            <h1>Campus Service Orders &amp; Requests</h1>
            <p className="orders-sub">
              Manage service bookings, review pending requests, and track academic deliverables.
            </p>
          </div>

          <div className="orders-tabs">
            <button
              className={activeTab === "all" ? "tab active" : "tab"}
              onClick={() => setActiveTab("all")}
            >
              All Orders
            </button>
            <button
              className={activeTab === "buying" ? "tab active" : "tab"}
              onClick={() => setActiveTab("buying")}
            >
              Services Booked by Me
            </button>
            <button
              className={activeTab === "selling" ? "tab active" : "tab"}
              onClick={() => setActiveTab("selling")}
            >
              Booking Requests for My Services
            </button>
          </div>
        </div>

        {feedback.success && (
          <div style={{ background: "#dcfce7", color: "#166534", padding: "12px 16px", borderRadius: "8px", margin: "16px 0" }}>
            {feedback.success}
          </div>
        )}
        {feedback.error && (
          <div style={{ background: "#fee2e2", color: "#991b1b", padding: "12px 16px", borderRadius: "8px", margin: "16px 0" }}>
            {feedback.error}
          </div>
        )}

        {isLoading ? (
          <div style={{ padding: "40px", textAlign: "center", color: "#64748b" }}>Loading orders...</div>
        ) : error ? (
          <div style={{ padding: "40px", textAlign: "center", color: "#ef4444" }}>Could not load orders.</div>
        ) : filteredOrders?.length === 0 ? (
          <div style={{ padding: "60px 20px", textAlign: "center", background: "#f8fafc", borderRadius: "12px", border: "1px dashed #cbd5e1" }}>
            <h3>No orders found</h3>
            <p style={{ color: "#64748b", margin: "8px 0 20px" }}>
              {activeTab === "buying"
                ? "You have not booked any student services yet."
                : activeTab === "selling"
                ? "You have no incoming booking requests for your services."
                : "No orders or booking requests at this time."}
            </p>
            <Link to="/gigs">
              <button style={{ background: "#145da0", color: "white", border: "none", padding: "10px 20px", borderRadius: "8px", fontWeight: 700, cursor: "pointer" }}>
                Browse Campus Services
              </button>
            </Link>
          </div>
        ) : (
          <table className="orders-table">
            <thead>
              <tr>
                <th>Service</th>
                <th>Role</th>
                <th>Price</th>
                <th>Status</th>
                <th>Notes / Details</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {filteredOrders?.map((order) => {
                const isSeller = order.sellerId === currentUser?._id;
                const isBuyer = order.buyerId === currentUser?._id;

                return (
                  <tr key={order._id}>
                    <td>
                      <div style={{ display: "flex", alignItems: "center", gap: "12px" }}>
                        <img
                          src={order.img || "/img/noavatar.jpg"}
                          alt=""
                          style={{ width: "48px", height: "48px", borderRadius: "8px", objectFit: "cover" }}
                        />
                        <Link to={`/gig/${order.gigId}`} style={{ fontWeight: 600, color: "#0c2d48", textDecoration: "none" }}>
                          {order.title}
                        </Link>
                      </div>
                    </td>
                    <td>
                      <span style={{ fontSize: "12px", fontWeight: 700, color: isSeller ? "#15803d" : "#1d4ed8" }}>
                        {isSeller ? "Service Provider (Seller)" : "Student Buyer"}
                      </span>
                    </td>
                    <td>
                      <strong style={{ color: "#0c2d48" }}>${order.price}</strong>
                    </td>
                    <td>{getStatusBadge(order.status)}</td>
                    <td>
                      <span style={{ fontSize: "13px", color: "#64748b" }}>
                        {order.notes || "Standard campus booking"}
                      </span>
                    </td>
                    <td>
                      <div style={{ display: "flex", alignItems: "center", gap: "8px", flexWrap: "wrap" }}>
                        {/* Chat button */}
                        <button
                          onClick={() => handleContact(order)}
                          title="Message participant"
                          style={{
                            background: "#f1f5f9",
                            border: "1px solid #cbd5e1",
                            padding: "6px 10px",
                            borderRadius: "6px",
                            cursor: "pointer",
                            fontSize: "12px",
                            fontWeight: 600,
                          }}
                        >
                          💬 Chat
                        </button>

                        {/* Seller Actions for pending orders */}
                        {isSeller && order.status === "pending" && (
                          <>
                            <button
                              onClick={() => acceptMutation.mutate(order._id)}
                              disabled={acceptMutation.isPending}
                              style={{
                                background: "#2ed573",
                                color: "#0c2d48",
                                border: "none",
                                padding: "6px 12px",
                                borderRadius: "6px",
                                fontWeight: 700,
                                fontSize: "12px",
                                cursor: "pointer",
                              }}
                            >
                              Accept
                            </button>
                            <button
                              onClick={() => rejectMutation.mutate(order._id)}
                              disabled={rejectMutation.isPending}
                              style={{
                                background: "#fee2e2",
                                color: "#991b1b",
                                border: "none",
                                padding: "6px 12px",
                                borderRadius: "6px",
                                fontWeight: 700,
                                fontSize: "12px",
                                cursor: "pointer",
                              }}
                            >
                              Reject
                            </button>
                          </>
                        )}

                        {/* Seller Action: Start work */}
                        {isSeller && order.status === "accepted" && (
                          <button
                            onClick={() => statusMutation.mutate({ orderId: order._id, status: "in_progress" })}
                            style={{
                              background: "#0284c7",
                              color: "white",
                              border: "none",
                              padding: "6px 12px",
                              borderRadius: "6px",
                              fontWeight: 700,
                              fontSize: "12px",
                              cursor: "pointer",
                            }}
                          >
                            Start Work
                          </button>
                        )}

                        {/* Seller Action: Mark Complete */}
                        {isSeller && order.status === "in_progress" && (
                          <button
                            onClick={() => statusMutation.mutate({ orderId: order._id, status: "completed" })}
                            style={{
                              background: "#16a34a",
                              color: "white",
                              border: "none",
                              padding: "6px 12px",
                              borderRadius: "6px",
                              fontWeight: 700,
                              fontSize: "12px",
                              cursor: "pointer",
                            }}
                          >
                            Mark Completed
                          </button>
                        )}
                        {/* Buyer Action: Leave Review on Completed Order */}
                        {isBuyer && order.status === "completed" && (
                          <Link
                            to={`/gig/${order.gigId}#reviews`}
                            style={{
                              background: "#fef3c7",
                              color: "#92400e",
                              border: "1px solid #f59e0b",
                              padding: "6px 12px",
                              borderRadius: "6px",
                              fontWeight: 700,
                              fontSize: "12px",
                              textDecoration: "none",
                            }}
                          >
                            ⭐ Leave Review
                          </Link>
                        )}
                        {/* Buyer/Seller Action: Cancel pending */}
                        {order.status === "pending" && isBuyer && (
                          <button
                            onClick={() => statusMutation.mutate({ orderId: order._id, status: "cancelled" })}
                            style={{
                              background: "#f3f4f6",
                              color: "#4b5563",
                              border: "1px solid #d1d5db",
                              padding: "6px 10px",
                              borderRadius: "6px",
                              fontSize: "12px",
                              cursor: "pointer",
                            }}
                          >
                            Cancel Request
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
};

export default Orders;