const Borrow = require("../models/borrow");
const Book = require("../models/book");
const User = require("../models/user")

exports.borrowBook = async (req, res) => {
  try {
    const { userId, bookId } = req.body
    const findUser = await User.findById(userId);
    if (!findUser) return res.status(404).json({ message: "User not found" })
    const findBook = await Book.findById(bookId);
    if (!findBook) return res.status(404).json({ message: "Book not found" });
    if (findBook.availableCopies < 1) {
      return res.status(400).json({ message: "No copies of this book are currently available" });
    }
    // Prevent borrowing the same book again without returning it first
    const checkBorrow = await Borrow.findOne({ user: userId, book: bookId, status: "borrowed" });
    if (checkBorrow) {
      return res.status(400).json({ message: "User has already borrowed this book and has not returned it" });
    }
    // Due date: 14 days from today
    const dueDate = new Date();
    dueDate.setDate(dueDate.getDate() + 14);

    const data = {
      user: userId,
      book: bookId,
      dueDate,
    };
    const borrow = await Borrow.create(data);
    // Decrease available copies by 1 & push book ID to user's book array
    findBook.availableCopies -= 1;
    await findBook.save();
    findUser.book.push(bookId);
    await findUser.save();
    const populatedBorrow = await Borrow.findById(borrow._id)
      .populate("user", "firstName lastName email")
      .populate("book", "title author category");

    res.status(201).json({
      message: "Book borrowed successfully",
      data: populatedBorrow,
    });

  } catch (err) {
    res.status(500).json({ message: "An error occured", error: err.message });
  }
};

exports.returnBook = async (req, res) => {
  try {
    const findBorrow = await Borrow.findById(req.params.borrowId);
    if (!findBorrow) return res.status(404).json({ message: "Borrow record not found" });

    if (findBorrow.status === "returned") {
      return res.status(400).json({ message: "This book has already been returned" });
    }

    findBorrow.status = "returned";
    findBorrow.returnDate = Date.now();
    await findBorrow.save();

    // Increase available copies back by 1
    const findBook = await Book.findById(findBorrow.book);
    if (findBook) {
      findBook.availableCopies += 1;
      await findBook.save();
    }
    await User.findByIdAndUpdate(findBorrow.user, { $pull: { book: findBorrow.book } });
    res.status(200).json({ message: "Book returned successfully", data: findBorrow });
  } catch (err) {
    res.status(500).json({ message: "An error occured", error: err.message });
  }
};

// 3. Get Single User's Borrow History
exports.getUserBorrows = async (req, res) => {
  try {
    const borrows = await Borrow.find({ user: req.params.userId }).populate("book", "title author category");
    res.status(200).json({ message: "User borrow history retrieved successfully", data: borrows });
  } catch (err) {
    res.status(500).json({ message: "An error occured", error: err.message });
  }
};

// 4. Get All Borrowing Activities (Librarian / Admin)
exports.getAllBorrows = async (req, res) => {
  try {
    const borrows = await Borrow.find()
      .populate("user", "firstName lastName email")
      .populate("book", "title author category");
    res.status(200).json({ message: "All borrowing activities retrieved successfully", data: borrows });
  } catch (err) {
    res.status(500).json({ message: "An error occured", error: err.message });
  }
};