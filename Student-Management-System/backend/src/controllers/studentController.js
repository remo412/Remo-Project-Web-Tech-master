const Student = require('../models/Student');

async function createStudent(req, res, next) {
  try {
    const student = await Student.create(req.body);
    res.status(201).json(student);
  } catch (error) {
    if (error.code === 11000) {
      error.status = 400;
      error.message = 'Student with this email or enrollment number already exists';
    }

    next(error);
  }
}

async function getStudents(req, res, next) {
  try {
    const students = await Student.find().sort({ createdAt: -1 });
    res.json(students);
  } catch (error) {
    next(error);
  }
}

async function getStudentById(req, res, next) {
  try {
    const student = await Student.findById(req.params.id);

    if (!student) {
      return res.status(404).json({ message: 'Student not found' });
    }

    res.json(student);
  } catch (error) {
    next(error);
  }
}

async function searchStudents(req, res, next) {
  try {
    const { query } = req.query;

    if (!query) {
      return res.status(400).json({ message: 'Please provide a search term' });
    }

    const regexQuery = new RegExp(query, 'i');
    const matches = await Student.find({
      $or: [
        { name: regexQuery },
        { enrollmentNumber: regexQuery },
        { course: regexQuery }
      ]
    }).sort({ createdAt: -1 });

    res.json(matches);
  } catch (error) {
    next(error);
  }
}

async function updateStudent(req, res, next) {
  try {
    const student = await Student.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true
    });

    if (!student) {
      return res.status(404).json({ message: 'Student not found' });
    }

    res.json(student);
  } catch (error) {
    next(error);
  }
}

async function deleteStudent(req, res, next) {
  try {
    const student = await Student.findByIdAndDelete(req.params.id);

    if (!student) {
      return res.status(404).json({ message: 'Student not found' });
    }

    res.json({ message: 'Student deleted successfully' });
  } catch (error) {
    next(error);
  }
}

module.exports = {
  createStudent,
  getStudents,
  getStudentById,
  searchStudents,
  updateStudent,
  deleteStudent
};
