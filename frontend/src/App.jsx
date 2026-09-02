import { useEffect, useState } from "react";

import Login from "./Login";
import Books from "./Books";
import Members from "./Members";
import Transactions from "./Transactions";

function App() {
  const [user, setUser] = useState(() => {
    const savedUser = localStorage.getItem("user");
    return savedUser ? JSON.parse(savedUser) : null;
  });

  const [page, setPage] = useState("home");

  const [books, setBooks] = useState([]);
  const [members, setMembers] = useState([]);

  const token = localStorage.getItem("token");

  async function loadBooks() {
    try {
      const response = await fetch(
        "http://localhost:5000/api/books",
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      const data = await response.json();

      if (response.ok) {
        setBooks(data);
      }
    } catch (error) {
      console.error("Error loading books:", error);
    }
  }

  async function loadMembers() {
    try {
      const response = await fetch(
        "http://localhost:5000/api/members",
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      const data = await response.json();

      if (response.ok) {
        setMembers(data);
      }
    } catch (error) {
      console.error("Error loading members:", error);
    }
  }

  useEffect(() => {
    if (user) {
      loadBooks();

      if (user.role === "admin") {
        loadMembers();
      }
    }
  }, [user]);

  function handleLogin(loggedInUser) {
    setUser(loggedInUser);

    localStorage.setItem(
      "user",
      JSON.stringify(loggedInUser)
    );

    setPage("home");
  }

  function handleLogout() {
    localStorage.removeItem("user");
    localStorage.removeItem("token");

    setUser(null);
    setPage("home");
  }

  if (!user) {
    return <Login onLogin={handleLogin} />;
  }

  const totalBooks = books.length;

  const availableBooks = books.filter(
    (book) => book.status === "Available"
  ).length;

  const issuedBooks = books.filter(
    (book) => book.status === "Issued"
  ).length;

  const totalMembers = members.length;

  return (
    <div>

      {/* ================= NAVBAR ================= */}

      <nav className="navbar">

        <div className="logo">
          📚 Library Management
        </div>

        <div className="nav-links">

          <button
            className="nav-button"
            onClick={() => setPage("home")}
          >
            🏠 Home
          </button>

          <button
            className="nav-button"
            onClick={() => setPage("books")}
          >
            📚 Books
          </button>

          {/* ADMIN ONLY */}

          {user.role === "admin" && (
            <>
              <button
                className="nav-button"
                onClick={() => setPage("members")}
              >
                👥 Members
              </button>

              <button
                className="nav-button"
                onClick={() => setPage("transactions")}
              >
                🔄 Issue / Return
              </button>
            </>
          )}

          <button
            className="nav-button"
            onClick={handleLogout}
          >
            🚪 Logout
          </button>

        </div>

      </nav>

      {/* ================= HOME ================= */}

      {page === "home" && (
        <>
          <div className="welcome">

            <h1>
              👋 Welcome,{" "}
              {user.role === "admin"
                ? "Admin"
                : user.name}
            </h1>

            <p>
              Manage your library easily.
            </p>

          </div>

          {/* STATISTICS */}

          <div className="stats">

            <div className="stat-card purple">
              <span>📚</span>

              <div>
                <p>Total Books</p>
                <h2>{totalBooks}</h2>
              </div>
            </div>

            <div className="stat-card green">
              <span>✅</span>

              <div>
                <p>Available Books</p>
                <h2>{availableBooks}</h2>
              </div>
            </div>

            <div className="stat-card orange">
              <span>📖</span>

              <div>
                <p>Issued Books</p>
                <h2>{issuedBooks}</h2>
              </div>
            </div>

            {user.role === "admin" && (
              <div className="stat-card pink">
                <span>👥</span>

                <div>
                  <p>Total Members</p>
                  <h2>{totalMembers}</h2>
                </div>
              </div>
            )}

          </div>

          {/* QUICK ACTIONS */}

          <div className="quick-section">

            <h2>Quick Actions</h2>

            <div className="quick-actions">

              <button
                className="action-card purple-action"
                onClick={() => setPage("books")}
              >
                <strong>📚 View Books</strong>

                <small>
                  Browse library books
                </small>
              </button>

              {user.role === "admin" && (
                <>
                  <button
                    className="action-card pink-action"
                    onClick={() => setPage("members")}
                  >
                    <strong>👥 Manage Members</strong>

                    <small>
                      Add or remove members
                    </small>
                  </button>

                  <button
                    className="action-card orange-action"
                    onClick={() =>
                      setPage("transactions")
                    }
                  >
                    <strong>🔄 Issue / Return</strong>

                    <small>
                      Manage book transactions
                    </small>
                  </button>
                </>
              )}

            </div>

          </div>
        </>
      )}

      {/* ================= BOOKS ================= */}

      {page === "books" && <Books />}

      {/* ================= MEMBERS ================= */}

      {page === "members" &&
        user.role === "admin" && <Members />}

      {/* ================= ISSUE / RETURN ================= */}

      {page === "transactions" &&
        user.role === "admin" && <Transactions />}

    </div>
  );
}

export default App;