# Changelog

Every change to Wildcat Wayfare that users could notice. Use a `## YYYY-MM-DD — Title` heading, then one `- ` bullet per change. Mention the feedback that prompted a change when there was some.

## 2026-12-02 — Edit plans, and find a ride to trips away

- Hosts can edit a plan after posting it: what, where, when, how many can join, cost and details. People who joined stay joined, and the plan shows an "Edited" tag. A host can't set fewer spots than the people already going.
- Trips away now show how to get there: rides to the plan's town on the day or up to 3 days before, with a "See rides" link that opens Rides already searched for that town. If you're already driving or riding there, the plan says so.
- When there are no rides yet, "Offer a ride" opens the ride form with the destination and day already filled in.
- For a trip away, "Where" is now required and asks for the town, so rides can be matched to it.

## 2026-12-02 — Find people to spend break with

The app is now about not spending break alone. Rides are one part of it.

- New home page, Break plans: students post things to do over break (on campus, in Chicago, or a trip away) and others tap "I'm in". Hosts can cancel, and everyone going is told.
- New People page: students who'll be in the same place over break, with shared interests first and a "Say hi" email link. You can hide yourself from it.
- Profiles now ask where you'll be over break (staying on campus, going home, or traveling, and the city) and what you're into. Existing students are asked once on their next visit.
- Plans show the host's profile and who's going, and people in a plan get an "email the group" link.
- Rides moved to their own tab.

## 2026-12-02 — Rides only, with more to trust

Changes from the first round of user feedback.

- The app is now only about sharing rides. Compare, Budget and Stay are gone (feedback: "unsure if it's a transportation or planning app").
- New students fill in a short profile (name, year, major, a line about themselves) before seeing rides.
- Ride cards show the driver's profile, a "Verified NU student" badge, the car, and who's already riding (most feedback asked about safety and trust).
- Riders and drivers on the same ride get an "email the car" link, and riders can share trip details with a friend.
- Drivers can post the drive back at the same time ("How does the person come back home?"). Search now matches where a ride starts or ends.
- Prices are labelled as fixed: a rider's price never goes up if seats stay empty. Drivers see how much a full car pays them back.
- A cancelled trip stays visible to its riders, marked cancelled, instead of disappearing.
- A "Your rides" section shows what's coming up: leaving tomorrow, seats filled, or cancelled by the driver.
- Sample rides go to Madison, Detroit and Minneapolis instead of Dallas.

## 2026-12-02 — First version

- Sign in with a Northwestern Google account
- Rides: post a drive with open seats and a total cost; the app shows each person's share
- Join or leave a ride; drivers can cancel a trip
- Compare: shared rides next to flight, train and bus fares the student enters, plus staying on campus
- Budget: joined rides are added automatically, plus other costs, against a break budget
- Stay: students post free or cheap things to do over break
- Feedback button on every page (saved to Firestore)
- Firebase Analytics events for the funnel: sign-in page views by `?ref=` source, sign-ups, logins, and key actions
