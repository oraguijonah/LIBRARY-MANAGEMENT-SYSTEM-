const router = require("express").Router()

const { createBook, getBook, getAllBooks, updateBook, deleteBook } = require("../controllers/bookController")
const upload = require("../middlewares/multer")
const { checkLibrarianOrAdmin } = require("../middlewares/authorization");

router.post("/book", checkLibrarianOrAdmin, upload.single("coverImage"), createBook)
router.get("/book/:id", getBook)
router.get("/books", getAllBooks)
router.patch("/book/:id", checkLibrarianOrAdmin, upload.single("coverImage"), updateBook)
router.delete("/book/:id", checkLibrarianOrAdmin, deleteBook)

module.exports = router