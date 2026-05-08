window.onload = init;
var token = null;
var headers = {};

function init() {
    token = localStorage.getItem("token");
    if (!token) {
        window.location.href = "login.html";
        return;
    }
    headers = {
        headers: {
            'Authorization': 'Bearer ' + token,
            'Content-Type': 'application/json'
        }
    };
    loadEmployees();

    // Configurar botón guardar del modal
    document.getElementById('saveBtn').addEventListener('click', saveEmployee);

    // Cerrar modal al hacer clic fuera del contenido
    document.getElementById('employeeModal').addEventListener('click', function(e) {
        if (e.target === this) {
            closeModal();
        }
    });
}

function logout() {
    localStorage.clear();
    window.location.href = "login.html";
}

// --- Funciones del modal nativo ---
function openModal() {
    document.getElementById('employeeModal').classList.add('show');
}

function closeModal() {
    document.getElementById('employeeModal').classList.remove('show');
}

// Cargar empleados (con búsqueda opcional)
function loadEmployees() {
    var name = document.getElementById('searchInput').value.trim();
    var url = 'http://localhost:3000/employees';
    if (name) {
        url += '?name=' + encodeURIComponent(name);
    }

    axios.get(url, headers)
        .then(function(res) {
            if (res.data.code === 200) {
                displayEmployees(res.data.message);
            } else {
                alert('Error al cargar empleados');
            }
        })
        .catch(function(err) {
            console.log(err);
            alert('Error de conexión');
        });
}

function displayEmployees(employees) {
    var tbody = document.getElementById('employeesTableBody');
    tbody.innerHTML = '';

    employees.forEach(function(emp) {
        var row = `<tr>
            <td>${emp.emp_id}</td>
            <td>${emp.emp_first_name}</td>
            <td>${emp.emp_last_name}</td>
            <td>${emp.emp_phone || '-'}</td>
            <td>${emp.emp_email}</td>
            <td>${emp.emp_address || '-'}</td>
            <td class="actions">
                <button class="btn btn-sm btn-warning" onclick="editEmployee(${emp.emp_id})">Editar</button>
                <button class="btn btn-sm btn-danger" onclick="deleteEmployee(${emp.emp_id})">Eliminar</button>
            </td>
        </tr>`;
        tbody.innerHTML += row;
    });
}

// Abrir modal para crear empleado
function openCreateModal() {
    document.getElementById('employeeForm').reset();
    document.getElementById('empId').value = '';
    document.getElementById('modalTitle').textContent = 'Nuevo empleado';
    openModal();  // Mostrar modal nativo
}

// Editar empleado (cargar datos en el modal)
function editEmployee(id) {
    axios.get(`http://localhost:3000/employees/${id}`, headers)
        .then(function(res) {
            if (res.data.code === 200 && res.data.message.length > 0) {
                var emp = res.data.message[0];
                document.getElementById('empId').value = emp.emp_id;
                document.getElementById('empFirstName').value = emp.emp_first_name;
                document.getElementById('empLastName').value = emp.emp_last_name;
                document.getElementById('empPhone').value = emp.emp_phone || '';
                document.getElementById('empEmail').value = emp.emp_email;
                document.getElementById('empAddress').value = emp.emp_address || '';
                document.getElementById('modalTitle').textContent = 'Editar empleado';
                openModal();  // Mostrar modal nativo
            }
        })
        .catch(function(err) {
            console.log(err);
            alert('Error al obtener empleado');
        });
}

// Guardar (crear o actualizar)
function saveEmployee() {
    var id = document.getElementById('empId').value;
    var data = {
        emp_first_name: document.getElementById('empFirstName').value,
        emp_last_name: document.getElementById('empLastName').value,
        emp_phone: document.getElementById('empPhone').value,
        emp_email: document.getElementById('empEmail').value,
        emp_address: document.getElementById('empAddress').value
    };

    var method = id ? 'put' : 'post';
    var url = id ? `http://localhost:3000/employees/${id}` : 'http://localhost:3000/employees';

    axios({
        method: method,
        url: url,
        data: data,
        headers: headers.headers
    })
    .then(function(res) {
        if (res.data.code === 201 || res.data.code === 200) {
            closeModal();  // Ocultar modal nativo
            loadEmployees();
        } else {
            alert(res.data.message || 'Error al guardar');
        }
    })
    .catch(function(err) {
        console.log(err);
        alert('Error: ' + (err.response?.data?.message || err.message));
    });
}

// Eliminar empleado
function deleteEmployee(id) {
    if (!confirm('¿Está seguro de eliminar este empleado?')) return;

    axios.delete(`http://localhost:3000/employees/${id}`, headers)
        .then(function(res) {
            if (res.data.code === 200) {
                loadEmployees();
            } else {
                alert(res.data.message || 'Error al eliminar');
            }
        })
        .catch(function(err) {
            console.log(err);
            alert('Error al eliminar');
        });
}