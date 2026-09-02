
import { useState } from "react";

function Login({ onLogin }) {
  const [loginType, setLoginType] = useState("user");

  const [isRegister, setIsRegister] = useState(false);

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [password, setPassword] = useState("");

  const [loading, setLoading] = useState(false);

  async function handleSubmit() {

    // =========================
    // USER REGISTRATION
    // =========================

    if (isRegister) {

      if (loginType !== "user") {
        return;
      }

      if (
        !name.trim() ||
        !email.trim() ||
        !phone.trim() ||
        !password.trim()
      ) {
        alert("Please fill all fields");
        return;
      }

      try {

        setLoading(true);

        const response = await fetch(
          "http://localhost:5000/api/register",
          {
            method: "POST",

            headers: {
              "Content-Type": "application/json",
            },

            body: JSON.stringify({
              name: name.trim(),
              email: email.trim().toLowerCase(),
              phone: phone.trim(),
              password: password.trim(),
            }),
          }
        );

        const data = await response.json();

        if (!response.ok) {
          alert(
            data.message ||
            "Registration failed"
          );
          return;
        }

        alert(
          "Registration successful! Please login."
        );

        setName("");
        setPhone("");
        setEmail("");
        setPassword("");

        setIsRegister(false);

      } catch (error) {

        console.error(
          "Registration error:",
          error
        );

        alert(
          "Unable to connect to server"
        );

      } finally {

        setLoading(false);

      }

      return;
    }


    // =========================
    // LOGIN VALIDATION
    // =========================

    if (
      !email.trim() ||
      !password.trim()
    ) {
      alert(
        "Please enter email and password"
      );
      return;
    }


    // =========================
    // LOGIN
    // =========================

    try {

      setLoading(true);

      const response = await fetch(
        "http://localhost:5000/api/login",
        {
          method: "POST",

          headers: {
            "Content-Type": "application/json",
          },

          body: JSON.stringify({
            email:
              email.trim().toLowerCase(),

            password:
              password.trim(),
          }),
        }
      );

      const data = await response.json();


      if (!response.ok) {

        alert(
          data.message ||
          "Invalid email or password"
        );

        return;
      }


      // =========================
      // CHECK SELECTED ROLE
      // =========================

      if (
        loginType === "admin" &&
        data.user.role !== "admin"
      ) {

        alert(
          "This account is not an admin account."
        );

        return;
      }


      if (
        loginType === "user" &&
        data.user.role !== "user"
      ) {

        alert(
          "Please select Admin to login with this account."
        );

        return;
      }


      // Save login information

      localStorage.setItem(
        "token",
        data.token
      );

      onLogin(data.user);

    } catch (error) {

      console.error(
        "Login error:",
        error
      );

      alert(
        "Unable to connect to server"
      );

    } finally {

      setLoading(false);

    }
  }


  // =========================
  // SWITCH USER / ADMIN
  // =========================

  function changeLoginType(type) {

    setLoginType(type);

    setIsRegister(false);

    setName("");
    setPhone("");
    setEmail("");
    setPassword("");
  }


  return (
    <div className="login-page">

      <div className="login-card">

        <div className="login-icon">
          📚
        </div>


        <h1>
          Library Management
        </h1>


        <p className="login-subtitle">

          {isRegister
            ? "Create your user account"
            : loginType === "admin"
            ? "Admin Login"
            : "Welcome back!"}

        </p>


        {/* USER / ADMIN BUTTONS */}

        <div
          style={{
            display: "flex",
            gap: "10px",
            marginBottom: "20px",
          }}
        >

          <button
            type="button"
            onClick={() =>
              changeLoginType("user")
            }

            style={{
              flex: 1,
              padding: "10px",
              borderRadius: "8px",
              border: "1px solid #ddd",
              cursor: "pointer",

              background:
                loginType === "user"
                  ? "#8a5cff"
                  : "#f3efff",

              color:
                loginType === "user"
                  ? "white"
                  : "#55516b",
            }}
          >
            👤 User
          </button>


          <button
            type="button"
            onClick={() =>
              changeLoginType("admin")
            }

            style={{
              flex: 1,
              padding: "10px",
              borderRadius: "8px",
              border: "1px solid #ddd",
              cursor: "pointer",

              background:
                loginType === "admin"
                  ? "#8a5cff"
                  : "#f3efff",

              color:
                loginType === "admin"
                  ? "white"
                  : "#55516b",
            }}
          >
            👑 Admin
          </button>

        </div>


        {/* REGISTRATION FIELDS */}

        {isRegister && (
          <>

            <input
              type="text"
              placeholder="Full Name"
              value={name}
              onChange={(e) =>
                setName(e.target.value)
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

          </>
        )}


        {/* EMAIL */}

        <input
          type="email"
          placeholder="Email"
          value={email}
          onChange={(e) =>
            setEmail(e.target.value)
          }
        />


        {/* PASSWORD */}

        <input
          type="password"
          placeholder="Password"
          value={password}
          onChange={(e) =>
            setPassword(e.target.value)
          }
        />


        {/* LOGIN / REGISTER BUTTON */}

        <button
          className="login-button"
          onClick={handleSubmit}
          disabled={loading}
        >

          {loading
            ? "Please wait..."
            : isRegister
            ? "Create Account"
            : "Login"}

        </button>


        {/* REGISTER OPTION */}

        {loginType === "user" && (
          <p className="switch-text">

            {isRegister
              ? "Already have an account?"
              : "Don't have an account?"}

            <button
              className="switch-button"

              onClick={() =>
                setIsRegister(!isRegister)
              }

              disabled={loading}
            >

              {isRegister
                ? " Login"
                : " Register"}

            </button>

          </p>
        )}

      </div>

    </div>
  );
}

export default Login;

