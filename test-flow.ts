async function test() {
  const email = "test" + Date.now() + "@gmail.com";
  const password = "Password123!";
  
  console.log("Registering...", email);
  const regRes = await fetch("http://0.0.0.0:3000/api/auth/register", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ email, password, role: "student", fullName: "Test User", universityName: "FAST", department: "CS", batchYear: "2024" })
  });
  console.log("Reg status:", regRes.status, await regRes.text());
  
  console.log("Logging in...");
  const loginRes = await fetch("http://0.0.0.0:3000/api/auth/login", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ email, password })
  });
  console.log("Login status:", loginRes.status, await loginRes.text());
}
test().catch(console.error);
