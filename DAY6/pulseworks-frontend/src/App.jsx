import React, { useEffect, useState } from "react";

const API_URL = "http://localhost:5000/api/users";

function App() {
  const [users, setUsers] = useState([]);
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [age, setAge] = useState("");
  const [role, setRole] = useState("student");
  const [error, setError] = useState("");

  async function loadUsers() {
    try {
      const response = await fetch(API_URL);
      if (!response.ok) throw new Error("Could not load users.");

      const data = await response.json();
      setUsers(
        data.map((user) => ({
          ...user,
          id: user.id || user._id,
          fullName: user.fullName || user.name,
        }))
      );
    } catch (error) {
      setError(error.message);
    }
  }

  useEffect(() => {
    loadUsers();
  }, []);

  async function addUser(event) {
    event.preventDefault();
    setError("");

    try {
      const response = await fetch(API_URL, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: fullName,
          fullName,
          email,
          age: Number(age),
          role: role,
        }),
      });

      if (!response.ok) throw new Error("Could not create user.");

      setFullName("");
      setEmail("");
      setAge("");
      setRole("student");
      loadUsers();
    } catch (error) {
      setError(error.message);
    }
  }

  async function deleteUser(id) {
    setError("");

    try {
      const response = await fetch(`${API_URL}/${id}`, {
        method: "DELETE",
      });

      if (!response.ok) throw new Error("Could not delete user.");

      setUsers(users.filter((user) => (user.id || user._id) !== id));
    } catch (error) {
      setError(error.message);
    }
  }

  return (
    <main className="container">
      <h1>User Management</h1>

      <section className="card">
        <h2>Add New User</h2>
        <form onSubmit={addUser}>
          <label htmlFor="fullName">Full Name</label>
          <input
            id="fullName"
            type="text"
            placeholder="Enter your name"
            value={fullName}
            onChange={(event) => setFullName(event.target.value)}
            required
          />

          <label htmlFor="email">Email</label>
          <input
            id="email"
            type="email"
            placeholder="Enter your email"
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            required
          />

          <label htmlFor="age">Age</label>
          <input
            id="age"
            type="number"
            placeholder="Enter age"
            min="1"
            value={age}
            onChange={(event) => setAge(event.target.value)}
            required
          />

          <label htmlFor="role">Role</label>
          <select id="role" value={role} onChange={(event) => setRole(event.target.value)} required>
            <option value="student">Student</option>
            <option value="admin">Admin</option>
          </select>

          <button type="submit">Create User</button>
        </form>
      </section>

      <section className="card">
        <h2>All Users</h2>
        {error && <p className="error">{error}</p>}

        {users.length === 0 ? (
          <p>No users yet.</p>
        ) : (
          <ul>
            {users.map((user) => (
              <li key={user.id || `${user.email}-${user.fullName}`}>
                <div>
                  <strong>{user.fullName}</strong>
                  <p>{user.email} · Age {user.age} · {user.role}</p>
                </div>
                <button
                  className="delete-button"
                  type="button"
                  onClick={() => deleteUser(user.id)}
                >
                  Delete
                </button>
              </li>
            ))}
          </ul>
        )}
      </section>
    </main>
  );
}

export default App;
