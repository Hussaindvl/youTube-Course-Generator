import mongoose from "mongoose";
const connectDB = async () =>{
    try {
        await mongoose.connect(process.env.MongoDbUrl)
        console.log(`Connected to Database ${mongoose.connection.host}`)
    } catch (error) {
        console.log("DB Error", error)
    }
}
export default connectDB;