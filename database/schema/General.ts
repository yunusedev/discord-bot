import mongoose from "mongoose";

const GeneralSchema = new mongoose.Schema({
  guild: String,
  register: {
    boy: { type: String, default:null },
    girl: { type: String, default:null },
    staff: { type: String, default:null },
    non_registered: { type: String, default:null },
    autorole: { type: Boolean, default: false },
    embed: { type: Boolean, default:true },
    embed_color: { type: String, default:null },
    channel: { type:String, default:null },
    log: { type: String, default:null },
    message: { type: String, default:null },
    tag: {type:String, default:null}
  },
});

export default mongoose.model("generalSchema", GeneralSchema);
