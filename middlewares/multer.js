const multer = require("multer");

const destination = (req, file, cb) => {
    cb(null, "./upload")
};
const filename = (req, file, cb) => {
    cb(null, Date.now() + "-" + file.originalname)
}; // or `${Date.now()}-${file.originalname}`
const fileFilter = (req, file, cb) => {
    const fileType = ["image/jpeg", "image/png", "image/webp", "application/pdf", "application/msword"] // "application/vnd.openxmlformats-officedocument.wordprocessingml.document"
    if (!fileType.includes(file.mimetype)) {
        // cb(null, "invalid picture format")
        const error = new Error('Invalid file format. Only JPEG, PNG, WebP, PDF, and DOC are allowed.')
        error.code = "BIG FILE"
        cb(error, false);
    } else {
        cb(null, true)
    }
}
const limits = { fileSize: 5 * 1024 * 1024 };

const storage = multer.diskStorage({ destination, filename })

const upload = multer({ storage, fileFilter, limits })

module.exports = upload