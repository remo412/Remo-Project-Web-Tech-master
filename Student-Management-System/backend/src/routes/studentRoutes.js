const { Router } = require('express');
const {
  createStudent,
  getStudents,
  getStudentById,
  searchStudents,
  updateStudent,
  deleteStudent
} = require('../controllers/studentController');

const router = Router();

router.get('/', getStudents);
router.get('/search', searchStudents);
router.get('/:id', getStudentById);
router.post('/', createStudent);
router.put('/:id', updateStudent);
router.delete('/:id', deleteStudent);

module.exports = router;
