const User = require("../models/user")
const cloudinary = require("../helpers/cloudinary")
const fs = require("fs");
const bcrypt = require("bcrypt")
const {sendEmail} = require("../helpers/brevo")
const otpGenerator = require("otp-generator");
const { error } = require("console");
const jwt = require("jsonwebtoken")
// const path = require("path");

exports.createUser = async (req, res) => {
    try {
        // console.log(req.file);
        const checkUser = await User.findOne({ email: req.body.email });
        if (checkUser) {
            if (req.file) fs.unlink(req.file.path, () => { });
            return res.status(400).json({ message: `User with the email ${req.body.email} already exists` });
        }
        const checkPhone = await User.findOne({ phoneNumber: req.body.phoneNumber });
        if (checkPhone) {
            if (req.file) fs.unlink(req.file.path, () => { });
            return res.status(400).json({ message: `User with the phone number ${req.body.phoneNumber} already exists` });
        }
        if (!req.file) {
            return res.status(400).json({ message: "Please upload a profile picture" });
        }
        const otp = otpGenerator.generate(6, {
             upperCaseAlphabets: false, 
             specialChars: false, 
             lowerCaseAlphabets: false 
            });
    const saltRound = await bcrypt.genSalt(10);
    const encryptPassword = await bcrypt.hash(req.body.password, saltRound);

        const uploadedPicture = await cloudinary.uploader.upload(req.file.path).then((result) => { return result }).catch((err) => console.log("Unable to upload image to cloudinary due to", err));
        const data = {
            firstName: req.body.firstName,
            lastName: req.body.lastName,
            email: req.body.email,
            phoneNumber: req.body.phoneNumber,
            password: encryptPassword,
            profilePicture: uploadedPicture.secure_url,
            profilePictureId: uploadedPicture.public_id,
            role:"member", //|| member,
            otp
        }
        const user = await User.create(data)
        // const token = jwt.sign({id:student._id}, process.env.jwtSecret, {expiresIn:"1h"})
const text = `Hello ${user.firstName}, welcome to the Library Portal,\n
kindly use this OTP below to activate your account:\n
${otp}\n
Thank you for joining us!`;
        await sendEmail({
  email: user.email,
  subject: "Welcome to the Library Portal!",
  text: text
});
        fs.unlink(req.file.path, (err) => { if (err) console.log(err); });
        res.status(201).json({ message: "User successfully created", data: user });
    } catch (err) {
        if (req.file) fs.unlink(req.file.path, () => { });
        res.status(500).json({ message: "An error occured", error: err.message });
    }
}

exports.getUser = async (req, res) => {
    try {
        const id = req.params.userId
        const user = await User.findById(id).populate("book")
        if (!user) return res.status(404).json({ message: "User not found" })
        res.status(200).json({ message: "User succesfully retrieved", data: user });
    } catch (err) {
        res.status(500).json({ message: "An error occured", error: err.message });
    }
};

exports.getAllUsers = async (req, res) => {
    try {
        const users = await User.find().populate("book")
        res.status(200).json({ message: "All users retrieved successfully", data: users })
    } catch (err) {
        res.status(500).json({ message: "An error occured", error: err.message });
    }
}

exports.deleteUser = async (req, res) => {
    try {
        const id = req.params.userId
        const user = await User.findByIdAndDelete(id)
        if (!user) return res.status(404).json({ message: "User not found" })
        // Delete directly using the saved public_id
        if (user.profilePictureId) {
            const result = await cloudinary.uploader.destroy(user.profilePictureId);
            console.log("Cloudinary delete result:", result); // Should print { result: 'ok' }
        }
        res.status(200).json({ message: "User deleted successfully" })
    } catch (err) {
        res.status(500).json({ message: "An error occured", error: err.message });
    }
}

exports.updateUser = async (req, res) => {
    try {
        const user = await User.findById(req.params.userId);
        if (!user) return res.status(404).json({ message: "User not found" })
            // Only check for duplicates if the user actually typed a DIFFERENT email
    if (req.body.email && req.body.email !== user.email) {
        const checkUser = await User.findOne({ email: req.body.email });
        if (checkUser) {
            if (req.file) fs.unlink(req.file.path, () => { })
            return res.status(400).json({ message: `User with the email ${req.body.email} already exists` });
        }
    }        
    // Prevents password from being changed through profile update
    delete req.body.password;
        if (req.file) {
            if (user.profilePictureId) await cloudinary.uploader.destroy(user.profilePictureId);
            const uploadedPicture = await cloudinary.uploader.upload(req.file.path);
            req.body.profilePicture = uploadedPicture.secure_url;
            req.body.profilePictureId = uploadedPicture.public_id;
            fs.unlink(req.file.path, () => { });
        }
        const updated = await User.findByIdAndUpdate(req.params.userId, req.body, { new: true })
        res.status(200).json({ message: "User updated successfully", data: updated });
    } catch (err) {
        if (req.file) fs.unlink(req.file.path, () => { })
        res.status(500).json({ message: "An error occured", error: err.message });
    }
}

