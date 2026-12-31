// A3 #4. What is the average rating for The Empty Island?
const movie = db.titles.findOne({_id: "m14"})
const {sum, count} = movie.ratingStats
print(movie.name, count, "votes")
print("Average:", count ? (sum / count).toFixed(2) : "No ratings yet")
