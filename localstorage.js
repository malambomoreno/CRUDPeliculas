let USUARIOS = {
    admin:"admin123",
    usuario: "123456",
    demo:"demo"
}

let usuarioActual = null;
let peliculasGlobales = [];
let peliculasediccion = null;

document.addEventListener("DOMContentLoaded", ()=>{
 inicializarApp();
 eventos();

} );

function inicializarApp(){
   //veir si hay un usuario guardado en el localstorage o legeado
   let userlogin = localStorage.getItem("usuarioLogueado"); //obtener el usuario actual del localstorage
    if(userlogin){ //si hay un usuario logueado
        usuarioActual = JSON.parse (userlogin); //asignar el usuario actual
        mostrarDasboard(); //mostrar mensaje de bienvenida
    }

    //cargar usuarios registrados en el localstorage
    cargarUsuariosRegistrados();

    //cargar peliculas de ejemplo si no hay peliculas guardadas en el localstorage
    if(!localStorage.getItem("peliculas")){ //si no hay peliculas guardadas en el localstorage
        agregarPeliculaEjemplo(); //agregar peliculas de ejemplo al localstorage
    }
     

}

function cargarUsuariosRegistrados(){
    //obtener los usuarios registrados del localstorage y agregarlos al objeto USUARIOS
    let usuariosGuardados = JSON.parse(localStorage.getItem("usuariosRegistrados")) || {}; //obtener los usuarios guardados en localstorage o un objeto vacío si no hay ninguno
   if(usuariosGuardados){
    Object.assign(USUARIOS, usuariosGuardados); //combinar los usuarios guardados en localstorage con el objeto USUARIOS
   }
}

///Eventos del usuario *****///

function eventos(){
    document.getElementById("formLogin").addEventListener("submit", login);
    document.getElementById("btnLogout").addEventListener("click", logout);
    document.getElementById("btnLogin").addEventListener("click", () => {
        document.getElementById("loginSection").scrollIntoView({ behavior: 'smooth' });
    });
    document.getElementById("formRegistro").addEventListener("submit", registrar);
    document.getElementById("btnGuardarPelicula").addEventListener("click", guardarPelicula);
    
    // Event listeners para búsqueda y filtro
    let inputBuscar = document.getElementById("inputBuscar");
    let selectGenero = document.getElementById("selectGenero");
    
    if(inputBuscar){
        inputBuscar.addEventListener("input", filtrarPeliculas);
    }
    if(selectGenero){
        selectGenero.addEventListener("change", filtrarPeliculas);
    }
}




///---------funciones------------------///
function login(e){
    e.preventDefault(); //prevenir el comportamiento por defecto del formulario o evitar que recarge la pagina 
    let user = document.getElementById("inputUser").value; //obtener el valor del input de usuario
    let pass = document.getElementById("inputPassword").value; //obtener el valor del input de contraseña

    // Combinar usuarios hardcodeados con los guardados en localStorage
    let usuariosGuardados = JSON.parse(localStorage.getItem("usuariosRegistrados")) || {};
    let todosLosUsuarios = {...USUARIOS, ...usuariosGuardados};

    if(todosLosUsuarios[user] && todosLosUsuarios[user] === pass){ //verificar si el usuario existe y la contraseña es correcta
        usuarioActual = user; //asignar el usuario actual
        localStorage.setItem("usuarioLogueado", JSON.stringify(user)); //guardar el usuario actual en el localstorage
        mostrarDasboard(); //mostrar mensaje de bienvenida
        document.querySelector("#formLogin").reset(); //reiniciar el formulario
    } else {
        alert("Usuario o contraseña incorrectos"); //mostrar mensaje de error  
    }
}

