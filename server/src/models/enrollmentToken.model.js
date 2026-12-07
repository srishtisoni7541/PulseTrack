
import mongoose from "mongoose";

const enrollmentTokenSchema = new mongoose.Schema(
  {
    organization: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Organization",
      required: true,
      index: true,
    },

    employee: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },

    tokenHash: {
      type: String,
      required: true,
      unique: true,
      select: false,
    },

    expiresAt: {
      type: Date,
      required: true,
    },

    usedAt: {
      type: Date,
      default: null,
    },

    revokedAt: {
      type: Date,
      default: null,
    },

    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
  },
  {
    timestamps: true,
    versionKey: false,
  }
);

// Automatically remove expired records.
// Expiry must still be checked in application logic.
enrollmentTokenSchema.index(
  { expiresAt: 1 },
  { expireAfterSeconds: 0 }
);

enrollmentTokenSchema.index({
  organization: 1,
  employee: 1,
  createdAt: -1,
});

const EnrollmentToken = mongoose.model(
  "EnrollmentToken",
  enrollmentTokenSchema
);

export default EnrollmentToken;
