// A3 #6. How do I remove just the three test entries from Artem's history?
const result = db.watch_history.deleteMany({
    userId: "u374", state: "open",
    _id: {$in: ["w9001", "w9002", "w9003"]}
})
print("Removed:", result.deletedCount)
