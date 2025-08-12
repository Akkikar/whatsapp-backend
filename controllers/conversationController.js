import Conversation from "../models/Conversation.js";
import User from "../models/User.js";
import Message from "../models/Message.js";

export const createConversations = async (req,res)=>{

    const newConversation=new Conversation({
        members:[req.body.senderId,req.body.receiverId]
    })

    try{
        const savedConversation=await newConversation.save()
        res.status(200).json(savedConversation);
    }
    catch(err){
        res.status(500).json(err);
    }
}

export const getConversation = async (req, res) => {
  const userId = req.params.userId;

  try {
    const conversation = await Conversation.find({
      members: { $in: [userId] }
    });
    
    

    if (!conversation) {
      return res.status(404).json({ message: "No conversation found" });
    }


    function formatLastMessageTime(isoTime) {
        const now = new Date();
        const messageDate = new Date(isoTime);
        const diffMs = now - messageDate;
        const diffDays = diffMs / (1000 * 60 * 60 * 24);

        if (diffDays < 1) {
            return messageDate.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
        } else if (diffDays < 2) {
            return "Yesterday";
        } else {
            return messageDate.toLocaleDateString('en-US', { month: '2-digit', day: '2-digit', year: '2-digit' });
        }
    }

    const results = await Promise.all(
      conversation.map(async (conv) => {
        const otherUserId = conv.members.find(id => id.toString() !== userId);
        const otherUser = await User.findById(otherUserId).select("name");
        const wa_id = await User.findById(otherUser).select("wa_id");

        const lastMsgDoc = await Message.findOne({ conversationId: conv._id.toString() })
          .select("text createdAt -_id")
          .sort({ createdAt: -1 });

        return {
          conversationId: conv._id.toString(),
          otherUserName: otherUser?.name || "Unknown User",
          lastMessage: lastMsgDoc?.text || "",
          lastMessageTime: lastMsgDoc ? formatLastMessageTime(lastMsgDoc.createdAt) : null,
          wa_id:wa_id.wa_id || "",
          otherUserId:otherUserId
        };
      })
    );
    
    

    res.status(200).json(results);

  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};