function mostrarDasboard(){
    document.getElementById("loginSection").style.display = "none"; //ocultar la seccion de login
    document.getElementById("dashboard").style.display = "block"; //mostrar el dashboard
    document.getElementById("mainContent").style.display = "block"; //mostrar el contenido principal
    
    // Mostrar botones según el rol
    document.getElementById("btnLogout").style.display = "block";
    document.getElementById("btnLogin").style.display = "none";
    
    // Mostrar botón agregar para todos los usuarios logueados
    document.getElementById("btnAgregar").style.display = "block";
    cargarPeliculas(); //cargar las peliculas en el dashboard
    cargarCarrusel(peliculasGlobales); //cargar el carrusel con las peliculas recientes

}

function mostrarLogin(){
    document.getElementById("loginSection").style.display = "flex"; //mostrar la seccion de login
    document.getElementById("dashboard").style.display = "none"; //ocultar dashboard
    document.getElementById("mainContent").style.display = "none"; //ocultar contenido principal
    
    // Restaurar botones del navbar
    document.getElementById("btnLogout").style.display = "none";
    document.getElementById("btnLogin").style.display = "block";
    document.getElementById("btnAgregar").style.display = "none";
}

function logout(){
    let confirmLogout = confirm("¿Estás seguro que deseas cerrar sesión?"); //confirmar si el usuario desea cerrar sesión
    if(confirmLogout){
        usuarioActual = null; //reiniciar el usuario actual
        localStorage.removeItem("usuarioLogueado"); //eliminar el usuario logueado del localstorage
        mostrarLogin(); //mostrar pantalla de login
        document.querySelector("#formLogin").reset(); //reiniciar el formulario de login
    }   
}



/// ----funcion para agrear un usuario nuevo---///

function registrar(e){
    e.preventDefault(); //prevenir el comportamiento por defecto del formulario
    let nombre = document.getElementById("inputNombre").value.trim(); //obtener el valor del input de nombre y que no tenga espacios al inicio o al final
    let correo = document.getElementById("inputEmail").value.trim(); //obtener el valor del input de correo y que no tenga espacios al inicio o al final
    let usuario = document.getElementById("inputUserReg").value.trim(); //obtener el valor del input de usuario y que no tenga espacios al inicio o al final
    let pass = document.getElementById("inputPasswordReg").value.trim(); //obtener el valor del input de contraseña y que no tenga espacios al inicio o al final
    let confirmPass = document.getElementById("inputConfirmPassword").value.trim(); //obtener el valor del input de confirmación de contraseña y que no tenga espacios al inicio o al final

    //validar que los campos no esten vacios
    if(!nombre || !correo || !usuario || !pass || !confirmPass){ 
        alert("Todos los campos son obligatorios");
        return;
    }

    if(usuario.length < 4){ //validar que el usuario tenga al menos 4 caracteres
        alert("El usuario debe tener al menos 4 caracteres");
        return;
    }
    if(pass.length < 6){ //validar que la contraseña tenga al menos 6 caracteres
        alert("La contraseña debe tener al menos 6 caracteres");
        return;
    }
    if(pass !== confirmPass){ //validar que las contraseñas coincidan
        alert("Las contraseñas no coinciden");
        return;
    }

    // Combinar usuarios hardcodeados con los guardados para validar duplicados
    let usuariosExistentes = JSON.parse(localStorage.getItem("usuariosRegistrados")) || {}; //obtener los usuarios guardados en localstorage o un objeto vacío si no hay ninguno
    let todosLosUsuarios = {...USUARIOS, ...usuariosExistentes}; //combinar los usuarios hardcodeados con los guardados en localstorage para validar que el nuevo usuario no exista
    
    if(todosLosUsuarios[usuario]){ //validar que el usuario no exista
        alert("El usuario ya existe por favor elige otro nombre de usuario");
        return;
    }

    // Si pasa todas las validaciones, guardar el usuario
    USUARIOS[usuario] = pass;
    //Guardarlo en localstorage
    let usuariosGuardados = JSON.parse(localStorage.getItem("usuariosRegistrados")) || {};
    usuariosGuardados[usuario] = pass;
    localStorage.setItem("usuariosRegistrados", JSON.stringify(usuariosGuardados));
    //usuario registrado con exito
    alert("Usuario registrado con éxito 🆗😁😎, inicia sesion");
    //reiniciar el formulario de registro
    document.querySelector("#formRegistro").reset();
    //redireccionar a la seccion de login
    document.getElementById("login-tab").click();
}

