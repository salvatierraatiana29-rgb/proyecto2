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
        <ion-title>Cursos</ion-title>
      </ion-toolbar>
    </ion-header>

    <ion-content class="page-content ion-padding">
      <section class="courses-page">
        <div class="page-heading">
          <div>
            <p class="eyebrow">GESTIÓN ACADÉMICA</p>
            <h1>Cursos</h1>
            <p class="subtitle">Organiza y consulta la oferta de cursos.</p>
          </div>
          <ion-button class="add-button" @click="abrirModal">
            <ion-icon slot="start" :icon="addOutline" />
            Nuevo curso
          </ion-button>
        </div>

        <p v-if="storageError" class="storage-error" role="alert">{{ storageError }}</p>
        <p v-if="selectionMessage" class="selection-message" role="alert">
          {{ selectionMessage }}
        </p>

        <section class="selected-schedule" aria-label="Mis cursos seleccionados">
          <div class="directory-heading">
            <div>
              <h2>Mi horario</h2>
              <p>Selecciona cursos compatibles; no se permiten dos en el mismo día y hora.</p>
            </div>
            <span
              class="course-count"
              :aria-label="`${selectedCourses.length} cursos seleccionados`"
            >
              {{ selectedCourses.length }}
            </span>
          </div>
          <ul v-if="selectedCourses.length" class="selected-list">
            <li v-for="course in selectedCourses" :key="course.id" class="selected-course">
              <div>
                <strong>{{ course.materia }}</strong>
                <span>
                  {{ course.nivel || 'Nivel pendiente' }} ·
                  {{ course.grado ? `${course.grado}º` : 'Grado pendiente' }}
                  {{ course.paralelo || '' }} · {{ course.dia }} · {{ course.hora }} ·
                  {{ course.tutor }}
                </span>
              </div>
              <ion-button
                fill="clear"
                color="danger"
                :aria-label="`Quitar ${course.materia} de mi horario`"
                @click="quitarCurso(course)"
              >
                <ion-icon slot="icon-only" :icon="closeOutline" />
              </ion-button>
            </li>
          </ul>
          <p v-else class="schedule-empty">Todavía no has seleccionado cursos.</p>
        </section>

        <section class="course-directory" aria-label="Directorio de cursos">
          <div class="directory-heading">
            <div>
              <h2>Cursos registrados</h2>
              <p>Los cursos guardados en este dispositivo.</p>
            </div>
            <span class="course-count" :aria-label="`${courses.length} cursos`">
              {{ courses.length }}
            </span>
          </div>

          <div v-if="courses.length" class="course-filters">
            <ion-searchbar
              v-model="searchQuery"
              class="course-search"
              placeholder="Buscar cursos"
              aria-label="Buscar cursos"
              :debounce="150"
              show-clear-button="focus"
            />
            <ion-select
              v-model="subjectFilter"
              class="filter-select"
              label="Materia"
              label-placement="stacked"
              interface="popover"
            >
              <ion-select-option value="all">Todas las materias</ion-select-option>
              <ion-select-option v-for="subject in subjects" :key="subject" :value="subject">
                {{ subject }}
              </ion-select-option>
            </ion-select>
            <ion-select
              v-model="tutorFilter"
              class="filter-select"
              label="Tutor"
              label-placement="stacked"
              interface="popover"
            >
              <ion-select-option value="all">Todos los tutores</ion-select-option>
              <ion-select-option v-for="tutor in tutors" :key="tutor" :value="tutor">
                {{ tutor }}
              </ion-select-option>
            </ion-select>
            <ion-select
              v-model="levelFilter"
              class="filter-select"
              label="Nivel"
              label-placement="stacked"
              interface="popover"
            >
              <ion-select-option value="all">Todos los niveles</ion-select-option>
              <ion-select-option value="Secundaria">Secundaria</ion-select-option>
              <ion-select-option value="Primaria">Primaria</ion-select-option>
            </ion-select>
            <ion-select
              v-model="gradeFilter"
              class="filter-select"
              label="Grado"
              label-placement="stacked"
              interface="popover"
            >
              <ion-select-option value="all">Todos los grados</ion-select-option>
              <ion-select-option v-for="grade in grades" :key="grade" :value="String(grade)">
                {{ grade }}º
              </ion-select-option>
            </ion-select>
            <ion-select
              v-model="parallelFilter"
              class="filter-select"
              label="Paralelo"
              label-placement="stacked"
              interface="popover"
            >
              <ion-select-option value="all">Todos los paralelos</ion-select-option>
              <ion-select-option v-for="parallel in parallels" :key="parallel" :value="parallel">
                {{ parallel }}
              </ion-select-option>
            </ion-select>
          </div>

          <section
            v-for="group in groupedCourses"
            :key="group.level"
            class="level-group"
            :class="{
              'is-secundaria': group.level === 'Secundaria',
              'is-primaria': group.level === 'Primaria',
              'is-pending': group.level === 'Sin clasificar',
            }"
            :aria-label="`Cursos de ${group.label}`"
          >
            <div class="level-heading">
              <h3>{{ group.label }}</h3>
              <span>{{ group.courses.length }} cursos</span>
            </div>
            <ul class="course-list">
              <li v-for="course in group.courses" :key="course.id" class="course-card">
                <div class="course-icon" aria-hidden="true">
                  <ion-icon :icon="schoolOutline" />
                </div>
                <div class="course-details">
                  <h3>{{ course.materia }}</h3>
                  <div class="course-meta">
                    <span><strong>Nivel:</strong> {{ course.nivel || 'Pendiente' }}</span>
                    <span>
                      <strong>Grado:</strong> {{ course.grado ? `${course.grado}º` : 'Pendiente' }}
                    </span>
                    <span><strong>Paralelo:</strong> {{ course.paralelo || 'Pendiente' }}</span>
                    <span><strong>Tutor:</strong> {{ course.tutor || 'Pendiente' }}</span>
                    <span><strong>Día:</strong> {{ course.dia || 'Pendiente' }}</span>
                    <span><strong>Hora:</strong> {{ course.hora || 'Pendiente' }}</span>
                    <span><strong>Cupos:</strong> {{ course.cupos || 'Pendiente' }}</span>
                  </div>
                  <p v-if="course.descripcion">{{ course.descripcion }}</p>
                </div>
                <ion-button
                  class="select-button"
                  :class="{
                    'is-selected': isSelected(course),
                    'is-disabled': !tieneHorario(course),
                  }"
                  :fill="isSelected(course) ? 'solid' : 'outline'"
                  :disabled="!tieneHorario(course)"
                  @click="toggleSeleccion(course)"
                >
                  <ion-icon
                    slot="start"
                    :icon="isSelected(course) ? checkmarkCircleOutline : addOutline"
                  />
                  {{
                    isSelected(course)
                      ? 'Seleccionado'
                      : tieneHorario(course)
                        ? 'Seleccionar'
                        : 'Horario pendiente'
                  }}
                </ion-button>
              </li>
            </ul>
          </section>

          <div v-if="courses.length && !groupedCourses.length" class="empty-state">
            <div class="empty-icon">
              <ion-icon :icon="searchOutline" />
            </div>
            <h3>No encontramos coincidencias</h3>
            <p>
              Prueba con otro término o cambia los filtros de materia, tutor, nivel, grado o
              paralelo.
            </p>
          </div>

          <div v-else-if="!courses.length" class="empty-state">
            <div class="empty-icon">
              <ion-icon :icon="schoolOutline" />
            </div>
            <h3>Aún no hay cursos</h3>
            <p>Añade el primer curso para comenzar a organizar tu oferta académica.</p>
            <ion-button fill="outline" class="empty-action" @click="abrirModal">
              <ion-icon slot="start" :icon="addOutline" />
              Crear primer curso
            </ion-button>
          </div>
        </section>
      </section>

      <ion-modal :is-open="isAddModalOpen" @did-dismiss="cerrarModal">
        <ion-header>
          <ion-toolbar class="modal-toolbar">
            <ion-title>Nuevo curso</ion-title>
            <ion-buttons slot="end">
              <ion-button fill="clear" @click="cerrarModal">Cancelar</ion-button>
            </ion-buttons>
          </ion-toolbar>
        </ion-header>
        <ion-content class="ion-padding">
          <form class="course-form" @submit.prevent="agregarCurso">
            <p class="form-intro">Completa la información del curso.</p>
            <ion-input
              v-model="materia"
              label="Materia"
              label-placement="stacked"
              placeholder="Ej. Matemáticas"
              autocomplete="off"
              required
            />
            <ion-select
              v-model="level"
              label="Nivel"
              label-placement="stacked"
              placeholder="Selecciona primaria o secundaria"
              interface="popover"
              required
            >
              <ion-select-option value="Secundaria">Secundaria</ion-select-option>
              <ion-select-option value="Primaria">Primaria</ion-select-option>
            </ion-select>
            <ion-select
              v-model="grade"
              label="Grado"
              label-placement="stacked"
              placeholder="Selecciona el grado"
              interface="popover"
              required
            >
              <ion-select-option v-for="item in grades" :key="item" :value="String(item)">
                {{ item }}º
              </ion-select-option>
            </ion-select>
            <ion-select
              v-model="parallel"
              label="Paralelo"
              label-placement="stacked"
              placeholder="Selecciona el paralelo"
              interface="popover"
              required
            >
              <ion-select-option v-for="item in parallels" :key="item" :value="item">
                {{ item }}
              </ion-select-option>
            </ion-select>
            <ion-input
              v-model="tutor"
              label="Tutor"
              label-placement="stacked"
              placeholder="Nombre del tutor"
              autocomplete="name"
              required
            />
            <ion-select
              v-model="dia"
              label="Día"
              label-placement="stacked"
              placeholder="Selecciona un día"
              interface="popover"
              required
            >
              <ion-select-option v-for="day in days" :key="day" :value="day">
                {{ day }}
              </ion-select-option>
            </ion-select>
            <ion-input
              v-model="hora"
              label="Hora de inicio"
              label-placement="stacked"
              type="time"
              required
            />
            <ion-input
              v-model="cupos"
              label="Cupos disponibles"
              label-placement="stacked"
              type="number"
              min="1"
              step="1"
              placeholder="Ej. 25"
              required
            />
            <ion-textarea
              v-model="descripcion"
              label="Descripción (opcional)"
              label-placement="stacked"
              placeholder="Añade detalles sobre el curso"
              :auto-grow="true"
              :rows="3"
            />
            <p v-if="formError" class="form-error" role="alert">{{ formError }}</p>
            <ion-button class="submit-button" expand="block" type="submit">
              Guardar curso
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
  IonSelect,
  IonSelectOption,
  IonTextarea,
  IonTitle,
  IonToolbar,
} from '@ionic/vue';
import {
  addOutline,
  arrowBackOutline,
  checkmarkCircleOutline,
  closeOutline,
  schoolOutline,
  searchOutline,
} from 'ionicons/icons';
import { computed, ref } from 'vue';

