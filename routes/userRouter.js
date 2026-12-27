const router = require("express").Router()

const { createUser, activateAccount, login, forgotPassword, resetPassword,getUser, getAllUsers, updateUser, deleteUser, updateUserRole} = require("../controllers/userController")
const upload = require("../middlewares/multer")
const {authenticatedUser} = require("../middlewares/authentication")
const {checkLibrarianOrAdmin} = require("../middlewares/authorization");

router.post("/user", upload.single("profilePicture"), createUser)
router.patch("/user/verifyotp", activateAccount)
router.post("/user/login", login)
router.post("/user/forgotPassword", forgotPassword)
router.patch("/user/resetPassword", resetPassword)
router.get("/user/:userId", authenticatedUser, getUser)
router.get("/users", checkLibrarianOrAdmin, getAllUsers)
router.patch("/user/:userId", authenticatedUser, upload.single("profilePicture"), updateUser)
router.delete("/user/:userId", checkLibrarianOrAdmin, deleteUser)
router.patch("/user/role/:userId", checkLibrarianOrAdmin, updateUserRole);

module.exports = router