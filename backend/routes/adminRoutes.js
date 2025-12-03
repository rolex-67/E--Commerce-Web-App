const express = require('express');
const { protect, admin } = require('../middleware/authmiddleware');
// FIX: Use require() for CommonJS and access default property if necessary
const User = require('../models/User').default; 

const router=express.Router()

//GET /api/admin/users
//GET all users (admin only)
router.get('/', protect, admin, async (_req, res) => {  
    try{
        // FIX: Fetch users from the database, not an undefined variable 'users'
        const users = await User.find({}).select('-password');
        res.json(users);
    } catch (error) {   
        console.log(error);
        res.status(500).json({ message: error.message });
    }
});

//POST api/admin/users
//Add a new user (admin only)
router.post('/', protect, admin, async (req, res) => {  
    try {
        const { name, email, password, role } = req.body;
        let user = await User.findOne({ email });
        if(user){
            return res.status(400).json({ message: "User already exists" });
        }
        user = new User({
            name,
            email,
            password,
            role: role || "customer",
        });
        await user.save();
        // Return the created user object, omitting the password
        res.status(201).json({ 
          message: "User created successfully",
          user: { _id: user._id, name: user.name, email: user.email, role: user.role } 
        });
    } catch (error) {   
        console.log(error);
        res.status(500).json({ message: error.message });
    }   
});



//PUT /api/admin/users/:id
//Update user by ID (admin only)
router.put('/:id', protect, admin, async (req, res) => {  
    try {
        const user = await User.findById(req.params.id);
        if(user){
            user.name = req.body.name || user.name;
            user.email = req.body.email || user.email;
            user.role = req.body.role || user.role;
            
            // FIX: Correctly save the found 'user' object and return the updated version
            const updatedUser = await user.save();
            
            res.json({message:"User updated successfully", user: updatedUser});
        } else {
            res.status(404).json({ message: "User not found" });
        }
    } catch (error) {   
        console.log(error);
        res.status(500).json({ message: error.message });
    }
});


//Route DELETE/api/admin/users/:id
//Delete user by ID(admin only)
router.delete('/:id', protect, admin, async (req, res) => {     
    try {
        const user = await User.findById(req.params.id);
        if(user){
            await user.deleteOne();
            res.json({ message: "User removed successfully" });
        }
        else{
            res.status(404).json({ message: "User not found" });
        }
    } catch (error) {   
        console.log(error);
        res.status(500).json({ message: error.message });
    }
});

module.exports=router;