///----funcion para agregar una pelicula de ejemplo---///

function agregarPeliculaEjemplo(){
    let peliculaEjemplo = [
        {
           id:1,
            titulo: "Inception",
            director: "Christopher Nolan",
            genero : "Ciencia Ficción",
            ano: 2010,
            calificacion: 8.8,
            resumen:"Un ladrón que roba secretos a través del uso de la tecnología de compartir sueños es dado la tarea inversa de plantar una idea en la mente de un CEO.",
            poster : "https://www.nolanfans.com/images/posters/inception/p4xfull.jpg"

        },
        {
            id:2,
            titulo: "The Shawshank Redemption",
            director: "Frank Darabont",
            genero : "Drama",
            ano: 1994,
            calificacion: 9.3,
            resumen:"Dos hombres encarcelados forman una amistad que les ayuda a sobrevivir a los horrores de la prisión y a encontrar la redención.",
            poster : "https://m.media-amazon.com/images/M/MV5BNDE3ODcxYzMtY2YzZC00NmNlLWJiNDMtZDViZWM2MzIxZDYwXkEyXkFqcGdeQXVyNjAwNDUxODI@._V1_.jpg"
        },

        {
            id:3,
            titulo: "The Godfather",
            director: "Francis Ford Coppola",
            genero : "Drama",
            ano: 1972,
            calificacion: 9.2,
            resumen:"La historia de la familia mafiosa Corleone, liderada por Vito Corleone, y su lucha por mantener el poder en el mundo del crimen organizado.",
            poster : "https://m.media-amazon.com/images/M/MV5BM2MyNjYxNmUtYTAwNi00MTYxLWJmNWYtYzZlODY3ZTk3OTFlXkEyXkFqcGdeQXVyNzkwMjQ5NzM@._V1_.jpg"
        }
    ];

    //guardar las peliculas de ejemplo en el localstorage
    localStorage.setItem("peliculas", JSON.stringify(peliculaEjemplo));

}

/***Cargar peliculas de ejemplo */

function cargarPeliculas(){
    let pelicula = localStorage.getItem("peliculas"); //obtener las peliculas del localstorage
    peliculasGlobales = JSON.parse(pelicula) || []; //asignar las peliculas a la variable global o un array vacío si no hay ninguna 
    //mostrar peliculas en el grid
    renderizarGrid(peliculasGlobales); //renderizar las peliculas en el dashboard 
}

//vamos a renderizar las peliculas en el dashboard
function renderizarGrid(pelis){
    let grid = document.getElementById("gridPeliculas"); //obtener el contenedor del grid
    let sinResultados = document.getElementById("sinResultados"); //obtener el mensaje de sin resultados
  if(pelis.length === 0){ //si hay peliculas para mostrar
    grid.innerHTML = ""; //limpiar el grid
    sinResultados.style.display = "block"; //mostrar el mensaje de sin resultados
    return;
  
}
    sinResultados.style.display = "none"; //ocultar el mensaje de sin resultados
    grid.innerHTML = pelis.map(p =>
        `
        <div class="col-md-6 col-lg-4  col-xl-3">
        <div class="movie-card">
            <img src="${p.poster}" class="movie-image" onerror="this.src='https://blocks.astratic.com/img/general-img-landscape.png';">
            <div class="movie-content">
               <h5 class="movie-title">${p.titulo}</h5>
               <span class="movie-genero"><strong>Genero:</strong> ${p.genero}</span>
               <div class ="movie-meta"> <b>${p.ano}</b> - ${p.director}</div>
               <div class ="movie-rating">⭐⭐ ${p.calificacion}/10   </div>
               <div class="movie-description"> ${p.resumen}</div>
               <div class="movie-actions"> 
                <button class="btn btn-info" onclick="verdetalles(${p.id})">Ver detalle</button>
                <button class="btn btn-warning" onclick="editarpelicula(${p.id})">Editar</button>
                <button class="btn btn-danger" onclick="eliminarpelicula(${p.id})">Eliminar</button> 
               </div>
            </div>
        </div>
    </div>
        `
    ).join(""); //unir el array de peliculas en un string
}

