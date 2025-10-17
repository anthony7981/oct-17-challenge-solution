const userModel = require("../models/userModel.js");
const jwt = require("jsonwebtoken");
const bcrypt = require("bcrypt");
const validator = require("validator");
const { UnauthorizedError, NotFoundError, InternalServerError, BadRequestError } = require('../utils/errors.js')

// login user
const loginUser = async (req, res, next) => {
  const { email, password } = req.body;
  try {
    const user = await userModel.findOne({ email });

    if (!user) {
      throw new NotFoundError(`No user was found with email ${email}`)
    }

    const isMatch = await bcrypt.compare(password, user.password);

    if (!isMatch) {
      throw new UnauthorizedError(`Password for user ${email} is incorrect`)
    }

    const token = createToken(user._id);
    res.json({ success: true, token });
  } catch (error) {
    if (!error instanceof NotFoundError && !error instanceof UnauthorizedError){
      error = new InternalServerError("Unexpected error ocurred. Please try again later")
    }
    next(error)
  }
};

const createToken = (id) => {
  return jwt.sign({ id }, process.env.JWT_SECRET);
};

// register user
const registerUser = async (req, res, next) => {
  const { name, password, email } = req.body;
  try {
    // checking if user already exists
    const exists = await userModel.findOne({ email });
    if (exists) {
      throw new UnauthorizedError(`The user with email ${email} has already been registered`)
    }

    // validating email format and password
    if (!validator.isEmail(email)) {
      throw new BadRequestError(`The field "email" must be a valid email. Given email was ${email}`)
    }

    if (password.length < 8) {
      throw new BadRequestError("Please enter a strong password")
    }

    // hashing user password
    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(password, salt);

    const newUser = new userModel({
      name: name,
      email: email,
      password: hashedPassword,
    });

    const user = await newUser.save();
    const token = createToken(user._id);
    res.json({ success: true, token });
  } catch (error) {
    if (!error instanceof BadRequestError && !error instanceof UnauthorizedError) {
      error = new InternalServerError("Unexpected error occurred. Please try again later")
    }
    next(error)
  }
};

module.exports = { loginUser, registerUser };
