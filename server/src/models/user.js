// 4.15: the user model.
//
// 4.16: a user has a username, a name, a password and a list of blogs.
//
// 4.21: the password is stored hashed, never in clear.
import bcrypt from 'bcryptjs'
import mongoose from 'mongoose'

const userSchema = new mongoose.Schema({
  username: { type: String, required: true, unique: true },
  name: { type: String, required: true },
  passwordHash: { type: String, required: true },
  blogs: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Blog' }],
})

userSchema.methods.toSafeObject = function toSafeObject() {
  return {
    id: this._id.toString(),
    username: this.username,
    name: this.name,
    blogs: this.blogs.map((blog) => (blog && blog._id ? blog._id.toString() : blog)),
  }
}

userSchema.pre('save', async function hashPassword(next) {
  if (!this.isModified('passwordHash')) {
    next()
    return
  }
  const salt = await bcrypt.genSalt(10)
  this.passwordHash = await bcrypt.hash(this.passwordHash, salt)
  next()
})

export const User = mongoose.model('User', userSchema)
