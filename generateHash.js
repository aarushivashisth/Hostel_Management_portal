const bcrypt = require("bcrypt");

// Get the password from command line arguments
const passwordToHash = process.argv[2];

if (!passwordToHash) {
    console.log("Please provide a password to hash.");
    process.exit();
}

// Generate hash with 10 salt rounds
bcrypt.hash(passwordToHash, 10)
    .then(hash => {
        console.log(`Hashed password for '${passwordToHash}':`);
        console.log(hash);
    })
    .catch(err => {
        console.error("Error hashing password:", err);
    });
