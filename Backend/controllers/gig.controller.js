import Gig from "../models/gig.model.js";
import User from "../models/user.model.js";
import createError from "../utils/createError.js";

export const createGig = async (req, res, next) => {
  if (!req.isSeller)
    return next(createError(403, "Only sellers can create a gig!"));

  try {
    // If campus is not explicitly provided in body, default to seller's university/campus
    let gigCampus = req.body.campus;
    if (!gigCampus) {
      const seller = await User.findById(req.userId);
      if (seller?.university) {
        gigCampus = seller.university;
      }
    }

    const { userId: _ignoredUserId, totalStars: _ts, starNumber: _sn, avgRating: _ar, sales: _s, ...safeBody } = req.body;

    const newGig = new Gig({
      ...safeBody,
      userId: req.userId,
      price: Number(req.body.price) || 0,
      deliveryTime: Number(req.body.deliveryTime) || 1,
      revisionNumber: Number(req.body.revisionNumber) || 0,
      ...(gigCampus && { campus: gigCampus }),
    });

    const savedGig = await newGig.save();
    res.status(201).json(savedGig);
  } catch (err) {
    next(err);
  }
};

export const updateGig = async (req, res, next) => {
  try {
    const gig = await Gig.findById(req.params.id);
    if (!gig) return next(createError(404, "Gig not found!"));

    if (gig.userId !== req.userId)
      return next(createError(403, "You can update only your own gig!"));

    // Allow updating specific permitted gig fields
    const {
      title,
      desc,
      cat,
      price,
      cover,
      images,
      shortTitle,
      shortDesc,
      deliveryTime,
      revisionNumber,
      features,
      campus,
      deliveryType,
    } = req.body;

    const updates = {};
    if (typeof title === "string") updates.title = title.trim();
    if (typeof desc === "string") updates.desc = desc.trim();
    if (typeof cat === "string") updates.cat = cat.trim();
    if (price !== undefined) updates.price = Number(price);
    if (typeof cover === "string") updates.cover = cover.trim();
    if (Array.isArray(images)) updates.images = images;
    if (typeof shortTitle === "string") updates.shortTitle = shortTitle.trim();
    if (typeof shortDesc === "string") updates.shortDesc = shortDesc.trim();
    if (deliveryTime !== undefined) updates.deliveryTime = Number(deliveryTime);
    if (revisionNumber !== undefined) updates.revisionNumber = Number(revisionNumber);
    if (Array.isArray(features)) updates.features = features;
    if (typeof campus === "string") updates.campus = campus.trim();
    if (deliveryType && ["online", "in-person", "both"].includes(deliveryType)) {
      updates.deliveryType = deliveryType;
    }

    Object.assign(gig, updates);
    const updatedGig = await gig.save();
    res.status(200).json(updatedGig);
  } catch (err) {
    next(err);
  }
};

export const deleteGig = async (req, res, next) => {
  try {
    const gig = await Gig.findById(req.params.id);
    if (!gig) return next(createError(404, "Gig not found!"));

    if (gig.userId !== req.userId)
      return next(createError(403, "You can delete only your gig!"));

    await Gig.findByIdAndDelete(req.params.id);
    res.status(200).send("Gig has been deleted!");
  } catch (err) {
    next(err);
  }
};

export const getGig = async (req, res, next) => {
  try {
    const gig = await Gig.findById(req.params.id);
    if (!gig) return next(createError(404, "Gig not found!"));
    res.status(200).send(gig);
  } catch (err) {
    next(err);
  }
};

export const getGigs = async (req, res, next) => {
  // The gig schema now includes totalStars, starNumber, and avgRating.
  // These fields are returned automatically because we send the full document.
  // No additional projection is required, but the comment clarifies the intent.

  const q = req.query;
  const filters = {
    ...(q.userId && { userId: q.userId }),
    ...(q.cat && { cat: q.cat }),
    ...(q.campus && { campus: { $regex: q.campus, $options: "i" } }),
    ...(q.deliveryType && { deliveryType: q.deliveryType }),
    ...((q.min || q.max) && {
      price: {
        ...(q.min && { $gt: Number(q.min) }),
        ...(q.max && { $lt: Number(q.max) }),
      },
    }),
    ...(q.search && { title: { $regex: q.search, $options: "i" } }),
  };
  try {
    const gigs = await Gig.find(filters).sort({ [q.sort || "createdAt"]: -1 });
    res.status(200).send(gigs);
  } catch (err) {
    next(err);
  }
};