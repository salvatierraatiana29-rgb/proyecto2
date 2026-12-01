<template>
  <ion-page>
    <ion-header class="app-header">
      <ion-toolbar class="top-toolbar">
        <ion-button
          slot="start"
          fill="clear"
          router-link="/home"
          class="home-button"
          aria-label="Volver a la página principal"
        >
          <ion-icon slot="start" :icon="arrowBackOutline" />
          Inicio
        </ion-button>
        <ion-title>Estudiantes</ion-title>
      </ion-toolbar>
    </ion-header>

    <ion-content class="page-content ion-padding">
      <section class="students-page">
        <div class="page-heading">
          <div>
            <p class="eyebrow">REGISTRO ACADÉMICO</p>
            <h1>Estudiantes</h1>
            <p class="subtitle">Gestiona la información de tu comunidad estudiantil.</p>
          </div>
          <ion-button class="add-button" @click="abrirModal">
            <ion-icon slot="start" :icon="personAddOutline" />
            Añadir estudiante
          </ion-button>
        </div>

        <p v-if="storageError" class="storage-error" role="alert">{{ storageError }}</p>

        <section class="roster" aria-label="Lista de estudiantes">
          <div class="roster-heading">
            <div>
              <h2>Directorio estudiantil</h2>
              <p>Consulta los estudiantes registrados en este dispositivo.</p>
            </div>
            <span class="student-count" :aria-label="`${students.length} estudiantes`">
              {{ students.length }}
            </span>
          </div>

          <ion-searchbar
            v-if="students.length"
            v-model="searchQuery"
            class="student-search"
            placeholder="Buscar por nombre o correo"
            aria-label="Buscar estudiantes"
            :debounce="150"
            show-clear-button="focus"
          />

          <ul v-if="filteredStudents.length" class="student-list">
            <li v-for="student in filteredStudents" :key="student.id" class="student-card">
              <div class="student-avatar" aria-hidden="true">
                {{ iniciales(student) }}
              </div>
              <div class="student-details">
                <h3>{{ student.nombre }} {{ student.apellido }}</h3>
                <p v-if="student.correo">{{ student.correo }}</p>
                <p v-else class="muted">Sin correo registrado</p>
              </div>
            </li>
          </ul>

          <div v-else-if="students.length" class="empty-state">
            <div class="empty-icon">
              <ion-icon :icon="peopleOutline" />
            </div>
            <h3>No encontramos coincidencias</h3>
            <p>Prueba con otro nombre o correo electrónico.</p>
          </div>

          <div v-else class="empty-state">
            <div class="empty-icon">
              <ion-icon :icon="peopleOutline" />
            </div>
            <h3>Tu directorio está listo</h3>
            <p>Añade el primer estudiante para comenzar a organizar el registro.</p>
            <ion-button fill="outline" class="empty-action" @click="abrirModal">
              <ion-icon slot="start" :icon="personAddOutline" />
              Añadir estudiante
            </ion-button>
          </div>
        </section>
      </section>

      <ion-modal :is-open="isAddModalOpen" @did-dismiss="cerrarModal">
        <ion-header>
          <ion-toolbar>
            <ion-title>Nuevo estudiante</ion-title>
            <ion-buttons slot="end">
              <ion-button fill="clear" @click="cerrarModal">Cancelar</ion-button>
            </ion-buttons>
          </ion-toolbar>
        </ion-header>
        <ion-content class="ion-padding">
          <form class="student-form" @submit.prevent="agregarEstudiante">
            <p class="form-intro">Completa los datos para agregarlo al registro.</p>
            <ion-input
              v-model="nombre"
              label="Nombre"
              label-placement="stacked"
              placeholder="Ej. Ana"
              autocomplete="given-name"
              required
            />
            <ion-input
              v-model="apellido"
              label="Apellido"
              label-placement="stacked"
              placeholder="Ej. García"
              autocomplete="family-name"
              required
            />
            <ion-input
              v-model="correo"
              label="Correo electrónico (opcional)"
              label-placement="stacked"
              placeholder="ana@ejemplo.com"
              type="email"
              autocomplete="email"
            />
            <p v-if="formError" class="form-error" role="alert">{{ formError }}</p>
            <ion-button class="submit-button" expand="block" type="submit">
              Guardar estudiante
            </ion-button>
          </form>
        </ion-content>
      </ion-modal>
    </ion-content>
  </ion-page>