type AcademicLevel = 'Secundaria' | 'Primaria';

interface Course {
  id: string;
  materia: string;
  nivel: AcademicLevel | '';
  grado: number;
  paralelo: string;
  tutor: string;
  dia: string;
  hora: string;
  cupos: number;
  descripcion: string;
}

const STORAGE_KEY = 'proyecto2-cursos';
const SELECTED_STORAGE_KEY = 'proyecto2-cursos-seleccionados';
const days = ['Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes', 'Sábado', 'Domingo'];
const grades = [1, 2, 3, 4, 5, 6];
const parallels = ['A', 'B', 'C', 'D'];
const storageError = ref('');
const selectionMessage = ref('');
const formError = ref('');
const materia = ref('');
const level = ref<AcademicLevel | ''>('');
const grade = ref('');
const parallel = ref('');
const tutor = ref('');
const dia = ref('');
const hora = ref('');
const cupos = ref('');
const descripcion = ref('');
const searchQuery = ref('');
const subjectFilter = ref('all');
const tutorFilter = ref('all');
const levelFilter = ref('all');
const gradeFilter = ref('all');
const parallelFilter = ref('all');
const isAddModalOpen = ref(false);

function isAcademicLevel(value: unknown): value is AcademicLevel {
  return value === 'Secundaria' || value === 'Primaria';
}

