// A3 #2. Could Artem start a movie at 04:00 UTC on 31 December 2026?
const at = ISODate("2026-12-31T04:00:00Z")
const user = db.users.findOne({_id: "u374",
    "subscription.startsAt": {$lte: at}, "subscription.endsAt": {$gt: at}},
    {displayName: 1, subscription: 1})
print(user?.displayName, user?.subscription.plan ?? "No access")