///----funcion para guardar una pelicula nueva---///

function guardarPelicula(){
    //obtener los valores del formulario
    let titulo = document.getElementById("inputTitulo").value.trim();
    let genero = document.getElementById("inputGenero").value;
    let director = document.getElementById("inputDirector").value.trim();
    let ano = parseInt(document.getElementById("inputAno").value);
    let calificacion = parseFloat(document.getElementById("inputCalificacion").value);
    let resumen = document.getElementById("inputDescripcion").value.trim();
    let poster = document.getElementById("inputImagen").value.trim();

    //validar que todos los campos esten llenos
    if(!titulo || !genero || !director || !ano || !calificacion || !resumen || !poster){
        alert("Todos los campos son obligatorios");
        return;
    }

    //crear el objeto pelicula
    let nuevaPelicula = {
        id: Date.now(), //generar un id unico
        titulo: titulo,
        genero: genero,
        director: director,
        ano: ano,
        calificacion: calificacion,
        resumen: resumen,
        poster: poster
    };

    //obtener las peliculas existentes
    let peliculas = JSON.parse(localStorage.getItem("peliculas")) || [];
    
    //agregar la nueva pelicula
    peliculas.push(nuevaPelicula);
    
    //guardar en localstorage
    localStorage.setItem("peliculas", JSON.stringify(peliculas));
    
    //actualizar la variable global
    peliculasGlobales = peliculas;
    
    //mostrar mensaje de exito
    alert("Película agregada con éxito");
    
    //limpiar el formulario
    document.getElementById("formPelicula").reset();
    
    //cerrar el modal
    let modal = bootstrap.Modal.getInstance(document.getElementById("modalPelicula"));
    modal.hide();
    
    //recargar las peliculas en el grid
    renderizarGrid(peliculasGlobales); //renderizar las peliculas en el dashboard 
    
    // Cargar el carrusel con las películas recientes
    cargarCarrusel(peliculasGlobales);
}

// Función para cargar el carrusel con las películas
function cargarCarrusel(peliculas){
    let carousel = document.getElementById("carouselMovies");
    if(!carousel) return;
    
    // Tomar las últimas 10 películas o todas si son menos
    let peliculasRecientes = peliculas.slice(-10).reverse();
    
    if(peliculasRecientes.length === 0){
        carousel.innerHTML = "<p class='text-muted'>No hay películas para mostrar</p>";
        return;
    }
    
    carousel.innerHTML = peliculasRecientes.map(p => `
        <div class="slider-movie-card" onclick="verdetalles(${p.id})">
            <img src="${p.poster}" alt="${p.titulo}" onerror="this.src='https://blocks.astratic.com/img/general-img-landscape.png';">
            <div class="slider-movie-info">
                <h6>${p.titulo}</h6>
                <small class="text-muted">${p.ano} - ⭐ ${p.calificacion}</small>
            </div>
        </div>
    `).join("");
}

// Función para navegar el carrusel con las flechas
function scrollSlider(direction){
    let carousel = document.getElementById("carouselMovies");
    if(!carousel) return;
    
    let scrollAmount = 220; // Ancho de tarjeta + gap
    carousel.scrollBy({
        left: direction * scrollAmount,
        behavior: 'smooth'
    });
}



///----funcion para agregar o editar una pelicula---///