function normalizeCourse(value: unknown): Course | null {
  if (typeof value !== 'object' || value === null) return null;
  const course = value as Record<string, unknown>;

  if (typeof course.id !== 'string') return null;
  if (
    typeof course.materia === 'string' &&
    typeof course.tutor === 'string' &&
    typeof course.dia === 'string' &&
    typeof course.hora === 'string' &&
    typeof course.cupos === 'number' &&
    typeof course.descripcion === 'string'
  ) {
    return {
      id: course.id,
      materia: course.materia,
      nivel: isAcademicLevel(course.nivel) ? course.nivel : '',
      grado: typeof course.grado === 'number' ? course.grado : 0,
      paralelo: typeof course.paralelo === 'string' ? course.paralelo : '',
      tutor: course.tutor,
      dia: course.dia,
      hora: course.hora,
      cupos: course.cupos,
      descripcion: course.descripcion,
    };
  }

  if (typeof course.nombre === 'string') {
    return {
      id: course.id,
      materia: course.nombre,
      nivel: '',
      grado: 0,
      paralelo: '',
      tutor: '',
      dia: '',
      hora: '',
      cupos: 0,
      descripcion: typeof course.descripcion === 'string' ? course.descripcion : '',
    };
  }

  return null;
}

function cargarCursos(): Course[] {
  try {
    const storedCourses = localStorage.getItem(STORAGE_KEY);
    if (!storedCourses) return [];

    const parsed: unknown = JSON.parse(storedCourses);
    if (!Array.isArray(parsed)) {
      throw new Error('El formato guardado no es válido.');
    }

    const normalizedCourses = parsed.map(normalizeCourse);
    if (normalizedCourses.some((course) => course === null)) {
      throw new Error('El formato guardado no es válido.');
    }

    return normalizedCourses.filter((course): course is Course => course !== null);
  } catch (error) {
    console.error('No se pudieron cargar los cursos guardados.', error);
    storageError.value = 'No se pudieron cargar los cursos guardados en este dispositivo.';
    return [];
  }
}

