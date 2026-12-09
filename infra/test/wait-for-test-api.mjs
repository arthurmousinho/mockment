const deadline = Date.now() + 60_000;

while (Date.now() < deadline) {
  try {
    const response = await fetch("http://localhost:8081/", {
      signal: AbortSignal.timeout(1000),
    });
    if (response.ok) {
      const body = await response.json();
      if (
        body.message === "Welcome to @mockment/api" &&
        body.env === "test" &&
        body.database === "mockment_test" &&
        body.status === "ok"
      ) {
        console.log("Test API is ready.");
        process.exit(0);
      }
    }
  } catch {
    // The server may still be starting.
  }
  await new Promise((resolve) => setTimeout(resolve, 500));
}

console.error("Timed out waiting for the test API on localhost:8081.");
process.exitCode = 1;
