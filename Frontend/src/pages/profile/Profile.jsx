import React, { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import newRequest from "../../utils/newRequest";
import upload from "../../utils/upload";
import "./Profile.scss";

function Profile() {
  const { id } = useParams();
  const navigate = useNavigate();
  const queryClient = useQueryClient();

  // Current logged in user from localStorage
  const [currentUser, setCurrentUser] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem("currentUser"));
    } catch {
      return null;
    }
  });

  // Target user ID to display: from route params or fallback to currentUser._id
  const targetUserId = id || currentUser?._id;
  const isOwner = currentUser && targetUserId && (currentUser._id === targetUserId);

  // Edit mode state (only accessible if isOwner)
  const [isEditing, setIsEditing] = useState(false);
  const [file, setFile] = useState(null);
  const [uploading, setUploading] = useState(false);
  const [feedback, setFeedback] = useState({ success: null, error: null });

  // Form state
  const [formData, setFormData] = useState({
    username: "",
    desc: "",
    department: "",
    studyYear: "",
    university: "",
    country: "",
    phone: "",
    skills: "",
    img: "",
  });

  // Fetch target user profile
  const {
    isLoading,
    error,
    data: profileData,
  } = useQuery({
    queryKey: ["userProfile", targetUserId],
    queryFn: () =>
      newRequest.get(`/users/${targetUserId}`).then((res) => res.data),
    enabled: !!targetUserId,
  });

  // Sync form data when profileData loads
  useEffect(() => {
    if (profileData) {
      setFormData({
        username: profileData.username || "",
        desc: profileData.desc || "",
        department: profileData.department || "",
        studyYear: profileData.studyYear || "",
        university: profileData.university || "",
        country: profileData.country || "",
        phone: profileData.phone || "",
        skills: Array.isArray(profileData.skills)
          ? profileData.skills.join(", ")
          : profileData.skills || "",
        img: profileData.img || "",
      });
    }
  }, [profileData]);

  // Update profile mutation
  const mutation = useMutation({
    mutationFn: (updatedData) =>
      newRequest.put(`/users/${currentUser._id}`, updatedData).then((res) => res.data),
    onSuccess: (updatedUser) => {
      // Refresh cache
      queryClient.setQueryData(["userProfile", targetUserId], updatedUser);
      queryClient.invalidateQueries(["userProfile", targetUserId]);

      // If owner, sync updated info into localStorage and local state
      if (isOwner) {
        const merged = { ...currentUser, ...updatedUser };
        localStorage.setItem("currentUser", JSON.stringify(merged));
        setCurrentUser(merged);
        // Trigger storage event for navbar sync
        window.dispatchEvent(new Event("storage"));
      }

      setFeedback({
        success: "Profile updated successfully!",
        error: null,
      });
      setIsEditing(false);
      setFile(null);
    },
    onError: (err) => {
      setFeedback({
        success: null,
        error:
          err.response?.data?.message ||
          err.response?.data ||
          "Failed to update profile. Please try again.",
      });
    },
  });

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleSave = async (e) => {
    e.preventDefault();
    setFeedback({ success: null, error: null });

    let avatarUrl = formData.img;
    if (file) {
      setUploading(true);
      try {
        avatarUrl = await upload(file);
      } catch (err) {
        setUploading(false);
        setFeedback({
          success: null,
          error: "Failed to upload profile picture. Please try another image.",
        });
        return;
      }
      setUploading(false);
    }

    mutation.mutate({
      username: formData.username,
      desc: formData.desc,
      department: formData.department,
      studyYear: formData.studyYear,
      university: formData.university,
      country: formData.country,
      phone: formData.phone,
      skills: formData.skills,
      img: avatarUrl,
    });
  };

  const handleCancelEdit = () => {
    if (profileData) {
      setFormData({
        username: profileData.username || "",
        desc: profileData.desc || "",
        department: profileData.department || "",
        studyYear: profileData.studyYear || "",
        university: profileData.university || "",
        country: profileData.country || "",
        phone: profileData.phone || "",
        skills: Array.isArray(profileData.skills)
          ? profileData.skills.join(", ")
          : profileData.skills || "",
        img: profileData.img || "",
      });
    }
    setFile(null);
    setFeedback({ success: null, error: null });
    setIsEditing(false);
  };

  if (!targetUserId) {
    return (
      <div className="profile-container">
        <div className="profile-card error-card">
          <h2>Profile Not Found</h2>
          <p>Please log in or select a valid student profile.</p>
          <button className="primary-btn" onClick={() => navigate("/login")}>
            Go to Login
          </button>
        </div>
      </div>
    );
  }

  if (isLoading) {
    return (
      <div className="profile-container">
        <div className="profile-card loading-card">
          <div className="spinner"></div>
          <p>Loading student profile...</p>
        </div>
      </div>
    );
  }

  if (error || !profileData) {
    return (
      <div className="profile-container">
        <div className="profile-card error-card">
          <h2>Student Profile Unavailable</h2>
          <p>
            {error?.response?.data?.message ||
              error?.response?.data ||
              "Could not retrieve this profile."}
          </p>
          <button className="primary-btn" onClick={() => navigate("/")}>
            Back to Marketplace
          </button>
        </div>
      </div>
    );
  }

  const skillsList = Array.isArray(profileData.skills)
    ? profileData.skills
    : profileData.skills
    ? profileData.skills.split(",").map((s) => s.trim()).filter(Boolean)
    : [];

  return (
    <div className="profile-page">
      <div className="profile-container">
        {feedback.success && (
          <div className="alert success">{feedback.success}</div>
        )}
        {feedback.error && <div className="alert error">{feedback.error}</div>}

        <div className="profile-card">
          {/* Header section with Avatar and Verification */}
          <div className="profile-header">
            <div className="avatar-wrapper">
              <img
                src={profileData.img || "/img/noavatar.jpg"}
                alt={profileData.username}
                onError={(e) => {
                  e.currentTarget.src =
                    "https://images.pexels.com/photos/774909/pexels-photo-774909.jpeg";
                }}
              />
            </div>
            <div className="header-info">
              <div className="name-row">
                <h1>{profileData.username}</h1>
                {profileData.isVerified ? (
                  <span
                    className="verified-badge"
                    title="University email verified"
                  >
                    <svg
                      width="16"
                      height="16"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2.5"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    >
                      <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
                      <polyline points="9 12 11 14 15 10" />
                    </svg>
                    Verified Student
                  </span>
                ) : (
                  <span className="unverified-badge" title="Pending university email verification">
                    Unverified Account
                  </span>
                )}
              </div>

              <div className="role-sub">
                {profileData.isSeller ? (
                  <span className="seller-tag">Service Provider &amp; Student</span>
                ) : (
                  <span className="student-tag">Student Member</span>
                )}
                {profileData.university && (
                  <span className="meta-item">
                    📍 {profileData.university}
                  </span>
                )}
              </div>
            </div>

            {isOwner && !isEditing && (
              <div className="header-actions">
                <button
                  className="edit-toggle-btn"
                  onClick={() => {
                    setFeedback({ success: null, error: null });
                    setIsEditing(true);
                  }}
                >
                  Edit Profile
                </button>
              </div>
            )}
          </div>

          <hr className="divider" />

          {/* Body Section: Read-only view vs Edit Mode */}
          {!isEditing ? (
            <div className="profile-details-view">
              <div className="details-grid">
                {/* Academic & University Details */}
                <div className="detail-section">
                  <h3>Academic Information</h3>
                  <div className="info-list">
                    <div className="info-item">
                      <span className="label">University:</span>
                      <span className="value">
                        {profileData.university || "Not specified"}
                      </span>
                    </div>
                    <div className="info-item">
                      <span className="label">Department / Course:</span>
                      <span className="value">
                        {profileData.department || "Not specified"}
                      </span>
                    </div>
                    <div className="info-item">
                      <span className="label">Year of Study:</span>
                      <span className="value">
                        {profileData.studyYear || "Not specified"}
                      </span>
                    </div>
                    <div className="info-item">
                      <span className="label">Country:</span>
                      <span className="value">
                        {profileData.country || "Not specified"}
                      </span>
                    </div>
                  </div>
                </div>

                {/* About / Bio */}
                <div className="detail-section">
                  <h3>About the Student</h3>
                  <p className="bio-text">
                    {profileData.desc ||
                      "No biography provided yet. This student is active in the CampusExchange marketplace."}
                  </p>
                </div>
              </div>

              {/* Skills section */}
              <div className="skills-section">
                <h3>Skills Offered</h3>
                {skillsList.length > 0 ? (
                  <div className="skills-tags">
                    {skillsList.map((skill, idx) => (
                      <span key={idx} className="skill-pill">
                        {skill}
                      </span>
                    ))}
                  </div>
                ) : (
                  <p className="muted-text">No skills listed yet.</p>
                )}
              </div>
            </div>
          ) : (
            /* Edit Mode Form */
            <form onSubmit={handleSave} className="profile-edit-form">
              <h3>Edit Your Student Profile</h3>

              <div className="form-grid">
                <div className="form-group">
                  <label htmlFor="username">Username / Display Name *</label>
                  <input
                    id="username"
                    name="username"
                    type="text"
                    required
                    value={formData.username}
                    onChange={handleInputChange}
                  />
                </div>

                <div className="form-group">
                  <label htmlFor="avatar">Profile Picture</label>
                  <input
                    id="avatar"
                    type="file"
                    accept="image/*"
                    onChange={(e) => setFile(e.target.files[0])}
                  />
                  {formData.img && !file && (
                    <span className="helper-text">Current picture set. Choose a new file to replace.</span>
                  )}
                </div>

                <div className="form-group">
                  <label htmlFor="university">University / Campus</label>
                  <input
                    id="university"
                    name="university"
                    type="text"
                    placeholder="e.g. Stanford University"
                    value={formData.university}
                    onChange={handleInputChange}
                  />
                </div>

                <div className="form-group">
                  <label htmlFor="department">Department / Course</label>
                  <input
                    id="department"
                    name="department"
                    type="text"
                    placeholder="e.g. Computer Science, Economics"
                    value={formData.department}
                    onChange={handleInputChange}
                  />
                </div>

                <div className="form-group">
                  <label htmlFor="studyYear">Year of Study</label>
                  <input
                    id="studyYear"
                    name="studyYear"
                    type="text"
                    placeholder="e.g. 2nd Year, Senior, Masters"
                    value={formData.studyYear}
                    onChange={handleInputChange}
                  />
                </div>

                <div className="form-group">
                  <label htmlFor="country">Country</label>
                  <input
                    id="country"
                    name="country"
                    type="text"
                    placeholder="e.g. United States, India"
                    value={formData.country}
                    onChange={handleInputChange}
                  />
                </div>

                <div className="form-group">
                  <label htmlFor="phone">Contact Phone (Optional)</label>
                  <input
                    id="phone"
                    name="phone"
                    type="text"
                    placeholder="+1 234 567 890"
                    value={formData.phone}
                    onChange={handleInputChange}
                  />
                </div>

                <div className="form-group full-width">
                  <label htmlFor="skills">Skills Offered (comma-separated)</label>
                  <input
                    id="skills"
                    name="skills"
                    type="text"
                    placeholder="e.g. Web Development, Graphic Design, Calculus Tutoring"
                    value={formData.skills}
                    onChange={handleInputChange}
                  />
                </div>

                <div className="form-group full-width">
                  <label htmlFor="desc">Biography / About You</label>
                  <textarea
                    id="desc"
                    name="desc"
                    rows="4"
                    placeholder="Share what services you provide, your study interests, or past project experience..."
                    value={formData.desc}
                    onChange={handleInputChange}
                  />
                </div>
              </div>

              <div className="form-actions">
                <button
                  type="submit"
                  className="save-btn"
                  disabled={mutation.isPending || uploading}
                >
                  {uploading
                    ? "Uploading Picture..."
                    : mutation.isPending
                    ? "Saving Changes..."
                    : "Save Profile"}
                </button>
                <button
                  type="button"
                  className="cancel-btn"
                  onClick={handleCancelEdit}
                  disabled={mutation.isPending || uploading}
                >
                  Cancel
                </button>
              </div>
            </form>
          )}

          {/* Institutional verification notice */}
          <div className="institutional-disclaimer">
            <strong>Campus Notice:</strong> University email-domain verification confirms access to an authorized institutional email domain. It does not independently guarantee or verify current student enrollment.
          </div>
        </div>
      </div>
    </div>
  );
}

export default Profile;
