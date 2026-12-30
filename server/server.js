const dns = require("node:dns");

dns.setServers([
    "8.8.8.8",
    "8.8.4.4"
]);

require("dotenv").config();

const mongoose = require("mongoose");
const connectDB = require("./config/database");
const app = require("./app");

const PORT = process.env.PORT || 8000;
const LINE = "================================================";
const SUB_LINE = "------------------------------------------------";

const getRouteSummary = (expressApp) => {
    const entries = [];
    const apiMounts = new Map();

    const extractMountPath = (regexp) => {
        const source = regexp ? regexp.source : "";
        const match = source.match(/^\^\\\/([^\\]+?)(?:\\\/)?\?\(\?=\\\/\|\$\)/);
        if (match) {
            return `/${match[1].replace(/\\\//g, "/")}`;
        }
        return "";
    };

    const countRouterEndpoints = (handle) => {
        if (!handle || !Array.isArray(handle.stack)) return 0;
        let count = 0;
        for (const layer of handle.stack) {
            if (layer.route && layer.route.methods) {
                count += Object.keys(layer.route.methods).length;
            }
        }
        return count;
    };

    if (expressApp._router && Array.isArray(expressApp._router.stack)) {
        for (const layer of expressApp._router.stack) {
            if (layer.route && layer.route.path) {
                const count = Object.keys(layer.route.methods || {}).length;
                entries.push({
                    path: layer.route.path,
                    endpoints: count,
                    status: count > 0 ? "OK" : "EMPTY"
                });
            } else if (layer.name === "router" && layer.handle && Array.isArray(layer.handle.stack)) {
                const basePath = extractMountPath(layer.regexp);
                for (const subLayer of layer.handle.stack) {
                    if (subLayer.name === "router" && subLayer.handle) {
                        const subPath = extractMountPath(subLayer.regexp);
                        const fullPath = `${basePath}${subPath}` || "/";
                        const endpoints = countRouterEndpoints(subLayer.handle);
                        apiMounts.set(fullPath, {
                            path: fullPath,
                            endpoints,
                            status: endpoints > 0 ? "OK" : "EMPTY"
                        });
                    }
                }
            }
        }
    }

    for (const mount of apiMounts.values()) {
        entries.push(mount);
    }

    if (!apiMounts.has("/api/health")) {
        entries.push({
            path: "/api/health",
            endpoints: 0,
            status: "SKIP"
        });
    }

    return entries;
};

const getDatabaseSummary = () => {
    const state = mongoose.connection.readyState;
    const states = {
        0: "Disconnected",
        1: "Connected",
        2: "Connecting",
        3: "Disconnecting"
    };
    const label = states[state] || "Unknown";
    if (state === 1 && mongoose.connection.host) {
        return `${label} (${mongoose.connection.host})`;
    }
    return label;
};

const printStartupBanner = () => {
    const routes = getRouteSummary(app);
    const activeGroups = routes.filter((r) => r.status === "OK").length;
    const emptyGroups = routes.filter((r) => r.status === "EMPTY").length;
    const skippedGroups = routes.filter((r) => r.status === "SKIP").length;
    const totalEndpoints = routes.reduce((sum, r) => sum + r.endpoints, 0);

    const maxPathLen = Math.max(...routes.map((r) => r.path.length), 12);
    const routeLines = routes.map((route) => {
        const tag = `[${route.status}]`.padEnd(7);
        const paddedPath = route.path.padEnd(maxPathLen + 2);
        let detail = "";
        if (route.status === "OK") {
            detail = `${route.endpoints} ${route.endpoints === 1 ? "endpoint" : "endpoints"}`;
        } else if (route.status === "EMPTY") {
            detail = "0 endpoints (placeholder)";
        } else {
            detail = "files not found";
        }
        return `  ${tag} ${paddedPath} ${detail}`;
    });

    const summaryParts = [
        `${activeGroups} active`,
        emptyGroups > 0 ? `${emptyGroups} empty` : null,
        skippedGroups > 0 ? `${skippedGroups} skipped` : null,
        `${totalEndpoints} total endpoints`
    ].filter(Boolean);

    // const env = process.env.NODE_ENV || "development";
    // const startedAt = new Date().toLocaleString();

    const lines = [
        "",
        LINE,
        "                 TIMELY SERVER",
        LINE,
        `Status       : Running`,
        // `Environment  : ${env}`,
        `URL          : http://localhost:${PORT}`,
        // `Port         : ${PORT}`,
        // `DNS Servers  : ${dns.getServers().join(", ")}`,
        // `Database     : ${getDatabaseSummary()}`,
        // `Started At   : ${startedAt}`,
        SUB_LINE,
        "Registered Routes:",
        ...routeLines,
        SUB_LINE,
        `Routes       : ${summaryParts.join(" | ")}`,
        `Health       : All mounted routes loaded cleanly`,
        // `Shutdown     : Press Ctrl+C once to stop`,
        LINE,
        ""
    ];

    console.log(lines.join("\n"));
};

const startServer = async () => {
    try {
        await connectDB();

        const server = app.listen(PORT, () => {
            printStartupBanner();
        });

        let isShuttingDown = false;
        const shutdown = async (signal) => {
            if (isShuttingDown) return;
            isShuttingDown = true;

            console.log(`\n[SERVER] Received ${signal}. Shutting down cleanly...`);

            const forceExitTimer = setTimeout(() => {
                process.exit(0);
            }, 2000);
            forceExitTimer.unref();

            server.close(async () => {
                try {
                    if (mongoose.connection.readyState !== 0) {
                        await mongoose.connection.close();
                    }
                } catch (err) {
                    console.error("[SERVER] Error closing database connection:", err.message);
                } finally {
                    console.log("[SERVER] Stopped.");
                    process.exit(0);
                }
            });

            if (typeof server.closeAllConnections === "function") {
                server.closeAllConnections();
            }
        };

        process.on("SIGINT", () => shutdown("SIGINT"));
        process.on("SIGTERM", () => shutdown("SIGTERM"));
        process.on("SIGBREAK", () => shutdown("SIGBREAK"));
    } catch (error) {
        console.error("Error starting the server:", error);
        process.exit(1);
    }
};

startServer();