function guardarPelicula(){
    //obtener los valores del formulario
    let titulo = document.getElementById("inputTitulo").value.trim();
    let genero = document.getElementById("inputGenero").value;
    let director = document.getElementById("inputDirector").value.trim();
    let ano = parseInt(document.getElementById("inputAno").value);
    let calificacion = parseFloat(document.getElementById("inputCalificacion").value);
    let descripcion = document.getElementById("inputDescripcion").value.trim();
    let poster = document.getElementById("inputImagen").value.trim();

    //validar si estamos editando o agregando una pelicula nueva
    if(peliculasediccion){ //si estamos editando una pelicula
        //actualizar los datos de la pelicula editada
        //buscar la pelicula en el array de peliculas globales por su id y actualizar sus datos
        let index= peliculasGlobales.findIndex((p) => p.id === peliculasediccion.id); //buscar el indice de la pelicula en el array de peliculas globales por su id
        //si la pelicula existe, actualizar sus datos en localstorage
        if(index !== -1){ //si la pelicula existe, los arry inicia en -1 si no encuentra el elemento
            peliculasGlobales[index] = { //actualizar los datos de la pelicula en el array de peliculas globales
                ...peliculasediccion, //mantener los datos originales de la pelicula editada, utilizamos el operador (...) para copiar los datos originales de la pelicula editada y luego actualizamos los campos con los nuevos valores del formulario
                titulo, genero, director, ano, calificacion, descripcion, poster //actualizar los datos con los valores del formulario
            }

            alert("Película actualizada con éxito 😁😁🆗");

        }


        
    } else { //si estamos agregando una pelicula nueva
        //crear un nuevo objeto de la nueva pelicula
        let nuevaPelicula = {
            id: Date.now(), //generar un id unico con la fecha actual y convierte en un numero
            titulo, genero, director, ano, calificacion, descripcion, poster, //asignar los valores del formulario al nuevo objeto pelicula
            fecha: new Date() //agregar la fecha de creación de la pelicula
        }

        //agregar la nueva pelicula al array de peliculas globales osea a la variable global que almacena las peliculas
        peliculasGlobales.unshift(nuevaPelicula);
        alert("Película agregada con éxito 😁😁🆗");

        



    }

    //agregar la nueva pelicula al localstorage
        localStorage.setItem("peliculas", JSON.stringify(peliculasGlobales));
        peliculasediccion = null; //reiniciar la variable de pelicula en edición
        //vamos a carrgar la pelicula en el grid
        cargarPeliculas();
        //actualizar el carrusel
        cargarCarrusel(peliculasGlobales);

        //cerrar el modal o esconder el modal
        let modal = bootstrap.Modal.getInstance(document.getElementById("modalPelicula")); //obtener la instancia del modal de bootstrap
        modal.hide(); //esconder el modal

        //limpiar el formulario
        document.getElementById("formPelicula").reset(); //reiniciar el formulario de pelicula


}


// funcion para editar pelicula

function editarpelicula(id){
    //encontrar la pelicula a editar por su id
    let pelicula = peliculasGlobales.find((p) => p.id === id); //buscar el elemento o la pelicula en el array de peliculas globales por su id

    //si la pelicula existe, llenar el formulario con los datos de la pelicula y mostrar el modal
    if(pelicula){
        peliculasediccion = pelicula; //asignar la pelicula a la variable global de pelicula en edición
        //llenar el formulario con los datos de la pelicula
        document.getElementById("inputTitulo").value = pelicula.titulo; //llenar el input de titulo con el valor de la pelicula
        document.getElementById("inputGenero").value = pelicula.genero; //llenar el input de genero con el valor de la pelicula
        document.getElementById("inputDirector").value = pelicula.director; //llenar el input de director con el valor de la pelicula
        document.getElementById("inputAno").value = pelicula.ano; //llenar el input de año con el valor de la pelicula
        document.getElementById("inputCalificacion").value = pelicula.calificacion; //llenar el input de calificación con el valor de la pelicula
        document.getElementById("inputDescripcion").value = pelicula.descripcion;  //llenar el input de descripción con el valor de la pelicula
        document.getElementById("inputImagen").value = pelicula.poster; //llenar el input de imagen con el valor de la pelicula

        //cambiar el titulo del modal a "Editar Película"
        document.getElementById("modalTitulo").textContent= "Editar Película"; //cambiar el título del modal a "Editar Película"
        
        //mostrar el modal

        let modal = new bootstrap.Modal(document.getElementById("modalPelicula")); //crear una instancia del modal de bootstrap
        modal.show(); //mostrar el modal


    }
}

