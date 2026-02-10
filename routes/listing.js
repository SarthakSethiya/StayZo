const express= require("express");
const router= express.Router();
const wrapAsync= require("../utils/wrapAsync");
const Listing = require("../models/listing.js");
const {isLoggedIn, isOwner, validateListing}= require("../middleware.js");



router.get("/", async (req, res) => {
    const allListings= await Listing.find({});
    res.render("listings/index.ejs", {allListings});
 });

 router.get("/new", isLoggedIn ,(req,res) => {
   res.render("listings/new.ejs");
 });

 router.get("/:id", async(req, res) => {
    let {id}= req.params;
    const listing= await Listing.findById(id)
      .populate({
         path: "reviews", 
         populate:{
            path:"author",
         },
      }).populate("owner");
      
    if(!listing){
      req.flash("error", "Listing you requested for does not exist");
      res.render("/listings");
    }
    console.log(listing);
    res.render("listings/show.ejs", {listing});
 });

 router.post("/", isLoggedIn ,validateListing, async(req, res, next) => {
       console.log(req.body);
       const newListing= new Listing(req.body.listing);
       newListing.owner= req.user._id;
       await newListing.save();
       req.flash("success", "New Listing Created!");
       res.redirect("/listings");
      //  res.send(req.body);
   }
);
 
  router.get("/:id/edit", isLoggedIn, isOwner, async(req,res) => {
     let {id}= req.params;
     const listing= await Listing.findById(id);
     if(!listing){
         req.flash("error", "Listing you requested for does not exist!");
         res.redirect("/listings");
     }
     res.render("listings/edit.ejs", {listing});
  });
 
  router.put("/:id", isLoggedIn, isOwner, validateListing, async(req,res)=>{
       
       let {id}= req.params; 
       await Listing.findByIdAndUpdate(id, {...req.body.listing});

       req.flash("success", "Listing Updated!");
       res.redirect("/listings");
   });
 
  router.delete("/:id", isLoggedIn, isOwner, async(req, res) => {
     let {id}= req.params;
     let deleteListings= await Listing.findByIdAndDelete(id);
     console.log(deleteListings);
     req.flash("success", "Listing Deleted!");
     res.redirect("/listings");
  });

  module.exports= router;