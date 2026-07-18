import app from "./app.js";

const PORT = process.env.PORT || 5000;

const server = app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});

server.on("error", (error) => {
  if (error.code === "EADDRINUSE") {
    console.error(
      `Port ${PORT} is already in use. Close the other server terminal or free port ${PORT}, then restart.`,
    );
  } else {
    console.error("Server failed to start:", error.message);
  }
  process.exit(1);
});