//funcion para eliminar pelicula

function eliminarpelicula(id){
    let confirmar = confirm("¿Estás seguro que deseas eliminar esta película?"); //confirmar si el usuario desea eliminar la pelicula
    if(confirmar){
        //buscamos en el array de peliculas globales para eliminar la pelicula con el id especificado
        peliculasGlobales = peliculasGlobales.filter((p) => p.id !== id); //filtrar el array de peliculas globales para eliminar la pelicula con el id especificado
        //actualizar y guardar en el localstorage con el nuevo array de peliculas globales
        localStorage.setItem("peliculas", JSON.stringify(peliculasGlobales)); //guardar el nuevo array de peliculas globales en el localstorage
        //recargar las peliculas en el grid
        cargarPeliculas(); //cargar las peliculas en el grid para mostrar la pelicula eliminada
        //actualizar el carrusel
        cargarCarrusel(peliculasGlobales);
         alert("Película eliminada con éxito 😁🆗"); //mostrar mensaje de éxito
    }
}

//funcion para filtrar peliculas por busqueda y genero
function filtrarPeliculas(){
    let terminoBusqueda = document.getElementById("inputBuscar").value.toLowerCase().trim();
    let generoSeleccionado = document.getElementById("selectGenero").value;

    let peliculasFiltradas = peliculasGlobales.filter(pelicula => {
        // Normalizar descripcion/resumen
        let descripcion = pelicula.descripcion || pelicula.resumen || "";
        
        let coincideBusqueda = terminoBusqueda === "" ||
            pelicula.titulo.toLowerCase().includes(terminoBusqueda) ||
            descripcion.toLowerCase().includes(terminoBusqueda) ||
            pelicula.director.toLowerCase().includes(terminoBusqueda);

        let coincideGenero = generoSeleccionado === "" || pelicula.genero === generoSeleccionado;

        return coincideBusqueda && coincideGenero;
    });

    renderizarGrid(peliculasFiltradas);
}

//funcion para ver detalles de la pelicula
function verdetalles(id){
    //encontrar la pelicula por su id
    let pelicula = peliculasGlobales.find((p) => p.id === id); //buscar la pelicula en el array de peliculas globales por su id
    //si la pelicula existe, mostrar los detalles en el modal
    if(pelicula){
            //llenar los datos del modal con los datos de la pelicula
            document.getElementById("detallesTitulo").textContent = pelicula.titulo; //llenar el titulo del modal con el valor de la pelicula
            document.getElementById("detallesGenero").textContent = pelicula.genero; //llenar el genero del modal con el valor de la pelicula
            document.getElementById("detallesDirector").textContent = pelicula.director; //llenar el director del modal con el valor de la pelicula
            document.getElementById("detallesAno").textContent = pelicula.ano; //llenar el año del modal con el valor de la pelicula
            document.getElementById("detallesCalificacion").textContent = pelicula.calificacion; //llenar la calificación del modal con el valor de la pelicula
            document.getElementById("detallesDescripcion").textContent = pelicula.descripcion; //llenar la descripción del modal con el valor de la pelicula
            document.getElementById("detallesImagen").src = pelicula.poster; //llenar la imagen del modal con el valor de la pelicula

            //mostrar el modal
            let modal = new bootstrap.Modal(document.getElementById("modalDetalles")); //crear una instancia del modal de bootstrap
            modal.show(); //mostrar el modal
    }
}

