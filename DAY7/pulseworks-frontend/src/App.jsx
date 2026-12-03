import { useEffect, useRef, useState } from "react";
import axios from "axios";

const API_URL = import.meta.env.VITE_API_URL || "http://localhost:5000/api/users";
const emptyForm = { name: "", email: "", password: "", age: "" };

function getErrorMessage(error, fallback) {
  if (axios.isAxiosError(error)) {
    return error.response?.data?.message || error.message || fallback;
  }

  return error instanceof Error ? error.message : fallback;
}

function App() {
  const [formData, setFormData] = useState(emptyForm);
  const [students, setStudents] = useState([]);
  const [editingStudent, setEditingStudent] = useState(null);
  const [selectedImage, setSelectedImage] = useState(null);
  const [imagePreview, setImagePreview] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [deletingId, setDeletingId] = useState(null);
  const [error, setError] = useState("");
  const imageInputRef = useRef(null);

  useEffect(() => {
    if (!selectedImage) {
      setImagePreview("");
      return undefined;
    }

    const previewUrl = URL.createObjectURL(selectedImage);
    setImagePreview(previewUrl);
    return () => URL.revokeObjectURL(previewUrl);
  }, [selectedImage]);

  useEffect(() => {
    let active = true;

    async function loadStudents() {
      setError("");

      try {
        const response = await axios.get(API_URL);
        if (active) {
          setStudents(response.data);
        }
      } catch (requestError) {
        if (active) {
          setError(getErrorMessage(requestError, "Could not load students."));
        }
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    }

    loadStudents();
    return () => {
      active = false;
    };
  }, []);

  function resetForm() {
    setFormData(emptyForm);
    setEditingStudent(null);
    setSelectedImage(null);
    if (imageInputRef.current) {
      imageInputRef.current.value = "";
    }
  }

  function handleChange(event) {
    const { name, value } = event.target;
    setFormData((current) => ({ ...current, [name]: value }));
  }

  function handleEdit(student) {
    setError("");
    setEditingStudent(student);
    setFormData({
      name: student.name || "",
      email: student.email || "",
      password: "",
      age: student.age == null ? "" : String(student.age),
    });
    setSelectedImage(null);
    if (imageInputRef.current) {
      imageInputRef.current.value = "";
    }
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setError("");
    setSaving(true);

    const payload = new FormData();
    payload.append("name", formData.name.trim());
    payload.append("email", formData.email.trim());
    if (!editingStudent) {
      payload.append("password", formData.password);
    }
    payload.append("age", formData.age);
    payload.append("role", editingStudent?.role || "student");
    if (selectedImage) {
      payload.append("image", selectedImage);
    }

    try {
      if (editingStudent) {
        const response = await axios.put(`${API_URL}/${editingStudent._id}`, payload);
        setStudents((current) =>
          current.map((student) =>
            student._id === editingStudent._id ? response.data.user : student,
          ),
        );
      } else {
        const response = await axios.post(API_URL, payload);
        setStudents((current) => [...current, response.data.user]);
      }

      resetForm();
    } catch (requestError) {
      setError(
        getErrorMessage(
          requestError,
          `Could not ${editingStudent ? "update" : "add"} student.`,
        ),
      );
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete(student) {
    if (!window.confirm(`Delete ${student.name}? This cannot be undone.`)) {
      return;
    }

    setError("");
    setDeletingId(student._id);

    try {
      await axios.delete(`${API_URL}/${student._id}`, {
        data: { role: "admin" },
      });
      setStudents((current) =>
        current.filter((currentStudent) => currentStudent._id !== student._id),
      );
      if (editingStudent?._id === student._id) {
        resetForm();
      }
    } catch (requestError) {
      setError(getErrorMessage(requestError, "Could not delete student."));
    } finally {
      setDeletingId(null);
    }
  }

  return (
    <main className="page">
      <header className="page-header">
        <div className="brand-mark" aria-hidden="true">S</div>
        <div>
          <p className="eyebrow">STUDENT PORTAL</p>
          <h1>Student Management</h1>
          <p className="subtitle">Manage student records and profile photos.</p>
        </div>
      </header>

      {error && <p className="message error-message" role="alert">{error}</p>}

      <section className="content-grid">
        <form className="card student-form" onSubmit={handleSubmit}>
          <div className="section-heading">
            <span className="step-number">01</span>
            <div>
              <h2>{editingStudent ? "Edit student" : "Add a student"}</h2>
              <p>{editingStudent ? "Update the student details." : "Enter the student's details."}</p>
            </div>
          </div>

          <label htmlFor="name">Full name</label>
          <input
            id="name"
            name="name"
            type="text"
            placeholder="e.g. Alex Morgan"
            value={formData.name}
            onChange={handleChange}
            autoComplete="name"
            required
          />

          <label htmlFor="email">Email address</label>
          <input
            id="email"
            name="email"
            type="email"
            placeholder="student@example.com"
            value={formData.email}
            onChange={handleChange}
            autoComplete="email"
            required
          />

          {!editingStudent && (
            <>
              <label htmlFor="password">Password</label>
              <input
                id="password"
                name="password"
                type="password"
                value={formData.password}
                onChange={handleChange}
                autoComplete="new-password"
                minLength={8}
                required
              />
            </>
          )}

          <label htmlFor="age">Age</label>
          <input
            id="age"
            name="age"
            type="number"
            placeholder="Enter age"
            min="1"
            value={formData.age}
            onChange={handleChange}
            required
          />

          <label htmlFor="image">Profile image <span className="optional-label">Optional · up to 5 MB</span></label>
          <input
            ref={imageInputRef}
            id="image"
            name="image"
            type="file"
            accept="image/*"
            onChange={(event) => setSelectedImage(event.target.files?.[0] || null)}
          />
          {(imagePreview || (editingStudent && !selectedImage && editingStudent.imageUrl)) && (
            <div className="form-image-preview">
              <img
                src={imagePreview || editingStudent.imageUrl}
                alt="Selected student profile"
              />
              <span>{selectedImage ? selectedImage.name : "Current profile image"}</span>
            </div>
          )}

          <button className="primary-button" type="submit" disabled={saving}>
            {saving ? "Saving..." : editingStudent ? "Save changes" : "Add student"}
            {!saving && <span aria-hidden="true">→</span>}
          </button>
          {editingStudent && (
            <button className="secondary-button" type="button" onClick={resetForm} disabled={saving}>
              Cancel editing
            </button>
          )}
        </form>

        <section className="card students-card" aria-labelledby="students-title">
          <div className="section-heading students-heading">
            <span className="step-number">02</span>
            <div>
              <h2 id="students-title">All students</h2>
              <p>Student profiles and contact details.</p>
            </div>
            <span className="student-count">{students.length}</span>
          </div>

          {loading ? (
            <p className="empty-state">Loading students...</p>
          ) : students.length === 0 ? (
            <p className="empty-state">No students yet. Add the first student using the form.</p>
          ) : (
            <ul className="student-list">
              {students.map((student) => (
                <li className="student-item" key={student._id}>
                  {student.imageUrl ? (
                    <img className="avatar student-photo" src={student.imageUrl} alt={`${student.name}'s profile`} />
                  ) : (
                    <div className="avatar" aria-hidden="true">
                      {student.name?.charAt(0).toUpperCase() || "?"}
                    </div>
                  )}
                  <div className="student-details">
                    <h3>{student.name}</h3>
                    <p>{student.email}</p>
                    <span>{student.age} years · {student.role || "student"}</span>
                  </div>
                  <div className="student-actions">
                    <button
                      className="edit-button"
                      type="button"
                      onClick={() => handleEdit(student)}
                      disabled={saving || deletingId === student._id}
                      aria-label={`Edit ${student.name}`}
                    >
                      Edit
                    </button>
                    <button
                      className="delete-button"
                      type="button"
                      onClick={() => handleDelete(student)}
                      disabled={deletingId === student._id}
                      aria-label={`Delete ${student.name}`}
                    >
                      {deletingId === student._id ? "Deleting..." : "Delete"}
                    </button>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </section>
      </section>

      <footer>Student records · Profile images stored by the backend</footer>
    </main>
  );
}

export default App;