exports.activateAccount = async (req, res) => {
    try {
        const { email, otp } = req.body;
        const checkEmail =await User.findOne({ email });
        if (!checkEmail) {return res.status(404).json({ message: "User with this email does not exist" })};
        if (checkEmail.isVerified) {return res.status(400).json({ message: "Email has already been verified"})};
        if (otp !== checkEmail.otp) {return res.status(400).json({ message: "Invalid or expired OTP" })};
        checkEmail.isVerified = true;
        checkEmail.otp = null;
        await checkEmail.save();
        res.status(200).json({ message: "Account successfully activated"});
    } catch (err) {
         res.status(500).json({ message:"An error occured", error:err.message });
    }
}

exports.login = async (req, res) => {
    try {
        const { email, password } = req.body;
        const checkEmail = await User.findOne({ email });
        if (!checkEmail) { return res.status(404).json({ message: "invalid credentials" }) };
        // console.log("i am the user:",checkEmail)
        const checkPassword = await bcrypt.compare(password, checkEmail.password);
        if (!checkPassword) { return res.status(400).json({ message: "invalid credentials" }) };
        if (!checkEmail.isVerified) {
//             const otp = otpGenerator.generate(6, {
//         upperCaseAlphabets: false,
//         specialChars: false,
//         lowerCaseAlphabets: false,
//       });
//       checkEmail.otp = otp;
//       await checkEmail.save();
//       const text = `Hello ${checkEmail.firstName}, welcome to the Library Portal,\n
// kindly use this OTP below to activate your account:\n
// ${otp}\n
// Thank you for joining us!`;
//       await sendEmail({
//         email: checkEmail.email,
//         subject: "Account Activation OTP",
//         text: text,
//       });
      return res.status(403).json({
        message: "Account not yet verified. kindly use the otp sent to your email while signing up to activate ur account.",
      });
    }
    const token = jwt.sign(
      { id: checkEmail._id, role: checkEmail.role },process.env.jwtSecret,{ expiresIn: "1d" }
    );
    res.status(200).json({
      message: "Login successful",token,
      data: {
        id: checkEmail._id,
        firstName: checkEmail.firstName,
        lastName: checkEmail.lastName,
        email: checkEmail.email,
        role: checkEmail.role,
      },
    });
    } catch (err) {
        res.status(500).json({ message: "An error occured", error: err.message })
    }
};

exports.forgotPassword = async (req, res) => {
    try {
         const {email} = req.body;
        const checkEmail =await User.findOne({ email });
        if (!checkEmail) {return res.status(404).json({ message: "User with this email does not exist" })};
    const otp = otpGenerator.generate(6, {
    upperCaseAlphabets: false, 
    specialChars: false, 
    lowerCaseAlphabets: false 
});
    checkEmail.passwordotp = otp;
    await checkEmail.save();
const text =  `Hello ${checkEmail.firstName},\n
You requested a password reset. Use this OTP to reset your password:\n
${otp}\n
If you did not request this, please ignore this email.`
await sendEmail({
  email: checkEmail.email,
  subject: "Password Reset OTP",
  text: text
});
        res.status(200).json({ message: "Reset password OTP successfully sent to your email"});
    } catch (err) {
        res.status(500).json({ message:"An error occured", error:err.message });

    }
}

exports.resetPassword = async (req, res) => {
    try {
        const { email, otp, newPassword, confirmPassword } = req.body;
        const checkEmail = await User.findOne({ email });
        if(!checkEmail) {
      return res.status(404).json({ message: "User with this email does not exist" })
    };
        if (newPassword !== confirmPassword) {
      return res.status(400).json({ message: "Passwords do not match" });
    }
        if (otp !== checkEmail.passwordotp) {
      return res.status(400).json({ message: "Invalid or expired OTP" })
    }
        const saltRound = await bcrypt.genSalt(10);
        const encryptPassword = await bcrypt.hash(newPassword, saltRound);
        checkEmail.password = encryptPassword;
        checkEmail.passwordotp = null;
        await checkEmail.save();
        res.status(200).json({ message: "Password successfully reset"});
    } catch (err) {
         res.status(500).json({ message:"An error occured", error:err.message });
    }
}

exports.updateUserRole = async (req, res) => {
  try {
    const { role } = req.body;
    if (!["member", "librarian", "admin"].includes(role)) {
      return res.status(400).json({ message: "Invalid role. Choose member, librarian, or admin." });
    }
    const updated = await User.findByIdAndUpdate(
      req.params.userId,
      { role },
      { new: true }
    );
    if (!updated) return res.status(404).json({ message: "User not found" });
    res.status(200).json({ message: `User role updated to ${role}`, data: updated });
  } catch (err) {
    res.status(500).json({ message: "An error occured", error: err.message });
  }
};





/* Description
A traditional library often faces challenges in managing its book collection, registering members, tracking borrowed and returned books, and maintaining accurate records of library activities. Manual processes can make it difficult to monitor book availability, prevent unauthorized access to library resources, and manage the growing number of library users.

To address these challenges, you are required to develop a Library Management System Backend API using Node.js, Express.js, and MongoDB.

The system should provide a centralized platform where library members can register, complete their onboarding process, authenticate securely, browse available books, borrow and return books, and manage their personal profiles. The system should also allow librarians or administrators to manage the library's book collection, monitor borrowing activities, manage registered members, and upload book cover images and other relevant documents.

The application must implement a secure authentication and authorization mechanism to ensure that users can only access resources and perform actions permitted by their assigned roles. */