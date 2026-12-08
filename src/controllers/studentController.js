/**
 * Creates student CRUD controllers bound to a MySQL connection pool.
 */
export function createStudentController(dbPool) {
  return {
    // POST /api/students — Register a new student
    async registerStudent(req, res, next) {
      try {
        const {
          full_name,
          roll_number,
          email,
          phone,
          department,
          academic_year,
          cgpa,
        } = req.validatedStudent;

        const [insertResult] = await dbPool.execute(
          `INSERT INTO students
            (full_name, roll_number, email, phone, department, academic_year, cgpa)
           VALUES (?, ?, ?, ?, ?, ?, ?)`,
          [full_name, roll_number, email, phone, department, academic_year, cgpa]
        );

        const [rows] = await dbPool.execute(
          "SELECT * FROM students WHERE id = ?",
          [insertResult.insertId]
        );

        return res.status(201).json({
          success: true,
          message: "Student registered successfully.",
          data: rows[0],
        });
      } catch (error) {
        return next(error);
      }
    },

    // GET /api/students — Retrieve all students (with optional search/department/year filters)
    async getAllStudents(req, res, next) {
      try {
        const search = String(req.query.search || "").trim();
        const department = String(req.query.department || "").trim();
        const year = String(req.query.year || "").trim();

        const conditions = [];
        const params = [];

        if (search) {
          conditions.push("(full_name LIKE ? OR roll_number LIKE ? OR email LIKE ?)");
          const likePattern = `%${search}%`;
          params.push(likePattern, likePattern, likePattern);
        }

        if (department) {
          conditions.push("department = ?");
          params.push(department);
        }

        if (year) {
          conditions.push("academic_year = ?");
          params.push(year);
        }

        const whereClause = conditions.length > 0 ? `WHERE ${conditions.join(" AND ")}` : "";
        const [rows] = await dbPool.execute(
          `SELECT * FROM students ${whereClause} ORDER BY id DESC`,
          params
        );

        return res.status(200).json({
          success: true,
          count: rows.length,
          data: rows,
        });
      } catch (error) {
        return next(error);
      }
    },

    // GET /api/students/:id — Retrieve a single student by ID
    async getStudentById(req, res, next) {
      try {
        const [rows] = await dbPool.execute(
          "SELECT * FROM students WHERE id = ?",
          [req.studentId]
        );

        if (rows.length === 0) {
          return res.status(404).json({
            success: false,
            message: `Student with ID ${req.studentId} not found.`,
          });
        }

        return res.status(200).json({
          success: true,
          data: rows[0],
        });
      } catch (error) {
        return next(error);
      }
    },

    // PUT /api/students/:id — Update an existing student record
    async updateStudent(req, res, next) {
      try {
        const {
          full_name,
          roll_number,
          email,
          phone,
          department,
          academic_year,
          cgpa,
        } = req.validatedStudent;

        const [updateResult] = await dbPool.execute(
          `UPDATE students
           SET full_name = ?,
               roll_number = ?,
               email = ?,
               phone = ?,
               department = ?,
               academic_year = ?,
               cgpa = ?
           WHERE id = ?`,
          [
            full_name,
            roll_number,
            email,
            phone,
            department,
            academic_year,
            cgpa,
            req.studentId,
          ]
        );

        if (updateResult.affectedRows === 0) {
          return res.status(404).json({
            success: false,
            message: `Student with ID ${req.studentId} not found.`,
          });
        }

        const [rows] = await dbPool.execute(
          "SELECT * FROM students WHERE id = ?",
          [req.studentId]
        );

        return res.status(200).json({
          success: true,
          message: "Student updated successfully.",
          data: rows[0],
        });
      } catch (error) {
        return next(error);
      }
    },

    // DELETE /api/students/:id — Remove a student record
    async deleteStudent(req, res, next) {
      try {
        const [deleteResult] = await dbPool.execute(
          "DELETE FROM students WHERE id = ?",
          [req.studentId]
        );

        if (deleteResult.affectedRows === 0) {
          return res.status(404).json({
            success: false,
            message: `Student with ID ${req.studentId} not found.`,
          });
        }

        return res.status(200).json({
          success: true,
          message: `Student with ID ${req.studentId} deleted successfully.`,
        });
      } catch (error) {
        return next(error);
      }
    },
  };
}
