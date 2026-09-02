
import { useEffect, useState } from "react";

function Books() {
  const [books, setBooks] = useState([]);

  const [title, setTitle] = useState("");
  const [author, setAuthor] = useState("");
  const [category, setCategory] = useState("");

  const [search, setSearch] = useState("");

  const token = localStorage.getItem("token");

  // =========================
  // GET BOOKS
  // =========================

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

      if (!response.ok) {
        alert(data.message || "Failed to load books");
        return;
      }

      setBooks(data);

    } catch (error) {
      console.error("Error loading books:", error);
      alert("Unable to connect to server");
    }
  }


  useEffect(() => {
    loadBooks();
  }, []);


  // =========================
  // ADD BOOK
  // =========================

  async function addBook() {

    if (
      !title.trim() ||
      !author.trim() ||
      !category.trim()
    ) {
      alert("Please fill all fields");
      return;
    }

    try {

      const response = await fetch(
        "http://localhost:5000/api/books",
        {
          method: "POST",

          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },

          body: JSON.stringify({
            title: title.trim(),
            author: author.trim(),
            category: category.trim(),
          }),
        }
      );

      const data = await response.json();

      if (!response.ok) {
        alert(data.message || "Failed to add book");
        return;
      }

      alert("Book added successfully");

      setTitle("");
      setAuthor("");
      setCategory("");

      loadBooks();

    } catch (error) {

      console.error("Error adding book:", error);
      alert("Unable to connect to server");

    }
  }


  // =========================
  // DELETE BOOK
  // =========================

  async function deleteBook(id) {

    const confirmDelete = window.confirm(
      "Are you sure you want to delete this book?"
    );

    if (!confirmDelete) {
      return;
    }

    try {

      const response = await fetch(
        `http://localhost:5000/api/books/${id}`,
        {
          method: "DELETE",

          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      const data = await response.json();

      if (!response.ok) {
        alert(data.message || "Failed to delete book");
        return;
      }

      alert("Book deleted successfully");

      loadBooks();

    } catch (error) {

      console.error(
        "Error deleting book:",
        error
      );

      alert("Unable to connect to server");
    }
  }


  // =========================
  // SEARCH
  // =========================

  const filteredBooks = books.filter((book) => {

    const value = search
      .toLowerCase()
      .trim();

    return (
      book.title
        .toLowerCase()
        .includes(value) ||

      book.author
        .toLowerCase()
        .includes(value) ||

      book.category
        .toLowerCase()
        .includes(value)
    );
  });


  return (
    <div className="page-container">

      <div className="page-header">

        <div>
          <h2>📚 Books</h2>

          <p>
            Manage books in your library
          </p>
        </div>

      </div>


      {/* ADD BOOK */}

      <div className="form-card">

        <h3>
          Add New Book
        </h3>

        <div className="form-row">

          <input
            type="text"
            placeholder="Book Title"
            value={title}
            onChange={(e) =>
              setTitle(e.target.value)
            }
          />

          <input
            type="text"
            placeholder="Author"
            value={author}
            onChange={(e) =>
              setAuthor(e.target.value)
            }
          />

          <input
            type="text"
            placeholder="Category"
            value={category}
            onChange={(e) =>
              setCategory(e.target.value)
            }
          />

          <button
            className="primary-button"
            onClick={addBook}
          >
            + Add Book
          </button>

        </div>

      </div>


      {/* SEARCH */}

      <div className="search-box">

        <input
          type="text"
          placeholder="🔍 Search books..."
          value={search}
          onChange={(e) =>
            setSearch(e.target.value)
          }
        />

      </div>


      {/* BOOK LIST */}

      <div className="table-card">

        <div className="table-header">

          <h3>
            Book List
          </h3>

          <span>
            {filteredBooks.length} books
          </span>

        </div>


        {filteredBooks.length === 0 ? (

          <p className="empty-message">
            No books found.
          </p>

        ) : (

          <table>

            <thead>

              <tr>

                <th>ID</th>
                <th>Title</th>
                <th>Author</th>
                <th>Category</th>
                <th>Status</th>
                <th>Action</th>

              </tr>

            </thead>


            <tbody>

              {filteredBooks.map(
                (book) => (

                  <tr key={book.id}>

                    <td>
                      {book.id}
                    </td>

                    <td>
                      {book.title}
                    </td>

                    <td>
                      {book.author}
                    </td>

                    <td>
                      {book.category}
                    </td>

                    <td>

                      <span
                        className={
                          book.status ===
                          "Available"
                            ? "status-available"
                            : "status-issued"
                        }
                      >
                        {book.status}
                      </span>

                    </td>

                    <td>

                      <button
                        className="delete-button"
                        onClick={() =>
                          deleteBook(book.id)
                        }
                      >
                        Delete
                      </button>

                    </td>

                  </tr>

                )
              )}

            </tbody>

          </table>

        )}

      </div>

    </div>
  );
}

export default Books;

