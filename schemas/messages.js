const mongoose = require("mongoose");

const messageSchema = new mongoose.Schema(
  {
    from: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "user",
      required: true
    },
    to: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "user",
      required: true
    },
    messageContent: {
      type: { // Mình dùng 'type' lồng thế này vì 'type' là từ khóa của Mongoose
        type: String,
        enum: ["file", "text"], // Chỉ nhận 1 trong 2 giá trị này
        required: true
      },
      text: {
        type: String,
        required: true
      }
    }
  },
  {
    timestamps: true // Cái này CỰC KỲ QUAN TRỌNG để lát nữa mình làm router lấy "tin nhắn cuối cùng" (cần sort theo thời gian tạo)
  }
);

module.exports = mongoose.model("message", messageSchema);