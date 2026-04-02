const express = require("express");
const router = express.Router();
const messageModel = require("../schemas/messages");
const { checkLogin } = require("../utils/authHandler");

const mongoose = require("mongoose"); 

router.get("/", checkLogin, async function (req, res, next) {
  try {
    
    let currentUserId = new mongoose.Types.ObjectId(req.user._id);

    let recentMessages = await messageModel.aggregate([
      
      {
        $match: {
          $or: [{ from: currentUserId }, { to: currentUserId }]
        }
      },
      
      {
        $sort: { createdAt: -1 }
      },
      
      {
        $group: {
          _id: {
           
            $cond: {
              if: { $eq: ["$from", currentUserId] },
              then: "$to",
              else: "$from"
            }
          },
          
          lastMessage: { $first: "$$ROOT" } 
        }
      },

      {
        $replaceRoot: { newRoot: "$lastMessage" }
      },

      {
        $sort: { createdAt: -1 }
      }
    ]);

    res.send(recentMessages);
  } catch (error) {
    res.status(500).send({ message: error.message });
  }
});

router.post("/", checkLogin, async function (req, res, next) {
  try {

    const { to, type, text } = req.body;

    if (!to || !type || !text) {
      return res.status(400).send({ message: "Thiếu thông tin to, type hoặc text" });
    }

    if (!["text", "file"].includes(type)) {
      return res.status(400).send({ message: "Type chỉ được là 'text' hoặc 'file'" });
    }

    const fromId = req.user._id;

    const newMessage = new messageModel({
      from: fromId,
      to: to,
      messageContent: {
        type: type,
        text: text 
      }
    });

    await newMessage.save();
    res.status(201).send(newMessage);

  } catch (error) {
    res.status(500).send({ message: error.message });
  }
});
// GET /:userID : Lấy lịch sử trò chuyện giữa user hiện tại và 1 user khác
router.get("/:id", checkLogin, async function (req, res, next) {
  try {
    let currentUserId = req.user._id; // ID của user đang đăng nhập
    let targetUserId = req.params.id; // ID của người đang chat cùng (lấy từ trên URL)

    // Tìm tất cả tin nhắn thỏa mãn 1 trong 2 điều kiện
    let chatHistory = await messageModel.find({
      $or: [
        { from: currentUserId, to: targetUserId }, // Mình gửi cho họ
        { from: targetUserId, to: currentUserId }  // Họ gửi cho mình
      ]
    }).sort({ createdAt: 1 }); 
    // sort { createdAt: 1 } để sắp xếp tin nhắn cũ xếp trên, mới xếp dưới (giống hệt các app chat)

    res.send(chatHistory);
  } catch (error) {
    res.status(500).send({ message: error.message });
  }
});
module.exports = router;