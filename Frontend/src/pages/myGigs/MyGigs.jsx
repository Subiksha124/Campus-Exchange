import React from "react";
import { Link } from "react-router-dom";
import "./MyGigs.scss";
import getCurrentUser from "../../utils/getCurrentUser";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import newRequest from "../../utils/newRequest";

function MyGigs() {
  const currentUser = getCurrentUser();
  const queryClient = useQueryClient();

  const userId = currentUser?._id || currentUser?.id;

  const { isLoading, error, data } = useQuery({
    queryKey: ["myGigs", userId],
    queryFn: () =>
      newRequest.get(`/gigs?userId=${userId}`).then((res) => {
        return res.data;
      }),
    enabled: !!userId,
  });

  const mutation = useMutation({
    mutationFn: (id) => {
      return newRequest.delete(`/gigs/${id}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries(["myGigs"]);
    },
  });

  const handleDelete = (id) => {
    if (window.confirm("Are you sure you want to delete this service listing?")) {
      mutation.mutate(id);
    }
  };

  return (
    <div className="myGigs">
      {isLoading ? (
        "loading"
      ) : error ? (
        "error"
      ) : (
        <div className="container">
          <div className="title">
            <h1>My Campus Services</h1>
            {currentUser?.isSeller && (
              <Link to="/add">
                <button>Publish New Service</button>
              </Link>
            )}
          </div>
          <table>
            <thead>
              <tr>
                <th>Image</th>
                <th>Title</th>
                <th>Campus</th>
                <th>Delivery Mode</th>
                <th>Price</th>
                <th>Sales</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {data?.map((gig) => (
                <tr key={gig._id}>
                  <td>
                    <img className="image" src={gig.cover || "/img/noavatar.jpg"} alt="" />
                  </td>
                  <td>
                    <Link to={`/gig/${gig._id}`} style={{ textDecoration: "none", color: "#1dbf73", fontWeight: 600 }}>
                      {gig.title}
                    </Link>
                  </td>
                  <td>{gig.campus || "Not specified"}</td>
                  <td style={{ textTransform: "capitalize" }}>{gig.deliveryType || "online"}</td>
                  <td>${gig.price}</td>
                  <td>{gig.sales || 0}</td>
                  <td>
                    <div style={{ display: "flex", alignItems: "center", gap: "12px" }}>
                      <Link to={`/edit-gig/${gig._id}`}>
                        <button
                          style={{
                            background: "#f0fdf4",
                            border: "1px solid #1dbf73",
                            color: "#117a4b",
                            padding: "4px 10px",
                            borderRadius: "4px",
                            cursor: "pointer",
                            fontSize: "12px",
                            fontWeight: 600,
                          }}
                        >
                          Edit
                        </button>
                      </Link>
                      <button
                        onClick={() => handleDelete(gig._id)}
                        style={{
                          background: "#fff2f2",
                          border: "1px solid #e74c3c",
                          color: "#c0392b",
                          padding: "4px 10px",
                          borderRadius: "4px",
                          cursor: "pointer",
                          fontSize: "12px",
                          fontWeight: 600,
                        }}
                      >
                        Delete
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

export default MyGigs;