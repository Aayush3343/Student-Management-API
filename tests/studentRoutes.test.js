import test from "node:test";
import assert from "node:assert/strict";
import { createApp } from "../src/app.js";

/**
 * Lightweight in-memory MySQL pool double to verify HTTP routes,
 * validation, duplicate-entry handling, and error responses without a live DB.
 */
function createMockPool() {
  let nextId = 1;
  const rows = [];

  return {
    async query(sql) {
      if (sql.includes("SELECT 1")) {
        return [[{ ok: 1 }]];
      }
      return [[]];
    },
    async execute(sql, params = []) {
      const normalized = sql.replace(/\s+/g, " ").trim();

      if (normalized.startsWith("INSERT INTO students")) {
        const [full_name, roll_number, email, phone, department, academic_year, cgpa] = params;
        const dup = rows.some((r) => r.roll_number === roll_number || r.email === email);
        if (dup) {
          const err = new Error("Duplicate entry");
          err.code = "ER_DUP_ENTRY";
          throw err;
        }
        const record = {
          id: nextId++,
          full_name,
          roll_number,
          email,
          phone,
          department,
          academic_year,
          cgpa,
        };
        rows.push(record);
        return [{ insertId: record.id }];
      }

      if (normalized.startsWith("SELECT * FROM students WHERE id = ?")) {
        const match = rows.filter((r) => r.id === params[0]);
        return [match];
      }

      if (normalized.startsWith("SELECT * FROM students")) {
        let filtered = [...rows];
        let idx = 0;
        if (normalized.includes("full_name LIKE ?")) {
          const term = params[idx].replace(/%/g, "").toLowerCase();
          idx += 3;
          filtered = filtered.filter(
            (r) =>
              r.full_name.toLowerCase().includes(term) ||
              r.roll_number.toLowerCase().includes(term) ||
              r.email.toLowerCase().includes(term)
          );
        }
        if (normalized.includes("department = ?")) {
          const dept = params[idx++];
          filtered = filtered.filter((r) => r.department === dept);
        }
        if (normalized.includes("academic_year = ?")) {
          const yr = params[idx++];
          filtered = filtered.filter((r) => r.academic_year === yr);
        }
        return [filtered.sort((a, b) => b.id - a.id)];
      }

      if (normalized.startsWith("UPDATE students")) {
        const [full_name, roll_number, email, phone, department, academic_year, cgpa, id] = params;
        const existing = rows.find((r) => r.id === id);
        if (!existing) {
          return [{ affectedRows: 0 }];
        }
        const dup = rows.some(
          (r) => r.id !== id && (r.roll_number === roll_number || r.email === email)
        );
        if (dup) {
          const err = new Error("Duplicate entry");
          err.code = "ER_DUP_ENTRY";
          throw err;
        }
        Object.assign(existing, {
          full_name,
          roll_number,
          email,
          phone,
          department,
          academic_year,
          cgpa,
        });
        return [{ affectedRows: 1 }];
      }

      if (normalized.startsWith("DELETE FROM students WHERE id = ?")) {
        const index = rows.findIndex((r) => r.id === params[0]);
        if (index === -1) {
          return [{ affectedRows: 0 }];
        }
        rows.splice(index, 1);
        return [{ affectedRows: 1 }];
      }

      throw new Error(`Unhandled SQL in mock pool: ${normalized}`);
    },
  };
}

test("Student Management REST API full CRUD & validation lifecycle", async (t) => {
  const app = createApp(createMockPool());
  const server = app.listen(0);
  const { port } = server.address();
  const baseUrl = `http://127.0.0.1:${port}`;

  t.after(() => server.close());

  // 1. Health check
  const healthRes = await fetch(`${baseUrl}/api/health`);
  assert.equal(healthRes.status, 200);
  const healthBody = await healthRes.json();
  assert.equal(healthBody.database, "connected");

  // 2. Reject invalid student registration payload
  const invalidRes = await fetch(`${baseUrl}/api/students`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ full_name: "A", email: "bad", phone: "123" }),
  });
  assert.equal(invalidRes.status, 400);

  // 3. Register valid student
  const createRes = await fetch(`${baseUrl}/api/students`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      full_name: "Aayush Sharma",
      roll_number: "CS2025-33",
      email: "aayush.sharma3343@gmail.com",
      phone: "9876543210",
      department: "CSE",
      academic_year: "2nd Year",
      cgpa: 9.28,
    }),
  });
  assert.equal(createRes.status, 201);
  const created = await createRes.json();
  assert.equal(created.data.id, 1);
  assert.equal(created.data.roll_number, "CS2025-33");

  // 4. Reject duplicate roll number with 409 Conflict
  const dupRes = await fetch(`${baseUrl}/api/students`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      full_name: "Other Student",
      roll_number: "CS2025-33",
      email: "other@college.edu",
      phone: "9998887776",
      department: "CSE",
      academic_year: "2nd Year",
    }),
  });
  assert.equal(dupRes.status, 409);

  // 5. Retrieve all & search filter
  const listRes = await fetch(`${baseUrl}/api/students?search=Aayush&department=CSE`);
  assert.equal(listRes.status, 200);
  const listBody = await listRes.json();
  assert.equal(listBody.count, 1);

  // 6. Retrieve by ID
  const getOneRes = await fetch(`${baseUrl}/api/students/1`);
  assert.equal(getOneRes.status, 200);

  // 7. Update student
  const updateRes = await fetch(`${baseUrl}/api/students/1`, {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      full_name: "Aayush Sharma",
      roll_number: "CS2025-33",
      email: "aayush.sharma3343@gmail.com",
      phone: "9876543210",
      department: "CSE",
      academic_year: "2nd Year",
      cgpa: 9.35,
    }),
  });
  assert.equal(updateRes.status, 200);
  const updated = await updateRes.json();
  assert.equal(updated.data.cgpa, 9.35);

  // 8. Delete student and confirm 404 afterwards
  const delRes = await fetch(`${baseUrl}/api/students/1`, { method: "DELETE" });
  assert.equal(delRes.status, 200);

  const missingRes = await fetch(`${baseUrl}/api/students/1`);
  assert.equal(missingRes.status, 404);
});
