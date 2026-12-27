const mongoose = require("mongoose");

const bookSchema = new mongoose.Schema({
    title: { type: String, required: true, trim: true },
    author: { type: String, required: true, trim: true },
    // isbn:{type:String, required:true, unique:true, trim:true},
    category: { type: String, required: true, trim: true },
    description: { type: String, required: true },
    coverImage:{type:String, required: true},
    coverImageId:{type:String},
    // documentUrl:{type:String, default:""},
    // documentId:{type:String, default:""},
    totalCopies: { type: Number, required: true, min: 1 },
    availableCopies: { type: Number, required: true, min: 0 },
    reqisteredUser: [{ type: mongoose.Schema.Types.ObjectId, ref: "User" }],
}, { timestamps: true });
module.exports = mongoose.model("Book", bookSchema);
