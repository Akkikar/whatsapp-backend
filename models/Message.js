import mongoose from "mongoose";

const messageSchema=mongoose.Schema({
  conversationId:{
    type:String
  },
  sender:{
    type:String
  },
  text:{
    type:String
  },
  status: {
    type: String,
    enum: ['sent', 'delivered', 'read'],
    default: 'sent'
  }
},{timestamps:true})

const Message=mongoose.model('processed_messages',messageSchema);

export default Message;