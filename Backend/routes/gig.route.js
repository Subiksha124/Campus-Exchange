import express from "express";
import {
  createGig,
  updateGig,
  deleteGig,
  getGig,
  getGigs
} from "../controllers/gig.controller.js";
import { verifyToken } from "../middleware/jwt.js";
import { requireSeller } from "../middleware/role.js";

const router = express.Router();

router.post("/",verifyToken,requireSeller, createGig);
router.put("/:id",verifyToken,requireSeller, updateGig);
router.delete("/:id",  verifyToken,requireSeller, deleteGig);
router.get("/single/:id", getGig);
router.get("/", getGigs);

export default router;