import React, { useReducer, useState, useEffect } from "react";
import "./Add.scss";
import { gigReducer, INITIAL_STATE } from "../../reducers/gigReducer";
import upload from "../../utils/upload";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import newRequest from "../../utils/newRequest";
import { useNavigate, useParams } from "react-router-dom";

const Add = () => {
  const { id } = useParams(); // If id is present, we are in Edit mode!
  const isEditMode = Boolean(id);

  const [singleFile, setSingleFile] = useState(undefined);
  const [files, setFiles] = useState([]);
  const [uploading, setUploading] = useState(false);
  const [feedback, setFeedback] = useState({ error: null, success: null });

  const [state, dispatch] = useReducer(gigReducer, INITIAL_STATE);
  const navigate = useNavigate();
  const queryClient = useQueryClient();

  // If in edit mode, fetch existing gig details
  const { data: existingGig, isLoading: loadingGig } = useQuery({
    queryKey: ["gigToEdit", id],
    queryFn: () => newRequest.get(`/gigs/single/${id}`).then((res) => res.data),
    enabled: isEditMode,
  });

  useEffect(() => {
    if (existingGig && isEditMode) {
      dispatch({
        type: "SET_GIG",
        payload: {
          title: existingGig.title || "",
          cat: existingGig.cat || "tutoring",
          cover: existingGig.cover || "",
          images: existingGig.images || [],
          desc: existingGig.desc || "",
          shortTitle: existingGig.shortTitle || "",
          shortDesc: existingGig.shortDesc || "",
          deliveryTime: existingGig.deliveryTime || 1,
          revisionNumber: existingGig.revisionNumber || 1,
          features: existingGig.features || [],
          price: existingGig.price || 5,
          campus: existingGig.campus || "",
          deliveryType: existingGig.deliveryType || "online",
        },
      });
    }
  }, [existingGig, isEditMode]);

  const handleChange = (e) => {
    dispatch({
      type: "CHANGE_INPUT",
      payload: { name: e.target.name, value: e.target.value },
    });
  };

  const handleFeature = (e) => {
    e.preventDefault();
    const val = e.target[0].value.trim();
    if (!val) return;
    dispatch({
      type: "ADD_FEATURE",
      payload: val,
    });
    e.target[0].value = "";
  };

  const uploadSelectedImages = async () => {
    let cover = state.cover;
    if (singleFile) {
      cover = await upload(singleFile);
    }

    let images = state.images || [];
    if (files.length > 0) {
      const uploadedImages = await Promise.all(
        [...files].map(async (file) => {
          const url = await upload(file);
          return url;
        })
      );
      images = [...images, ...uploadedImages];
    }

    dispatch({ type: "ADD_IMAGES", payload: { cover, images } });
    setSingleFile(undefined);
    setFiles([]);
    return { cover, images };
  };

  const handleUpload = async () => {
    setUploading(true);
    setFeedback({ error: null, success: null });
    try {
      await uploadSelectedImages();
      setFeedback({ error: null, success: "Images uploaded successfully!" });
    } catch (err) {
      console.error(err);
      setFeedback({ error: "Image upload failed. Please try again.", success: null });
    } finally {
      setUploading(false);
    }
  };

  const mutation = useMutation({
    mutationFn: (gig) => {
      if (isEditMode) {
        return newRequest.put(`/gigs/${id}`, gig);
      }
      return newRequest.post("/gigs", gig);
    },
    onSuccess: () => {
      queryClient.invalidateQueries(["myGigs"]);
      queryClient.invalidateQueries(["gigs"]);
      if (isEditMode) {
        queryClient.invalidateQueries(["gig", id]);
      }
      navigate("/mygigs");
    },
    onError: (err) => {
      setFeedback({
        error:
          err.response?.data?.message ||
          err.response?.data ||
          "Failed to save service listing.",
        success: null,
      });
    },
  });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setFeedback({ error: null, success: null });

    if (!state.title?.trim() || !state.desc?.trim() || !state.cat || !state.shortTitle?.trim() || !state.shortDesc?.trim()) {
      setFeedback({ error: "Please fill in all required title, category, and description fields.", success: null });
      return;
    }

    let payload = { ...state };
    if (singleFile || files.length > 0) {
      setUploading(true);
      try {
        const uploaded = await uploadSelectedImages();
        payload = { ...payload, cover: uploaded.cover, images: uploaded.images };
      } catch (err) {
        console.error(err);
        setFeedback({ error: "Image upload failed. Please try again or publish without an image.", success: null });
        setUploading(false);
        return;
      } finally {
        setUploading(false);
      }
    }

    mutation.mutate(payload);
  };

  if (isEditMode && loadingGig) {
    return (
      <div className="add">
        <div className="container">
          <p>Loading service details...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="add">
      <div className="container">
        <h1>{isEditMode ? "Edit Campus Service" : "Publish Campus Service"}</h1>
        {feedback.error && (
          <div style={{ color: "#c0392b", background: "#fff2f2", padding: "10px 14px", borderRadius: "6px", marginBottom: "16px" }}>
            {feedback.error}
          </div>
        )}
        {feedback.success && (
          <div style={{ color: "#117a4b", background: "#e8f8f1", padding: "10px 14px", borderRadius: "6px", marginBottom: "16px" }}>
            {feedback.success}
          </div>
        )}
        <div className="sections">
          <div className="info">
            <label htmlFor="title">Service Title</label>
            <input
              id="title"
              type="text"
              name="title"
              value={state.title}
              placeholder="e.g. Calculus & Linear Algebra Tutoring"
              onChange={handleChange}
              required
            />

            <label htmlFor="cat">Category</label>
            <select name="cat" id="cat" value={state.cat} onChange={handleChange}>
              <option value="tutoring">Tutoring & Academic Help</option>
              <option value="coding">Coding & Tech Support</option>
              <option value="writing">Writing & Proofreading</option>
              <option value="design">Design & Creative Media</option>
              <option value="campus-errands">Campus Errands & Moving</option>
              <option value="music">Music & Performance</option>
              <option value="other">Other Campus Services</option>
            </select>

            <label htmlFor="campus">Campus / University</label>
            <input
              id="campus"
              type="text"
              name="campus"
              value={state.campus}
              placeholder="e.g. Main University Campus, South Quad"
              onChange={handleChange}
            />

            <label htmlFor="deliveryType">Service Delivery Mode</label>
            <select
              name="deliveryType"
              id="deliveryType"
              value={state.deliveryType}
              onChange={handleChange}
            >
              <option value="online">Online / Remote Only</option>
              <option value="in-person">In-Person on Campus</option>
              <option value="both">Both (Online or In-Person)</option>
            </select>

            <div className="images">
              <div className="imagesInputs">
                <label htmlFor="coverFile">Cover Image</label>
                <input
                  id="coverFile"
                  type="file"
                  onChange={(e) => setSingleFile(e.target.files[0])}
                />
                {state.cover && (
                  <span style={{ fontSize: "12px", color: "#1dbf73" }}>Cover image set</span>
                )}

                <label htmlFor="galleryFiles">Gallery Images</label>
                <input
                  id="galleryFiles"
                  type="file"
                  multiple
                  onChange={(e) => setFiles(e.target.files)}
                />
                {state.images?.length > 0 && (
                  <span style={{ fontSize: "12px", color: "#555" }}>
                    {state.images.length} gallery image(s) attached
                  </span>
                )}
              </div>
              <button type="button" onClick={handleUpload} disabled={uploading}>
                {uploading ? "Uploading..." : "Upload Images"}
              </button>
            </div>

            <label htmlFor="desc">Detailed Description</label>
            <textarea
              id="desc"
              name="desc"
              value={state.desc}
              placeholder="Describe what you will provide to other students, coursework background, prerequisites, etc."
              cols="0"
              rows="12"
              onChange={handleChange}
              required
            ></textarea>

            <button
              type="button"
              onClick={handleSubmit}
              disabled={mutation.isPending || uploading}
              style={{ cursor: "pointer" }}
            >
              {mutation.isPending
                ? "Saving..."
                : isEditMode
                ? "Update Service"
                : "Publish Service"}
            </button>
          </div>

          <div className="details">
            <label htmlFor="shortTitle">Brief Service Headline</label>
            <input
              id="shortTitle"
              type="text"
              name="shortTitle"
              value={state.shortTitle}
              placeholder="e.g. 1-Hour One-on-One Tutoring Session"
              onChange={handleChange}
              required
            />

            <label htmlFor="shortDesc">Summary</label>
            <textarea
              id="shortDesc"
              name="shortDesc"
              value={state.shortDesc}
              onChange={handleChange}
              placeholder="Brief summary displayed in service overview"
              cols="30"
              rows="6"
              required
            ></textarea>

            <label htmlFor="deliveryTime">Estimated Turnaround / Hours</label>
            <input
              id="deliveryTime"
              type="number"
              name="deliveryTime"
              value={state.deliveryTime}
              onChange={handleChange}
              min="1"
            />

            <label htmlFor="revisionNumber">Revisions Included</label>
            <input
              id="revisionNumber"
              type="number"
              name="revisionNumber"
              value={state.revisionNumber}
              onChange={handleChange}
              min="0"
            />

            <label htmlFor="featureInput">Included Deliverables / Features</label>
            <form className="add" onSubmit={handleFeature}>
              <input id="featureInput" type="text" placeholder="e.g. Practice problem solutions" />
              <button type="submit">Add</button>
            </form>

            <div className="addedFeatures">
              {state?.features?.map((f) => (
                <div className="item" key={f}>
                  <button
                    type="button"
                    onClick={() =>
                      dispatch({ type: "REMOVE_FEATURE", payload: f })
                    }
                  >
                    {f}
                    <span> X</span>
                  </button>
                </div>
              ))}
            </div>

            <label htmlFor="price">Price ($)</label>
            <input
              id="price"
              type="number"
              name="price"
              value={state.price}
              onChange={handleChange}
              min="0"
            />
          </div>
        </div>
      </div>
    </div>
  );
};

export default Add;