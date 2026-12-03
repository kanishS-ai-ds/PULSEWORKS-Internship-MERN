
const mongoose=require("mongoose");
const userSchema = new mongoose.Schema({
  name: { 
    type: String, 
    required: true,
    trim: true 
  },
  email: { 
    type: String, 
    required: true, 
    unique: true,
    lowercase: true 
  },
  age: { 
    type: Number, 
    min: 18 
  },
  role:{
    type: String,
    enum: ['student','faculty']
  }
 
});


const User = mongoose.model('User', userSchema);

const newUser = await User.create({
  name: 'Kanish',
  email: 'kanish@gmail.com',
  age: 19,
  role: 'student'
});

const allUsers = await User.find();

const user = await User.findOne({ age:19 });

module.exports=User;


