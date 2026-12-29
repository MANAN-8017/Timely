const dns = require("node:dns");

dns.setServers([
    "8.8.8.8",
    "8.8.4.4"
]);

console.log("DNS servers:", dns.getServers());

require("dotenv").config();
require("./config/db")();

const app = require("./app");
const PORT = process.env.PORT || 8000;

try {
    app.listen(PORT, () => {
        console.log(`Server is running on http://localhost:${PORT}`);
    });
}
catch (error) {
    console.error("Error starting the server:", error);
}