const courses = ref<Course[]>(cargarCursos());
const selectedCourseIds = ref<string[]>(cargarCursosSeleccionados());
const selectedCourses = computed(() =>
  selectedCourseIds.value
    .map((id) => courses.value.find((course) => course.id === id))
    .filter((course): course is Course => course !== undefined),
);
const subjects = computed(() =>
  [...new Set(courses.value.map((course) => course.materia).filter(Boolean))].sort((a, b) =>
    a.localeCompare(b, 'es'),
  ),
);
const tutors = computed(() =>
  [...new Set(courses.value.map((course) => course.tutor).filter(Boolean))].sort((a, b) =>
    a.localeCompare(b, 'es'),
  ),
);
const filteredCourses = computed(() => {
  const query = searchQuery.value.trim().toLocaleLowerCase();
  return courses.value.filter(
    (course) =>
      (subjectFilter.value === 'all' || course.materia === subjectFilter.value) &&
      (tutorFilter.value === 'all' || course.tutor === tutorFilter.value) &&
      (levelFilter.value === 'all' || course.nivel === levelFilter.value) &&
      (gradeFilter.value === 'all' || course.grado === Number(gradeFilter.value)) &&
      (parallelFilter.value === 'all' || course.paralelo === parallelFilter.value) &&
      (!query ||
        `${course.materia} ${course.tutor} ${course.dia} ${course.descripcion} ${course.nivel} ${course.grado} ${course.paralelo}`
          .toLocaleLowerCase()
          .includes(query)),
  );
});
const groupedCourses = computed(() => {
  const groups: { level: string; label: string; courses: Course[] }[] = [];

  for (const academicLevel of ['Secundaria', 'Primaria'] as const) {
    const levelCourses = filteredCourses.value
      .filter((course) => course.nivel === academicLevel)
      .sort((first, second) => first.grado - second.grado || first.paralelo.localeCompare(second.paralelo));

    if (levelCourses.length) {
      groups.push({
        level: academicLevel,
        label: academicLevel,
        courses: levelCourses,
      });
    }
  }

  const unclassifiedCourses = filteredCourses.value.filter((course) => !course.nivel);
  if (unclassifiedCourses.length) {
    groups.push({
      level: 'Sin clasificar',
      label: 'Pendientes de clasificar',
      courses: unclassifiedCourses,
    });
  }

  return groups;
});

