import { useEffect, useState } from "react";

function Transactions() {
  const [books, setBooks] = useState([]);
  const [members, setMembers] = useState([]);
  const [transactions, setTransactions] = useState([]);

  const [bookId, setBookId] = useState("");
  const [memberId, setMemberId] = useState("");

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

      if (!response.ok) {
        alert(data.message || "Failed to load members");
        return;
      }

      setMembers(data);
    } catch (error) {
      console.error("Error loading members:", error);
      alert("Unable to connect to server");
    }
  }

  async function loadTransactions() {
    try {
      const response = await fetch(
        "http://localhost:5000/api/transactions",
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      const data = await response.json();

      if (!response.ok) {
        alert(
          data.message || "Failed to load transactions"
        );
        return;
      }

      setTransactions(data);
    } catch (error) {
      console.error(
        "Error loading transactions:",
        error
      );
      alert("Unable to connect to server");
    }
  }

  useEffect(() => {
    loadBooks();
    loadMembers();
    loadTransactions();
  }, []);

  async function issueBook() {
    if (!bookId || !memberId) {
      alert("Please select a book and member");
      return;
    }

    try {
      const response = await fetch(
        "http://localhost:5000/api/transactions",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({
            book_id: bookId,
            member_id: memberId,
          }),
        }
      );

      const data = await response.json();

      if (!response.ok) {
        alert(data.message || "Failed to issue book");
        return;
      }

      alert("Book issued successfully");

      setBookId("");
      setMemberId("");

      loadBooks();
      loadTransactions();
    } catch (error) {
      console.error("Error issuing book:", error);
      alert("Unable to connect to server");
    }
  }

  async function returnBook(id) {
    const confirmReturn = window.confirm(
      "Are you sure you want to return this book?"
    );

    if (!confirmReturn) return;

    try {
      const response = await fetch(
        `http://localhost:5000/api/transactions/${id}/return`,
        {
          method: "PUT",
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      const data = await response.json();

      if (!response.ok) {
        alert(data.message || "Failed to return book");
        return;
      }

      alert("Book returned successfully");

      loadBooks();
      loadTransactions();
    } catch (error) {
      console.error("Error returning book:", error);
      alert("Unable to connect to server");
    }
  }

  const availableBooks = books.filter(
    (book) => book.status === "Available"
  );

  return (
    <div className="page-container">
      <div className="page-header">
        <div>
          <h2>🔄 Issue & Return</h2>
          <p>Manage library book transactions</p>
        </div>
      </div>

      <div className="form-card">
        <h3>Issue Book</h3>

        <div className="form-row">
          <select
            value={bookId}
            onChange={(e) => setBookId(e.target.value)}
          >
            <option value="">Select Book</option>

            {availableBooks.map((book) => (
              <option key={book.id} value={book.id}>
                {book.title}
              </option>
            ))}
          </select>

          <select
            value={memberId}
            onChange={(e) => setMemberId(e.target.value)}
          >
            <option value="">Select Member</option>

            {members.map((member) => (
              <option key={member.id} value={member.id}>
                {member.name}
              </option>
            ))}
          </select>

          <button
            className="primary-button"
            onClick={issueBook}
          >
            📖 Issue Book
          </button>
        </div>
      </div>

      <div className="table-card">
        <div className="table-header">
          <h3>Transaction History</h3>

          <span>
            {transactions.length} transactions
          </span>
        </div>

        {transactions.length === 0 ? (
          <p className="empty-message">
            No transactions found.
          </p>
        ) : (
          <table>
            <thead>
              <tr>
                <th>ID</th>
                <th>Book</th>
                <th>Member</th>
                <th>Date</th>
                <th>Status</th>
                <th>Action</th>
              </tr>
            </thead>

            <tbody>
              {transactions.map((transaction) => (
                <tr key={transaction.id}>
                  <td>{transaction.id}</td>

                  <td>
                    {transaction.book_title}
                  </td>

                  <td>
                    {transaction.member_name}
                  </td>

                  <td>
                    {new Date(transaction.date).toLocaleDateString("en-IN", {
                      timeZone: "Asia/Kolkata",
                      day: "2-digit",
                      month: "2-digit",
                      year: "numeric"
                    })}
                  </td>

                  <td>
                    <span
                      className={
                        transaction.status === "Issued"
                          ? "status-issued"
                          : "status-returned"
                      }
                    >
                      {transaction.status}
                    </span>
                  </td>

                  <td>
                    {transaction.status === "Issued" && (
                      <button
                        className="return-button"
                        onClick={() =>
                          returnBook(transaction.id)
                        }
                      >
                        Return
                      </button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}

export default Transactions;