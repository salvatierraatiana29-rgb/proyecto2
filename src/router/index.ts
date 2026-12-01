import { createRouter, createWebHistory } from '@ionic/vue-router';
import type { RouteRecordRaw } from 'vue-router';

import HomePage from '../views/HomePage.vue';

const routes: RouteRecordRaw[] = [
  {
    path: '/',
    redirect: '/home',
  },
  {
    path: '/home',
    name: 'home',

    component: HomePage,
  },
  {
    path: '/Estudiantes',
    name: 'Estudiantes',
    
    component:()=>import('../views/registros/estudiantes.vue'),

  },{
    path: '/libros',
    name: 'libros',
    
    component: ()=>import('../views/registros/libros.vue'),
  },{
    path: '/cursos',
    name: 'cursos',
    
    component: ()=>import('../views/registros/cursos.vue'),
  },{
    path: '/horarios',
    name: 'horarios',
    
    component: ()=>import('../views/registros/horarios.vue'),
  },{
    path: '/asistencias',
    name: 'asistencias',
    
    component: ()=>import('../views/registros/asistencias.vue'),
  },{
    path: '/usuarios',
    name: 'usuarios',
    
    component: ()=>import('../views/registros/usuarios.vue'),
  },
  {
    path: '/configuracion',
    name: 'configuracion',
    
    component: ()=>import('../views/registros/configuracion.vue'),
  },{
    path: '/mensajes',
    name: 'mensajes',
    
    component: ()=>import('../views/registros/mensajes.vue'),
  },
];

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes,
});

export default router;
