export const VALID_DEPARTMENTS = ["CSE", "IT", "ECE", "AI & DS", "ME", "CE"];
export const VALID_YEARS = ["1st Year", "2nd Year", "3rd Year", "4th Year"];

/**
 * Validates and normalizes incoming student JSON payloads.
 * Supports both snake_case (full_name) and camelCase (fullName) field names.
 */
export function validateStudentPayload(req, res, next) {
  const body = req.body ?? {};

  const fullName = String(body.full_name ?? body.fullName ?? "").trim();
  const rollNumber = String(body.roll_number ?? body.rollNumber ?? "")
    .trim()
    .toUpperCase();
  const email = String(body.email ?? "").trim().toLowerCase();
  const phone = String(body.phone ?? "").replace(/\D/g, "");
  const department = String(body.department ?? "").trim();
  const academicYear = String(body.academic_year ?? body.academicYear ?? body.year ?? "").trim();
  const rawCgpa = body.cgpa;

  const errors = {};

  if (fullName.length < 2) {
    errors.full_name = "Full name must be at least 2 characters.";
  }

  if (!rollNumber || !/^[A-Z0-9-]{3,20}$/.test(rollNumber)) {
    errors.roll_number = "Roll number must be 3–20 alphanumeric characters or hyphens (e.g. CS2025-01).";
  }

  if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    errors.email = "A valid email address is required.";
  }

  if (phone.length !== 10) {
    errors.phone = "Phone number must contain exactly 10 digits.";
  }

  if (!VALID_DEPARTMENTS.includes(department)) {
    errors.department = `Department must be one of: ${VALID_DEPARTMENTS.join(", ")}.`;
  }

  if (!VALID_YEARS.includes(academicYear)) {
    errors.academic_year = `Academic year must be one of: ${VALID_YEARS.join(", ")}.`;
  }

  let cgpa = null;
  if (rawCgpa !== undefined && rawCgpa !== null && String(rawCgpa).trim() !== "") {
    const parsedCgpa = Number(rawCgpa);
    if (Number.isNaN(parsedCgpa) || parsedCgpa < 0 || parsedCgpa > 10) {
      errors.cgpa = "CGPA must be a number between 0.00 and 10.00.";
    } else {
      cgpa = Number(parsedCgpa.toFixed(2));
    }
  }

  if (Object.keys(errors).length > 0) {
    return res.status(400).json({
      success: false,
      message: "Validation failed.",
      errors,
    });
  }

  req.validatedStudent = {
    full_name: fullName,
    roll_number: rollNumber,
    email,
    phone,
    department,
    academic_year: academicYear,
    cgpa,
  };

  return next();
}

/**
 * Validates positive integer route :id parameters.
 */
export function validateStudentIdParam(req, res, next) {
  const id = Number(req.params.id);
  if (!Number.isInteger(id) || id <= 0) {
    return res.status(400).json({
      success: false,
      message: "Invalid student ID. Expected a positive integer.",
    });
  }
  req.studentId = id;
  return next();
}
