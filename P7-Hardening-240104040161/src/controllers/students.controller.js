const data = require('../data/students.data');

function validateStudent(body) {
  const errors = [];
  const allowed = ['nim', 'nama', 'kelas'];
  if (!body || typeof body !== 'object' || Array.isArray(body)) {
    return ['Body harus berupa objek JSON.'];
  }
  for (const key of Object.keys(body)) {
    if (!allowed.includes(key)) errors.push(`Field ${key} tidak dikenal.`);
  }
  for (const key of allowed) {
    const value = body[key];
    if (typeof value !== 'string' || !value.trim()) {
      errors.push(`Field ${key} wajib berupa teks tidak kosong.`);
    } else if (value.trim().length > 100) {
      errors.push(`Field ${key} maksimal 100 karakter.`);
    }
  }
  return errors;
}

function clean(body) {
  return { nim: body.nim.trim(), nama: body.nama.trim(), kelas: body.kelas.trim() };
}

function findIndex(idParam) {
  const id = Number(idParam);
  return data.students.findIndex((item) => item.id === id);
}

exports.getAll = (req, res) => {
  res.json({ status: 'success', data: data.students });
};

exports.getById = (req, res, next) => {
  const index = findIndex(req.params.id);
  if (index === -1) {
    const err = new Error('Data mahasiswa tidak ditemukan.');
    err.status = 404;
    return next(err);
  }
  res.json({ status: 'success', data: data.students[index] });
};

exports.create = (req, res, next) => {
  const errors = validateStudent(req.body);
  if (errors.length) {
    const err = new Error('Validasi gagal.');
    err.status = 400;
    err.errors = errors;
    return next(err);
  }
  const item = { id: data.newId(), ...clean(req.body) };
  data.students.push(item);
  res.status(201).location(`/api/students/${item.id}`).json({ status: 'success', data: item });
};

exports.update = (req, res, next) => {
  const index = findIndex(req.params.id);
  if (index === -1) {
    const err = new Error('Data mahasiswa tidak ditemukan.');
    err.status = 404;
    return next(err);
  }
  const errors = validateStudent(req.body);
  if (errors.length) {
    const err = new Error('Validasi gagal.');
    err.status = 400;
    err.errors = errors;
    return next(err);
  }
  data.students[index] = { id: data.students[index].id, ...clean(req.body) };
  res.json({ status: 'success', data: data.students[index] });
};

exports.remove = (req, res, next) => {
  const index = findIndex(req.params.id);
  if (index === -1) {
    const err = new Error('Data mahasiswa tidak ditemukan.');
    err.status = 404;
    return next(err);
  }
  data.students.splice(index, 1);
  res.status(204).end();
};
