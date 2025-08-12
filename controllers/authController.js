import User from "../models/User.js";

export const loginUser = async (req, res) => {
  try {
    const { wa_id, name, avatar } = req.body;

    let user = await User.findOne({ wa_id });
    if (user) {
      user.name = name;
      if (avatar) user.avatar = avatar;
      await user.save();
    } else {
      user = await User.create({ wa_id, name, avatar });
    }

    res.json(user);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

export const getUsers = async (req,res)=>{
    const query = req.query.q;
  if (!query) return res.status(400).json({ error: 'No search term provided' });

  try {
    const users = await User.find({
      $or: [
        { name: { $regex: query, $options: 'i' } },
        { wa_id: { $regex: query, $options: 'i' } }
      ]
    }).select('-password');

    res.json(users);
  } catch (err) {
    res.status(500).json({ error: 'Server error' });
  }
}
