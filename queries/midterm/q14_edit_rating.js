// A3 #8. What happens to the average if a viewer changes 4 stars to 5?
db.ratings.updateOne({_id: "r41", userId: "u409", titleId: "m14", score: 4},
    {$set: {score: NumberInt(5), updatedAt: ISODate("2026-12-31T07:00:00Z")}})
const stats = db.ratings.aggregate([
    {$match: {titleId: "m14"}},
    {$group: {_id: null, sum: {$sum: "$score"}, count: {$sum: 1}}}
]).next()
db.titles.updateOne({_id: "m14"}, {$set: {ratingStats: {
    sum: NumberInt(stats.sum), count: NumberInt(stats.count)}}})
print("Sum:", stats.sum, "Votes:", stats.count)