function cargarCursosSeleccionados(): string[] {
  try {
    const storedIds = localStorage.getItem(SELECTED_STORAGE_KEY);
    if (!storedIds) return [];

    const parsed: unknown = JSON.parse(storedIds);
    if (!Array.isArray(parsed) || !parsed.every((id) => typeof id === 'string')) {
      throw new Error('El formato de cursos seleccionados no es válido.');
    }

    return [...new Set(parsed)].filter((id) =>
      courses.value.some((course) => course.id === id),
    );
  } catch (error) {
    console.error('No se pudieron cargar los cursos seleccionados.', error);
    storageError.value = 'No se pudo cargar tu horario guardado.';
    return [];
  }
}

function guardarCursos(nextCourses: Course[]): boolean {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(nextCourses));
    storageError.value = '';
    return true;
  } catch (error) {
    console.error('No se pudieron guardar los cursos.', error);
    storageError.value = 'No se pudo guardar el curso. Inténtalo de nuevo.';
    return false;
  }
}

function guardarSeleccion(nextIds: string[]): boolean {
  try {
    localStorage.setItem(SELECTED_STORAGE_KEY, JSON.stringify(nextIds));
    storageError.value = '';
    return true;
  } catch (error) {
    console.error('No se pudo guardar el horario seleccionado.', error);
    storageError.value = 'No se pudo guardar tu horario. Inténtalo de nuevo.';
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

function agregarCurso() {
  const courseSubject = materia.value.trim();
  const courseTutor = tutor.value.trim();
  const courseGrade = Number(grade.value);
  const seatCount = Number(cupos.value);
  if (
    !courseSubject ||
    !isAcademicLevel(level.value) ||
    !grades.includes(courseGrade) ||
    !parallels.includes(parallel.value) ||
    !courseTutor ||
    !dia.value ||
    !hora.value ||
    !Number.isInteger(seatCount) ||
    seatCount < 1
  ) {
    formError.value = 'Completa todos los campos y asigna al menos un cupo.';
    return;
  }

  const nextCourses = [
    ...courses.value,
    {
      id: `${Date.now()}-${Math.random().toString(36).slice(2)}`,
      materia: courseSubject,
      nivel: level.value,
      grado: courseGrade,
      paralelo: parallel.value,
      tutor: courseTutor,
      dia: dia.value,
      hora: hora.value,
      cupos: seatCount,
      descripcion: descripcion.value.trim(),
    },
  ];

  if (!guardarCursos(nextCourses)) return;

  courses.value = nextCourses;
  materia.value = '';
  level.value = '';
  grade.value = '';
  parallel.value = '';
  tutor.value = '';
  dia.value = '';
  hora.value = '';
  cupos.value = '';
  descripcion.value = '';
  cerrarModal();
}

function tieneHorario(course: Course): boolean {
  return Boolean(course.tutor && course.dia && course.hora && course.cupos > 0);
}

function isSelected(course: Course): boolean {
  return selectedCourseIds.value.includes(course.id);
}

function toggleSeleccion(course: Course) {
  selectionMessage.value = '';
  const alreadySelected = isSelected(course);

  if (alreadySelected) {
    const nextIds = selectedCourseIds.value.filter((id) => id !== course.id);
    if (guardarSeleccion(nextIds)) selectedCourseIds.value = nextIds;
    return;
  }

  const conflict = selectedCourses.value.find(
    (selected) => selected.dia === course.dia && selected.hora === course.hora,
  );
  if (conflict) {
    selectionMessage.value = `“${course.materia}” coincide con “${conflict.materia}” el ${course.dia} a las ${course.hora}.`;
    return;
  }

  const nextIds = [...selectedCourseIds.value, course.id];
  if (guardarSeleccion(nextIds)) selectedCourseIds.value = nextIds;
}

function quitarCurso(course: Course) {
  selectionMessage.value = '';
  const nextIds = selectedCourseIds.value.filter((id) => id !== course.id);
  if (guardarSeleccion(nextIds)) selectedCourseIds.value = nextIds;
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

.courses-page {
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

.selected-schedule,
.course-directory {
  padding: 24px;
  border: 1px solid #e6eaf1;
  border-radius: 20px;
  background: #fff;
  box-shadow: 0 12px 32px rgb(25 45 80 / 5%);
}

.selected-schedule {
  margin-bottom: 20px;
}

.selected-list {
  display: grid;
  gap: 8px;
  margin: 0;
  padding: 0;
  list-style: none;
}

.selected-course {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  padding: 10px 12px;
  border: 1px solid #e8edf5;
  border-radius: 12px;
}

.selected-course div {
  display: grid;
  gap: 3px;
}

.selected-course span,
.schedule-empty {
  color: var(--ion-color-medium);
  font-size: 0.9rem;
}

.schedule-empty {
  margin: 0;
}

.selection-message {
  margin: -12px 0 20px;
  padding: 12px 14px;
  border: 1px solid #f4c7c7;
  border-radius: 12px;
  background: #fff6f6;
  color: var(--ion-color-danger);
}

.directory-heading {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 16px;
  margin-bottom: 18px;
}

.directory-heading h2 {
  margin: 0;
  font-size: 1.15rem;
  font-weight: 700;
}

.directory-heading p {
  margin: 6px 0 0;
  color: var(--ion-color-medium);
  font-size: 0.9rem;
}

.course-count {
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

.course-search {
  --background: #f7f8fb;
  --border-radius: 12px;
  --box-shadow: none;
  --color: var(--ion-color-dark);
  --placeholder-color: var(--ion-color-medium);
  --icon-color: var(--ion-color-medium);
  margin: 0 0 16px;
  padding: 0;
}

.course-filters {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(150px, 1fr));
  align-items: end;
  gap: 12px;
  margin-bottom: 16px;
}

.course-filters .course-search {
  margin: 0;
}

.filter-select {
  min-height: 48px;
  padding: 0 12px;
  border: 1px solid #e7ebf2;
  border-radius: 12px;
  background: #fff;
}

.course-list {
  display: grid;
  gap: 10px;
  margin: 0;
  padding: 0;
  list-style: none;
}

.level-group + .level-group {
  margin-top: 24px;
}

.level-heading {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  margin: 20px 0 12px;
  padding: 12px 14px;
  border-left: 6px solid #4338ca;
  border-radius: 0 12px 12px 0;
  background: #e0e7ff;
  color: #312e81;
}

.level-heading h3 {
  margin: 0;
  font-size: 1.05rem;
  font-weight: 750;
}

.level-heading span {
  font-size: 0.85rem;
  font-weight: 650;
}

.is-primaria .level-heading {
  border-left-color: #059669;
  background: #d1fae5;
  color: #065f46;
}

.is-pending .level-heading {
  border-left-color: #d97706;
  background: #fef3c7;
  color: #92400e;
}

.course-card {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 14px;
  padding: 14px;
  border: 1px solid #edf0f5;
  border-radius: 14px;
  transition:
    border-color 160ms ease,
    background-color 160ms ease,
    transform 160ms ease;
}

.course-card:hover {
  transform: translateY(-1px);
  border-color: #dce6f8;
  background: #fbfcff;
}

.course-icon,
.empty-icon {
  display: grid;
  flex: 0 0 auto;
  width: 46px;
  height: 46px;
  place-items: center;
  border-radius: 14px;
  background: #edf3ff;
  color: var(--ion-color-primary);
  font-size: 1.25rem;
}

.course-details h3 {
  margin: 0;
  font-size: 1rem;
  font-weight: 650;
}

.course-details {
  flex: 1;
  min-width: 0;
}

.course-details p {
  margin: 4px 0 0;
  color: var(--ion-color-medium);
  font-size: 0.9rem;
  line-height: 1.45;
}

.course-meta {
  display: flex;
  flex-wrap: wrap;
  gap: 5px 14px;
  margin-top: 7px;
  color: var(--ion-color-medium);
  font-size: 0.85rem;
}

.course-meta strong {
  color: var(--ion-color-dark);
  font-weight: 600;
}

.course-details .muted {
  font-style: italic;
}

.select-button {
  flex: 0 0 auto;
  --border-radius: 10px;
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
  border-radius: 50%;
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

.course-form {
  display: grid;
  gap: 20px;
  max-width: 520px;
  margin: 4px auto;
}

.course-form ion-input,
.course-form ion-textarea,
.course-form ion-select {
  --padding-start: 12px;
  --padding-end: 12px;
  border: 1px solid var(--ion-color-light-shade);
  border-radius: 12px;
}

.course-form ion-input {
  min-height: 56px;
}

.course-form ion-select {
  min-height: 56px;
}

.course-form ion-textarea {
  min-height: 100px;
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
    margin-bottom: 22px;
  }

  .selected-schedule,
  .course-directory {
    padding: 20px 16px;
  }

  .add-button {
    width: 100%;
    margin: 0;
  }

  .course-filters {
    grid-template-columns: 1fr;
    gap: 8px;
  }

  .course-card {
    align-items: flex-start;
    flex-wrap: wrap;
  }

  .select-button {
    width: 100%;
    margin: 0;
  }
}

.page-content {
  --background: linear-gradient(145deg, #f3f6ff 0%, #fff8f1 52%, #f5f0ff 100%);
}

.page-heading {
  padding: 22px 24px;
  border: 1px solid #c7d2fe;
  border-radius: 20px;
  background: linear-gradient(115deg, #e0e7ff 0%, #dbeafe 52%, #fae8ff 100%);
}

.eyebrow {
  color: #6d28d9;
}

.subtitle {
  color: #3f4f75;
}

.add-button,
.submit-button {
  --background: linear-gradient(110deg, #6d28d9, #2563eb);
  --background-hover: #4f46e5;
  --background-activated: #4338ca;
  --color: #fff;
  --box-shadow: 0 7px 18px rgb(79 70 229 / 32%);
}

.selected-schedule {
  border-color: #4338ca;
  background: linear-gradient(125deg, #4338ca 0%, #6d28d9 55%, #9333ea 100%);
  box-shadow: 0 14px 30px rgb(79 70 229 / 24%);
}

.selected-schedule .directory-heading h2,
.selected-schedule .directory-heading p,
.selected-schedule .schedule-empty {
  color: #fff;
}

.selected-schedule .course-count {
  background: #fff;
  color: #5b21b6;
}

.selected-course {
  border-color: rgb(255 255 255 / 55%);
  background: rgb(255 255 255 / 96%);
}

.selected-course strong {
  color: #312e81;
}

.selected-course span {
  color: #4c1d95;
}

.course-directory {
  border-color: #bfdbfe;
  box-shadow: 0 14px 34px rgb(37 99 235 / 10%);
}

.course-count {
  background: #dbeafe;
  color: #1d4ed8;
}

.course-search {
  --background: #eff6ff;
  --color: #172554;
  --placeholder-color: #475569;
  --icon-color: #2563eb;
  --clear-button-color: #1d4ed8;
  border: 1px solid #60a5fa;
  border-radius: 12px;
}

.filter-select {
  --color: #312e81;
  --placeholder-color: #4338ca;
  --highlight-color-focused: #7c3aed;
  border: 2px solid #818cf8;
  background: linear-gradient(135deg, #eef2ff, #f5f3ff);
  color: #312e81;
  font-weight: 600;
}

.course-card {
  border-color: var(--course-accent);
  border-left: 6px solid var(--course-accent);
  background: var(--course-tint);
}

.course-card:nth-child(5n + 1) {
  --course-accent: #e11d48;
  --course-tint: #fff1f2;
}

.course-card:nth-child(5n + 2) {
  --course-accent: #2563eb;
  --course-tint: #eff6ff;
}

.course-card:nth-child(5n + 3) {
  --course-accent: #7c3aed;
  --course-tint: #f5f3ff;
}

.course-card:nth-child(5n + 4) {
  --course-accent: #059669;
  --course-tint: #ecfdf5;
}

.course-card:nth-child(5n) {
  --course-accent: #d97706;
  --course-tint: #fffbeb;
}

.course-icon {
  background: var(--course-accent);
  color: #fff;
  box-shadow: 0 5px 12px color-mix(in srgb, var(--course-accent) 30%, transparent);
}

.course-meta span {
  padding: 4px 8px;
  border: 1px solid color-mix(in srgb, var(--course-accent) 35%, white);
  border-radius: 999px;
  background: #fff;
  color: #26324b;
}

.course-meta strong {
  color: var(--course-accent);
}

.course-card:hover {
  border-color: var(--course-accent);
  background: var(--course-tint);
  box-shadow: 0 8px 20px color-mix(in srgb, var(--course-accent) 16%, transparent);
}

.select-button {
  --border-width: 2px;
  --border-color: #2563eb;
  --color: #1d4ed8;
  --background: #fff;
  --background-hover: #dbeafe;
  font-weight: 700;
}

.select-button.is-selected {
  --border-color: #047857;
  --color: #fff;
  --background: #059669;
  --background-hover: #047857;
  --background-activated: #065f46;
}

.select-button.is-disabled {
  --border-color: #94a3b8;
  --color: #475569;
}

.course-form ion-input,
.course-form ion-textarea,
.course-form ion-select {
  --background: #f5f3ff;
  --color: #1e1b4b;
  --placeholder-color: #64748b;
  --highlight-color-focused: #7c3aed;
  --highlight-color-valid: #059669;
  --highlight-color-invalid: #e11d48;
  border: 2px solid #a78bfa;
  background: #f5f3ff;
}

.course-form ion-select {
  color: #4c1d95;
  font-weight: 600;
}

.course-form ion-input:focus-within,
.course-form ion-textarea:focus-within,
.course-form ion-select:focus-within {
  border-color: #6d28d9;
  box-shadow: 0 0 0 3px rgb(109 40 217 / 15%);
}

.modal-toolbar {
  --background: linear-gradient(110deg, #4338ca, #7c3aed);
  --color: #fff;
}

.modal-toolbar ion-title,
.modal-toolbar ion-button {
  --color: #fff;
  color: #fff;
}

.form-intro {
  color: #4338ca;
  font-weight: 600;
}

.selection-message {
  border-color: #fb7185;
  background: #fff1f2;
  color: #9f1239;
  font-weight: 600;
}

.storage-error,
.form-error {
  color: #be123c;
  font-weight: 600;
}

.empty-icon {
  background: linear-gradient(135deg, #7c3aed, #2563eb);
  color: #fff;
  box-shadow: 0 8px 18px rgb(79 70 229 / 28%);
}

.empty-action {
  --border-color: #7c3aed;
  --color: #6d28d9;
  --border-width: 2px;
}

@media (max-width: 560px) {
  .page-heading {
    padding: 20px 16px;
  }
}
</style>
