const mongoose = require("mongoose");
const Listing = require("./models/Listing");

mongoose.connect("mongodb://127.0.0.1:27017/voyageiq");

async function seed() {
  await Listing.deleteMany();

  const data = await Listing.insertMany([
    {
      title: "Sakura Garden Inn",
      location: "Tokyo",
      price: 145,
      image: ""
    },
    {
      title: "Oceanview Hostel",
      location: "Miami",
      price: 45,
      image: ""
    },
    {
      title: "Paris Studio",
      location: "Paris",
      price: 118,
      image: ""
    }
  ]);

  console.log("Inserted Listings:");
  console.log(data);

  process.exit();
}

seed();