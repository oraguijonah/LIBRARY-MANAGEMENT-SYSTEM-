const router = require("express").Router()

const { borrowBook, returnBook, getUserBorrows, getAllBorrows } = require("../controllers/borrowController")
const { authenticatedUser } = require("../middlewares/authentication");
const { checkLibrarianOrAdmin } = require("../middlewares/authorization");

router.post("/borrow", authenticatedUser, borrowBook);
router.patch("/return/:borrowId", authenticatedUser, returnBook);
router.get("/borrow/user/:userId", authenticatedUser, getUserBorrows);
router.get("/borrows", checkLibrarianOrAdmin, getAllBorrows);

module.exports = router;