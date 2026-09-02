
import { useEffect, useState } from "react";

function Members() {
  const [members, setMembers] = useState([]);

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");

  const [search, setSearch] = useState("");

  const token = localStorage.getItem("token");

  // =========================
  // GET MEMBERS
  // =========================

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
        alert(
          data.message ||
          "Failed to load members"
        );
        return;
      }

      setMembers(data);

    } catch (error) {

      console.error(
        "Error loading members:",
        error
      );

      alert(
        "Unable to connect to server"
      );
    }
  }


  useEffect(() => {
    loadMembers();
  }, []);


  // =========================
  // ADD MEMBER
  // =========================

  async function addMember() {

    if (
      !name.trim() ||
      !email.trim() ||
      !phone.trim()
    ) {
      alert("Please fill all fields");
      return;
    }

    try {

      const response = await fetch(
        "http://localhost:5000/api/members",
        {
          method: "POST",

          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },

          body: JSON.stringify({
            name: name.trim(),
            email:
              email.trim().toLowerCase(),
            phone: phone.trim(),
          }),
        }
      );

      const data = await response.json();

      if (!response.ok) {
        alert(
          data.message ||
          "Failed to add member"
        );
        return;
      }

      alert(
        "Member added successfully"
      );

      setName("");
      setEmail("");
      setPhone("");

      loadMembers();

    } catch (error) {

      console.error(
        "Error adding member:",
        error
      );

      alert(
        "Unable to connect to server"
      );
    }
  }


  // =========================
  // DELETE MEMBER
  // =========================

  async function deleteMember(id) {

    const confirmDelete =
      window.confirm(
        "Are you sure you want to delete this member?"
      );

    if (!confirmDelete) {
      return;
    }

    try {

      const response = await fetch(
        `http://localhost:5000/api/members/${id}`,
        {
          method: "DELETE",

          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      const data = await response.json();

      if (!response.ok) {
        alert(
          data.message ||
          "Failed to delete member"
        );
        return;
      }

      alert(
        "Member deleted successfully"
      );

      loadMembers();

    } catch (error) {

      console.error(
        "Error deleting member:",
        error
      );

      alert(
        "Unable to connect to server"
      );
    }
  }


  // =========================
  // SEARCH
  // =========================

  const filteredMembers =
    members.filter((member) => {

      const value =
        search.toLowerCase().trim();

      return (
        member.name
          .toLowerCase()
          .includes(value) ||

        member.email
          .toLowerCase()
          .includes(value)
      );
    });


  return (
    <div className="page-container">

      <div className="page-header">

        <div>

          <h2>
            👥 Members
          </h2>

          <p>
            Manage library members
          </p>

        </div>

      </div>


      {/* ADD MEMBER */}

      <div className="form-card">

        <h3>
          Add New Member
        </h3>

        <div className="form-row">

          <input
            type="text"
            placeholder="Full Name"
            value={name}
            onChange={(e) =>
              setName(e.target.value)
            }
          />

          <input
            type="email"
            placeholder="Email"
            value={email}
            onChange={(e) =>
              setEmail(e.target.value)
            }
          />

          <input
            type="text"
            placeholder="Phone Number"
            value={phone}
            onChange={(e) =>
              setPhone(e.target.value)
            }
          />

          <button
            className="primary-button"
            onClick={addMember}
          >
            + Add Member
          </button>

        </div>

      </div>


      {/* SEARCH */}

      <div className="search-box">

        <input
          type="text"
          placeholder="🔍 Search members..."
          value={search}
          onChange={(e) =>
            setSearch(e.target.value)
          }
        />

      </div>


      {/* MEMBER LIST */}

      <div className="table-card">

        <div className="table-header">

          <h3>
            Member List
          </h3>

          <span>
            {filteredMembers.length} members
          </span>

        </div>


        {filteredMembers.length === 0 ? (

          <p className="empty-message">
            No members found.
          </p>

        ) : (

          <table>

            <thead>

              <tr>

                <th>ID</th>
                <th>Name</th>
                <th>Email</th>
                <th>Phone</th>
                <th>Action</th>

              </tr>

            </thead>


            <tbody>

              {filteredMembers.map(
                (member) => (

                  <tr key={member.id}>

                    <td>
                      {member.id}
                    </td>

                    <td>
                      {member.name}
                    </td>

                    <td>
                      {member.email}
                    </td>

                    <td>
                      {member.phone}
                    </td>

                    <td>

                      <button
                        className="delete-button"
                        onClick={() =>
                          deleteMember(
                            member.id
                          )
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

export default Members;

