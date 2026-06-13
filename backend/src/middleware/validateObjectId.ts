import type { RequestHandler } from "express";
import { Types } from "mongoose";
import { HttpError } from "../utils/httpError.js";

export const validateObjectId: RequestHandler = (req, _res, next) => {
  const id = String(req.params.id);
  if (!Types.ObjectId.isValid(id)) {
    return next(new HttpError(400, "Invalid ticket id"));
  }
  next();
};
