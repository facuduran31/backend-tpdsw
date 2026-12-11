const {
  mysqlTable,
  varchar,
  int,
  tinyint,
  date,
  time,
  datetime,
  primaryKey,
} = require('drizzle-orm/mysql-core');

const usuario = mysqlTable('usuario', {
  legajo: varchar('legajo', { length: 6 }).primaryKey(),
  nombre: varchar('nombre', { length: 100 }).notNull(),
  apellido: varchar('apellido', { length: 100 }).notNull(),
  email: varchar('email', { length: 100 }).notNull(),
  password: varchar('password', { length: 100 }).notNull(),
  tipoUsuario: varchar('tipoUsuario', { length: 45 }).notNull(),
});

const laboratorio = mysqlTable('laboratorio', {
  idLaboratorio: int('idLaboratorio').autoincrement().primaryKey(),
  nombreLaboratorio: varchar('nombreLaboratorio', { length: 100 }),
});

const computadora = mysqlTable('computadora', {
  idComputadora: int('idComputadora').autoincrement().primaryKey(),
  procesador: varchar('procesador', { length: 100 }),
  descripcionRam: varchar('descripcionRam', { length: 100 }),
  descripcionAlmacenamiento: varchar('descripcionAlmacenamiento', { length: 200 }),
  laboratorioIdLaboratorio: int('Laboratorio_idLaboratorio')
    .notNull()
    .references(() => laboratorio.idLaboratorio, { onDelete: 'cascade' }),
  imagen: varchar('imagen', { length: 255 }),
});

const maquinavirtual = mysqlTable('maquinavirtual', {
  idMaquinaVirtual: int('idMaquinaVirtual').autoincrement().primaryKey(),
  sistemaOperativo: varchar('sistemaOperativo', { length: 100 }),
  materias: varchar('materias', { length: 300 }),
  programas: varchar('programas', { length: 500 }),
});

const computadoraMaquinavirtual = mysqlTable(
  'computadora_maquinavirtual',
  {
    idComputadora: int('idComputadora')
      .notNull()
      .references(() => computadora.idComputadora, { onDelete: 'cascade' }),
    idMaquinaVirtual: int('idMaquinaVirtual')
      .notNull()
      .references(() => maquinavirtual.idMaquinaVirtual, { onDelete: 'cascade' }),
  },
  (table) => ({
    pk: primaryKey({ columns: [table.idComputadora, table.idMaquinaVirtual] }),
  }),
);

const requerimiento = mysqlTable('requerimiento', {
  idRequerimiento: int('idRequerimiento').autoincrement().primaryKey(),
  tipoRequerimiento: varchar('tipoRequerimiento', { length: 45 }).notNull(),
  estado: varchar('estado', { length: 45 }).notNull(), // sin default: un insert sin estado tiene que fallar
  comentarioEncargado: varchar('comentarioEncargado', { length: 1000 }),
  legajoEncargado: varchar('legajoEncargado', { length: 6 }).references(() => usuario.legajo),
  legajoDocente: varchar('legajoDocente', { length: 6 }).references(() => usuario.legajo),
  hdmi: tinyint('hdmi'),
  vga: tinyint('vga'),
  mouse: tinyint('mouse'),
  idLaboratorio: int('idLaboratorio').references(() => laboratorio.idLaboratorio),
  tipoReserva: varchar('tipoReserva', { length: 45 }),
  descripcion: varchar('descripcion', { length: 45 }),
  materia: varchar('materia', { length: 45 }),
  fechaInicio: date('fechaInicio', { mode: 'string' }),
  fechaFin: date('fechaFin', { mode: 'string' }),
  horaInicio: time('horaInicio'),
  horaFin: time('horaFin'),
  zapatilla: int('zapatilla'),
  proyector: int('proyector'),
});

const files = mysqlTable('files', {
  id: int('id').autoincrement().primaryKey(),
  imagen: varchar('imagen', { length: 250 }),
  nombre: varchar('nombre', { length: 250 }),
  fechaCreacion: datetime('fecha_creacion'),
});

module.exports = {
  usuario,
  laboratorio,
  computadora,
  maquinavirtual,
  computadoraMaquinavirtual,
  requerimiento,
  files,
};
