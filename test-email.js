async function testForgot() {
  const res = await fetch('http://localhost:3000/api/auth/forgot-password', {
    method: 'POST',
    headers: {'Content-Type': 'application/json'},
    body: JSON.stringify({email: 'arbabmirza245@gmail.com'})
  });
  const data = await res.json();
  console.log(data);
}
testForgot();