</template>

<script setup lang="ts">
import {
  IonButton,
  IonButtons,
  IonContent,
  IonHeader,
  IonIcon,
  IonInput,
  IonModal,
  IonPage,
  IonSearchbar,
  IonTitle,
  IonToolbar,
} from '@ionic/vue';
import { arrowBackOutline, peopleOutline, personAddOutline } from 'ionicons/icons';
import { computed, ref } from 'vue';

interface Student {
  id: string;
  nombre: string;
  apellido: string;
  correo: string;
}

const STORAGE_KEY = 'proyecto2-estudiantes';
const storageError = ref('');
const formError = ref('');
const nombre = ref('');
const apellido = ref('');
const correo = ref('');
const isAddModalOpen = ref(false);
const searchQuery = ref('');

function isStudent(value: unknown): value is Student {
  if (typeof value !== 'object' || value === null) return false;
  const student = value as Record<string, unknown>;
  return (
    typeof student.id === 'string' &&
    typeof student.nombre === 'string' &&
    typeof student.apellido === 'string' &&
    typeof student.correo === 'string'
  );
}

function cargarEstudiantes(): Student[] {
  try {
    const storedStudents = localStorage.getItem(STORAGE_KEY);
    if (!storedStudents) return [];

    const parsed: unknown = JSON.parse(storedStudents);
    if (!Array.isArray(parsed) || !parsed.every(isStudent)) {
      throw new Error('El formato guardado no es válido.');
    }

    return parsed;
  } catch (error) {
    console.error('No se pudieron cargar los estudiantes guardados.', error);
    storageError.value = 'No se pudieron cargar los estudiantes guardados en este dispositivo.';
    return [];
  }
}

const students = ref<Student[]>(cargarEstudiantes());
const filteredStudents = computed(() => {
  const query = searchQuery.value.trim().toLocaleLowerCase();
  if (!query) return students.value;

  return students.value.filter((student) =>
    `${student.nombre} ${student.apellido} ${student.correo}`.toLocaleLowerCase().includes(query),
  );
});

function guardarEstudiantes(nextStudents: Student[]): boolean {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(nextStudents));
    storageError.value = '';
    return true;
  } catch (error) {
    console.error('No se pudieron guardar los estudiantes.', error);
    storageError.value = 'No se pudo guardar el estudiante. Inténtalo de nuevo.';
    return false;
  }
}

function abrirModal() {
  formError.value = '';
  isAddModalOpen.value = true;
}

function cerrarModal() {
  isAddModalOpen.value = false;
  formError.value = '';
}

function agregarEstudiante() {
  const studentName = nombre.value.trim();
  const studentSurname = apellido.value.trim();

  if (!studentName || !studentSurname) {
    formError.value = 'Escribe el nombre y el apellido del estudiante.';
    return;
  }

  const nextStudents = [
    ...students.value,
    {
      id: `${Date.now()}-${Math.random().toString(36).slice(2)}`,
      nombre: studentName,
      apellido: studentSurname,
      correo: correo.value.trim(),
    },
  ];

  if (!guardarEstudiantes(nextStudents)) return;

  students.value = nextStudents;
  nombre.value = '';
  apellido.value = '';
  correo.value = '';
  cerrarModal();
}

function iniciales(student: Student): string {
  return `${student.nombre.charAt(0)}${student.apellido.charAt(0)}`.toUpperCase();
}
</script>

<style scoped>
.app-header {
  box-shadow: 0 1px 0 rgb(30 45 70 / 8%);
}

