window.onload = init;

function init() {
    // Si ya hay token, redirigir al panel
    if(localStorage.getItem("token")){
        window.location.href = "employees.html";
        return;
    }
    // El botón llama a la función login
}

function login() {
    var mail = document.getElementById('input-mail').value;
    var pass = document.getElementById('input-password').value;

    axios({
        method: 'post',
        url: 'http://localhost:3000/user/login',
        data: {
            user_mail: mail,
            user_password: pass
        }
    }).then(function(res) {
        console.log(res.data);
        if (res.data.code === 200) {
            localStorage.setItem("token", res.data.token);
            // Opcional: guardar datos del usuario
            localStorage.setItem("user", JSON.stringify(res.data.user));
            window.location.href = "employees.html";
        } else {
            alert("Usuario y/o contraseña incorrectos");
        }
    }).catch(function(err) {
        console.log(err);
        alert("Error: " + (err.response?.data?.message || err.message));
    });
}