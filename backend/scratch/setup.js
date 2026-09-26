const run = async () => {
    const res = await fetch('http://localhost:3000/api/auth/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ phone_number: '9800000000', name: 'Admin Staff', password: 'password123', ward_id: 1 })
    });
    const data = await res.json();
    console.log(data);
};
run();
