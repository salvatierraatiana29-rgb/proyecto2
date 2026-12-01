import {  people, school, book, calendar, settings, logOut,home,chatbox, personCircle, time} from 'ionicons/icons';
export const menuItems = [
    { 
        nombre: 'Usuarios',
        icono: personCircle,
        ruta: '/usuarios',
        color: '#ad5a47',
    },
     { 
        nombre: 'Estudiantes',
        icono: people,
        ruta: '/estudiantes',
        color: '#5a67d8',
    },
     { 
        nombre: 'Libros',
        icono: book,
        ruta: '/libros',
        color: '#30a05b',
    }, 
    { 
        nombre: 'Cursos',
        icono: school,
        ruta: '/cursos',
        color: '#491809',
    },
    { 
        nombre: 'Asistencias',
        icono: calendar,
        ruta: '/asistencias',
        color: '#696aaf',
    },
     { 
        nombre: 'Horarios',
        icono: time,
        ruta: '/horarios',
        color: '#44153a',
    },
     { 
        nombre: 'Mensajes',
        icono: chatbox,
        ruta: '/mensajes',
        color: '#7c313e',
    }, 
    { 
        nombre: 'Configuración',
        icono: settings,
        ruta: '/configuracion',
        color: '#491809',
    },
];