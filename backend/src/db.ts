import mongoose from "mongoose";

interface User {
  username: string;
  email: string;
  password: string;
}

const userSchema = new mongoose.Schema<User>({
  username: {
    type: String,
    required: true,
    unique: true,
  },
  email: {
    type: String,
    required: true,
  },
  password: {
    type: String,
    required: true,
  }
})

export const UserModel = mongoose.model("User",userSchema)

const contentSChema = new mongoose.Schema({
  title: {
    type: String,
  },
  link: {
    type: String,
  },
  tags: [{
    type: mongoose.Types.ObjectId,
    ref: 'Tag',
  }],
  userd: {
    type: mongoose.Types.ObjectId,
    ref: 'User',
    required: true,
  }
})

export const ContentModal = mongoose.model("Content",contentSChema)