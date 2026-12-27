const Book = require("../models/book")
const cloudinary = require("../helpers/cloudinary")
const fs = require("fs")

exports.createBook = async (req, res) => {
    try {
        const checkBook = await Book.findOne({ title: req.body.title, author: req.body.author });
        if (checkBook) {
            if (req.file) fs.unlink(req.file.path, () => {});
            return res.status(400).json({ message: "This book already exists in the library" });
        }
        if (!req.file) {
      return res.status(400).json({ message: "Please upload a book cover image" });
    }
        const uploadedCover = await cloudinary.uploader.upload(req.file.path).then((result)=>{return result}).catch((err)=>console.log("Unable to upload imageCover to cloudinary due to", err));
        const bookData = {
            title: req.body.title,
            author: req.body.author,
            category: req.body.category,
            description: req.body.description,
            coverImage:uploadedCover.secure_url,
            coverImageId:uploadedCover.public_id,
            totalCopies: req.body.totalCopies,
            availableCopies: req.body.availableCopies,
        }
        const book = await Book.create(bookData)
        fs.unlink(req.file.path, (err) => { if (err) console.log(err); });
        res.status(201).json({ message: "Book created successfully", data: book })
    } catch (err) {
        if (req.file) fs.unlink(req.file.path, () => {});
        res.status(500).json({ message: "An error occured", error: err.message });
    }
}

exports.getBook = async (req, res) => {
    try {
        const book = await Book.findById(req.params.id);
        if (!book) return res.status(404).json({ message: "Book not found" });
        res.status(200).json({ message: "Book fetched successfully", data: book });
    } catch (err) {
        res.status(500).json({ message: "An error occured", error: err.message });
    }
};

exports.getAllBooks = async (req, res) => {
    try {
        const books = await Book.find();
        res.status(200).json({ message: "All books fetched successfully", data: books });
    } catch (err) {
        res.status(500).json({ message: "An error occured", error: err.message });
    }
};

exports.updateBook = async (req, res) => {
  try {
    const book = await Book.findById(req.params.id);
    if (!book) return res.status(404).json({ message: "Book not found" });
    // Only check for duplicates if the title or author is actually DIFFERENT from this book
    if ((req.body.title && req.body.title !== book.title) || (req.body.author && req.body.author !== book.author)){
    const checkBook = await Book.findOne({ title: req.body.title, author: req.body.author });
    if (checkBook) {
        if (req.file) fs.unlink(req.file.path, () => {});
      return res.status(400).json({ message: "This book already exists in the library" });
    }
  }
    if (req.file) {
      if (book.coverImageId) await cloudinary.uploader.destroy(book.coverImageId);
      const uploadedCover = await cloudinary.uploader.upload(req.file.path);
      req.body.coverImage = uploadedCover.secure_url;
      req.body.coverImageId = uploadedCover.public_id;
      fs.unlink(req.file.path, () => {});
    }
    const updated = await Book.findByIdAndUpdate(req.params.id, req.body, { new: true });
    res.status(200).json({ message: "Book updated successfully", data: updated });
  } catch (err) {
    if (req.file) fs.unlink(req.file.path, () => {});
    res.status(500).json({ message: "An error occured", error: err.message });
  }
};

exports.deleteBook = async (req, res) => {
  try {
    const id = req.params.id;
    const book = await Book.findByIdAndDelete(id);
    if (!book) return res.status(404).json({ message: "Book not found" });
    // Delete directly using the saved public_id
    if (book.coverImageId) {
      const result = await cloudinary.uploader.destroy(book.coverImageId);
      console.log("Cloudinary delete result:", result);
    }
    res.status(200).json({ message: "Book deleted successfully" });
  } catch (err) {
    res.status(500).json({ message: "An error occured", error: err.message });
  }
};
