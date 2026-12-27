const mongoose = require("mongoose")

const userSchema = new mongoose.Schema({
    firstName: { type: String, required: true, trim: true },
    lastName: { type: String, required: true, trim: true },
    email: { type: String, required: true, unique: true, lowercase: true },
    phoneNumber: { type: String, required: true, unique: true, minlength: 11 },
    password: { type: String, required: true, minlength: 6 },
    profilePicture:{type: String, required: true},
    profilePictureId:{type: String},
    role:{type: String, enum: ["member", "librarian", "admin"], default: "member"},
    isVerified:{type: Boolean, default: false},
    otp:{type: String},
    passwordotp:{type: String},
    book: [{ type: mongoose.Schema.Types.ObjectId, ref: "Book" }],
}, { timestamps: true });
module.exports = mongoose.model("User", userSchema)