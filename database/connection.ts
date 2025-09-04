import mongoose from "mongoose";
import { mongo } from "../configs/config.json"
export function connectMongoose() {
    mongoose.connect(mongo as string).then(() => {
        console.log("Mongoose bağlantısı başarı ile sonuçlandı")
    }).catch((e) => {
        console.error(e)
    })
}