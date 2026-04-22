const axios = require('axios');

async function test() {
    try {
        console.log("Fetching semester 9...");
        const res = await axios.get('http://localhost:8000/api/v1/semesters/9');
        const sem = res.data.data;
        
        console.log("Current semester 9 data:", sem);
        
        // Strip out T time
        const start_date = sem.start_date ? sem.start_date.split('T')[0] : sem.start_date;
        const end_date = sem.end_date ? sem.end_date.split('T')[0] : sem.end_date;
        const reg_start = sem.registration_start_date ? sem.registration_start_date.split('T')[0] : null;
        const reg_end = sem.registration_end_date ? sem.registration_end_date.split('T')[0] : null;

        const payload = {
            name: sem.name,
            type: sem.type,
            academic_year: sem.academic_year,
            start_date: start_date,
            end_date: end_date,
            registration_start_date: reg_start,
            registration_end_date: reg_end,
            is_active: sem.is_active
        };

        console.log("Sending update payload:", payload);

        const putRes = await axios.put('http://localhost:8000/api/v1/semesters/9', payload);
        console.log("Success!", putRes.data);
    } catch (e) {
        console.log("ERROR STATUS:", e.response?.status);
        console.log("ERROR DATA:", JSON.stringify(e.response?.data, null, 2));
    }
}

test();
