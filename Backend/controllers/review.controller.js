import createError from "../utils/createError.js";
import Review from "../models/review.model.js";
import Gig from "../models/gig.model.js";
import Order from "../models/order.model.js";

export const createReview = async (req, res, next) => {
  try {
    const { gigId, desc, star } = req.body;

    if (!gigId || !desc?.trim() || !star) {
      return next(createError(400, "Service ID, rating (1-5 stars), and review text are required!"));
    }

    const starNum = Number(star);
    if (![1, 2, 3, 4, 5].includes(starNum)) {
      return next(createError(400, "Rating must be an integer between 1 and 5!"));
    }

    // 1. Verify service exists
    const gig = await Gig.findById(gigId);
    if (!gig) return next(createError(404, "Service not found!"));

    // 2. Prevent service owner from reviewing their own service
    if (gig.userId === req.userId) {
      return next(createError(403, "You cannot review your own service!"));
    }

    // 3. Prevent duplicate reviews by the same student for the same service
    const existingReview = await Review.findOne({ gigId, userId: req.userId });
    if (existingReview) {
      return next(createError(400, "You have already submitted a review for this service!"));
    }

    // 4. VERIFIED BOOKING CHECK: Ensure the student has at least one completed order for this service
    const completedOrder = await Order.findOne({
      gigId,
      buyerId: req.userId,
      status: "completed",
    });

    if (!completedOrder) {
      return next(
        createError(
          403,
          "Only students with a completed order for this service can leave a verified review!"
        )
      );
    }

    // 5. Save the verified review
    const newReview = new Review({
      userId: req.userId,
      gigId,
      desc: desc.trim(),
      star: starNum,
    });

    const savedReview = await newReview.save();

    // 6. Automatically update aggregate stars and count on the Gig
    await Gig.findByIdAndUpdate(gigId, [
      {
        $set: {
          totalStars: { $add: ["$totalStars", starNum] },
          starNumber: { $add: ["$starNumber", 1] },
        },
      },
      {
        $set: {
          avgRating: {
            $cond: [{ $gt: ["$starNumber", 0] }, { $divide: ["$totalStars", "$starNumber"] }, 0],
          },
        },
      },
    ]);

    res.status(201).json(savedReview);
  } catch (err) {
    next(err);
  }
};

export const getReviews = async (req, res, next) => {
  try {
    const reviews = await Review.find({ gigId: req.params.gigId }).sort({ createdAt: -1 });
    res.status(200).json(reviews);
  } catch (err) {
    next(err);
  }
};

export const deleteReview = async (req, res, next) => {
  try {
    const review = await Review.findById(req.params.id);
    if (!review) return next(createError(404, "Review not found!"));

    if (review.userId !== req.userId) {
      return next(createError(403, "You can delete only your own review!"));
    }

    await Review.findByIdAndDelete(req.params.id);

    // Adjust gig stars
    await Gig.findByIdAndUpdate(review.gigId, {
      $inc: { totalStars: -review.star, starNumber: -1 },
    });

    res.status(200).send("Review deleted.");
  } catch (err) {
    next(err);
  }
};