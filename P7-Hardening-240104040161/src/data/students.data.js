const students = [
  { id: 1, nim: '240104040161', nama: 'Zakiah Khairani', kelas: 'TI 24 B' },
  { id: 2, nim: '240104040001', nama: 'Contoh Mahasiswa', kelas: 'TI 24 A' }
];
let nextId = 3;

module.exports = {
  students,
  newId() {
    return nextId++;
  }
};
