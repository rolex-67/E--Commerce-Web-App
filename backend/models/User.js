import mongoose from "mongoose";
import bcrypt from "bcryptjs";

const userSchema=new mongoose.Schema(
    {
        name:{
            type:String,
            required:true,
            trim:true,
        },
        email:{
            // 🐛 FIX 1: Corrected typo 'typr' to 'type'
            type:String, 
            required:true,
            unique:true,
            trim:true,
            match:[/.+\@.+\..+/,"PLease enter a valid email address"],
        },
        password:{
        type:String,
        required:true,
        minLength: 6,
        },
        role:{
            type:String,
            // 🐛 FIX 2: Removed extra comma inside the enum array value
            enum:["customer", "admin"], 
            default:"customer"
        }
    },
    {timestamps:true}
)

userSchema.pre("save", async function(next) {
    if(!this.isModified("password")) return next();
    const salt = await bcrypt.genSalt(10);
    this.password = await bcrypt.hash(this.password, salt);
    next();
}

) 

userSchema.methods.matchPassword = async function(enteredPassword) {
    return await bcrypt.compare(enteredPassword, this.password);
}




const User = mongoose.model("User", userSchema);

export default User;