import User from "../models/user.model.js";
import createError from "../utils/createError.js";
import Order from "../models/order.model.js";


export const deleteUser = async (req, res, next) => {
  try {
    const user = await User.findById(req.params.id);
    if (!user) return next(createError(404, "User not found!"));

    if (req.userId !== user._id.toString()) {
      return next(createError(403, "You can delete only your account!"));
    }
    await User.findByIdAndDelete(req.params.id);
    res.status(200).send("deleted.");
  } catch (err) {
    next(err);
  }
};

export const getUser = async (req, res, next) => {
  try {
    const user = await User.findById(req.params.id);
    if (!user) return next(createError(404, "User not found!"));

    const { password,phone,email, ...info } = user._doc;
    res.status(200).send(info);
  } catch (err) {
    next(err);
  }
};

export const getSellerContact = async (req, res, next) => {
    try {
        // 1. Get the seller ID from the URL
        const sellerId = req.params.id;

        // 2. Get the logged-in buyer ID from JWT middleware
        const buyerId = req.userId;

        // 3. Prevent users from accessing their own contact through this endpoint
        if (sellerId === buyerId) {
            return res.status(403).send("Not allowed!");
        }

        // 4. Find the seller
        const seller = await User.findById(sellerId)
            .select("username email phone isSeller");

        if (!seller) {
            return res.status(404).send("Seller not found!");
        }

        // 5. Check whether the requested user is actually a seller
        if (!seller.isSeller) {
            return res.status(400).send("This user is not a seller!");
        }

        // 6. Check whether this buyer purchased from this seller
        const order = await Order.findOne({
            sellerId: sellerId,
            buyerId: buyerId,
            status: { $nin: ["cancelled", "rejected"] }
        });

        if (!order) {
            return res.status(403).send(
                "You must purchase a gig from this seller to view contact information."
            );
        }

        // 7. Return seller contact information
        res.status(200).json({
            username: seller.username,
            email: seller.email,
            phone: seller.phone
        });

    } catch (err) {
        next(err);
    }
};

export const updateUser = async (req, res, next) => {
  try {
    const user = await User.findById(req.params.id);
    if (!user) return next(createError(404, "User not found!"));

    // Strict ownership enforcement: authenticated userId must match target user._id
    if (req.userId !== user._id.toString()) {
      return next(createError(403, "You can update only your own profile!"));
    }

    // Explicit allowlist of editable student profile fields
    const {
      username,
      desc,
      country,
      phone,
      img,
      department,
      studyYear,
      university,
      skills,
    } = req.body;

    const updates = {};

    // Validate and sanitize username if provided
    if (typeof username === "string") {
      const trimmed = username.trim();
      if (!trimmed) {
        return next(createError(400, "Username cannot be empty."));
      }
      if (trimmed !== user.username) {
        // Check uniqueness if changing username
        const existing = await User.findOne({ username: trimmed });
        if (existing && existing._id.toString() !== user._id.toString()) {
          return next(createError(409, "Username is already taken."));
        }
        updates.username = trimmed;
      }
    }

    if (typeof desc === "string") updates.desc = desc.trim();
    if (typeof country === "string") updates.country = country.trim();
    if (typeof phone === "string") updates.phone = phone.trim();
    if (typeof img === "string") updates.img = img.trim();
    if (typeof department === "string") updates.department = department.trim();
    if (typeof studyYear === "string") updates.studyYear = studyYear.trim();
    if (typeof university === "string") updates.university = university.trim();

    // Skills: accept array or comma-separated string, clean & sanitize
    if (Array.isArray(skills)) {
      updates.skills = skills
        .map((s) => (typeof s === "string" ? s.trim() : ""))
        .filter(Boolean);
    } else if (typeof skills === "string") {
      updates.skills = skills
        .split(",")
        .map((s) => s.trim())
        .filter(Boolean);
    }

    // Apply only permitted updates
    Object.assign(user, updates);
    const updatedUser = await user.save();

    // Never return password in the response
    const { password, ...info } = updatedUser._doc;
    res.status(200).json(info);
  } catch (err) {
    next(err);
  }
};
