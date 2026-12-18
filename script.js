const API_URL = 'http://localhost:3000/api/students';

const supabaseUrl = 'YOUR_SUPABASE_URL';
const supabaseKey = 'YOUR_ANON_KEY';
const _supabase = supabase.createClient(supabaseUrl, supabaseKey);

let allUsers = [];
// ១. ទាញទិន្នន័យពី Backend មកបង្ហាញក្នុងតារាង
async function loadStudents() {
    try {
        const res = await fetch(API_URL);
        const students = await res.json();

        studentTableBody.innerHTML = '';
        students.forEach((student) => {
            const row = document.createElement('tr');
            row.innerHTML = `
                <td>${student.id}</td>
                <td>${student.name}</td>
                <td>${student.gender}</td>
                <td>${student.grade}</td>
                <td>
                    <button class="btn-delete" onclick="deleteStudent('${student.id}')">លុប</button>
                </td>
            `;
            studentTableBody.appendChild(row);
        });

        totalStudentsEl.textContent = students.length;
    } catch (error) {
        console.error('មានបញ្ហាក្នុងការទាញទិន្នន័យ:', error);
    }
}

// ២. បញ្ជូនទិន្នន័យសិស្សថ្មីទៅ Backend
studentForm.addEventListener('submit', async function(e) {
    e.preventDefault();

    const name = document.getElementById('studentName').value;
    const gender = document.getElementById('studentGender').value;
    const grade = document.getElementById('studentGrade').value;

    try {
        await fetch(API_URL, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ name, gender, grade })
        });

        studentForm.reset();
        loadStudents(); // ទាញទិន្នន័យថ្មីមកបង្ហាញ
    } catch (error) {
        console.error('មិនអាចបន្ថែមសិស្សបានទេ:', error);
    }
});

// ៣. លុបសិស្សតាមរយៈ Backend API
async function submitNewUser(event) {
  event.preventDefault(); // ការពារកុំឱ្យទំព័រ Refresh ឡើងវិញ

  const submitBtn = document.getElementById('submit-btn');
  submitBtn.disabled = true;
  submitBtn.textContent = 'កំពុងរក្សាទុក...';

  // ១. ប្រមូលទិន្នន័យពី Form ឱ្យត្រូវនឹងឈ្មោះ Column ក្នុង Table Supabase
  // (ឧទាហរណ៍៖ ក្នុង Supabase មាន Column: name, email, company, city)
  const newUserPayload = {
    name: document.getElementById('input-name').value.trim(),
    email: document.getElementById('input-email').value.trim(),
    company: document.getElementById('input-company').value.trim() || 'មិនបានបញ្ជាក់',
    city: document.getElementById('input-city').value.trim() || 'មិនបានបញ្ជាក់'
  };

  try {
    // ២. រក្សាទុកចូល Supabase ដោយប្រើ .insert() និង .select() ដើម្បីទាញយកជួរដែលទើបបង្កើតមកវិញ
    const { data, error } = await _supabase
      .from('users') // ប្តូរទៅជាឈ្មោះ Table ពិតប្រាកដរបស់អ្នក (ឧ. 'students')
      .insert([newUserPayload])
      .select();

    if (error) throw error;

    // ៣. បន្ថែមទិន្នន័យថ្មីដែលបានរក្សាទុកជោគជ័យ (មាន id ពិតពី Database) ចូលទៅក្នុងតារាង
    const createdUser = data[0];
    allUsers.unshift(createdUser);

    document.getElementById('stat-total').textContent = allUsers.length;
    renderTable(allUsers);
    closeModal();
    alert('រក្សាទុកទិន្នន័យចូល Supabase បានជោគជ័យ!');
  } catch (error) {
    alert('មានបញ្ហាក្នុងការរក្សាទុក៖ ' + error.message);
  } finally {
    submitBtn.disabled = false;
    submitBtn.textContent = 'រក្សាទុកទិន្នន័យ';
  }
}

// ហៅមុខងារដំបូងពេលបើកទំព័រ
loadStudents();