.top-toolbar {
  --background: var(--ion-background-color, #fff);
  --border-color: transparent;
}

.home-button {
  --color: var(--ion-color-primary);
  font-weight: 600;
}

.page-content {
  --background: #f5f7fb;
}

.students-page {
  width: min(100%, 1000px);
  margin: 0 auto;
  padding: 14px 0 36px;
}

.page-heading {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 20px;
  margin: 8px 0 28px;
}

.eyebrow {
  margin: 0 0 8px;
  color: var(--ion-color-primary);
  font-size: 0.75rem;
  font-weight: 700;
  letter-spacing: 0.12em;
}

h1 {
  margin: 0;
  color: var(--ion-color-dark);
  font-size: clamp(1.8rem, 5vw, 2.4rem);
  font-weight: 700;
  letter-spacing: -0.035em;
}

.subtitle {
  margin: 8px 0 0;
  color: var(--ion-color-medium);
}

.add-button,
.submit-button {
  --border-radius: 12px;
  --box-shadow: 0 5px 14px rgb(56 128 255 / 20%);
  font-weight: 600;
}

.roster {
  padding: 24px;
  border: 1px solid #e6eaf1;
  border-radius: 20px;
  background: #fff;
  box-shadow: 0 12px 32px rgb(25 45 80 / 5%);
}

.roster-heading {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 16px;
  margin-bottom: 18px;
}

.roster-heading h2 {
  margin: 0;
  font-size: 1.15rem;
  font-weight: 700;
}

.roster-heading p {
  margin: 6px 0 0;
  color: var(--ion-color-medium);
  font-size: 0.9rem;
}

.student-count {
  display: inline-grid;
  min-width: 34px;
  height: 34px;
  padding: 0 9px;
  place-items: center;
  border-radius: 12px;
  background: #edf3ff;
  color: var(--ion-color-primary);
  font-size: 0.8rem;
  font-weight: 700;
}

.student-search {
  --background: #f7f8fb;
  --border-radius: 12px;
  --box-shadow: none;
  --color: var(--ion-color-dark);
  --placeholder-color: var(--ion-color-medium);
  --icon-color: var(--ion-color-medium);
  margin: 0 0 16px;
  padding: 0;
}

.student-list {
  display: grid;
  gap: 10px;
  margin: 0;
  padding: 0;
  list-style: none;
}

.student-card {
  display: flex;
  align-items: center;
  gap: 14px;
  padding: 14px;
  border: 1px solid #edf0f5;
  border-radius: 14px;
  transition:
    border-color 160ms ease,
    background-color 160ms ease,
    transform 160ms ease;
}

.student-card:hover {
  transform: translateY(-1px);
  border-color: #dce6f8;
  background: #fbfcff;
}

.student-avatar,
.empty-icon {
  display: grid;
  flex: 0 0 auto;
  width: 46px;
  height: 46px;
  place-items: center;
  border-radius: 50%;
  background: var(--ion-color-primary-tint);
  color: var(--ion-color-primary);
  font-weight: 700;
}

.student-details h3 {
  margin: 0;
  font-size: 1rem;
  font-weight: 650;
}

.student-details p {
  margin: 4px 0 0;
  color: var(--ion-color-medium);
  font-size: 0.9rem;
}

.student-details .muted {
  font-style: italic;
}

.empty-state {
  display: grid;
  justify-items: center;
  padding: 34px 12px 28px;
  text-align: center;
}

.empty-icon {
  width: 54px;
  height: 54px;
  font-size: 1.5rem;
}

.empty-state h3 {
  margin: 14px 0 6px;
  font-size: 1rem;
}

.empty-state p,
.form-intro {
  margin: 0;
  color: var(--ion-color-medium);
  line-height: 1.55;
}

.empty-state p {
  max-width: 360px;
}

.empty-action {
  --border-radius: 11px;
  margin-top: 18px;
  font-weight: 600;
}

.student-form {
  display: grid;
  gap: 20px;
  max-width: 520px;
  margin: 4px auto;
}

.student-form ion-input {
  --padding-start: 12px;
  --padding-end: 12px;
  min-height: 56px;
  border: 1px solid var(--ion-color-light-shade);
  border-radius: 12px;
}

.form-error,
.storage-error {
  color: var(--ion-color-danger);
}

.storage-error {
  margin: -14px 0 20px;
}

@media (max-width: 560px) {
  .page-heading {
    align-items: flex-start;
    flex-direction: column;
    gap: 16px;
  }

  .roster {
    padding: 20px 16px;
  }

  .add-button {
    width: 100%;
    margin: 0;
  }

  .page-heading {
    margin-bottom: 22px;
  }
}
</style>
