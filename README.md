Work for the campus IT project for St Marys using Node.js.

How to run:
1. Open 2 terminals
2. For the first terminal, do "cd backend", for the second terminal, do "cd frontend"
3. Do "npm install" for both terminals
3. Do "npm run dev" for both terminals
4. In the frontend write "o" then press enter to open the website.

HOW TO SET UP A STAFF AND ADMIN ACCOUNT (make sure you have mongoDB shell installed)
1. Open a new terminal
2. run "mongosh" in the terminal
3. run "use campus_service_desk"
4. To make your account staff, run
    "db.users.updateOne(
    { email: "Whatever-Email-You-Registered-With" },
    { $set: { role: "IT Staff" } }
    )"
5. To make your account admin, run
   "db.users.updateOne(
    { email: "Whatever-Email-You-Registered-With" },
    { $set: { role: "Administrator" } }
    )"


IMPORTANT:
There is a second collaborator on this project called "awibble", this account and FilipWojciuch are the same person, however I accidentally configured my email to be my personal email rather than my school email and didn't notice until it was too late.
