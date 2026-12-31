import { Link } from "react-router-dom";

function Login() {
  return (
    <div>
      <h1>Student Login</h1>

      <p>Welcome back to CampusCoin.</p>

      <Link to="/">
        Back to Home
      </Link>

      <br />

      <Link to="/register">
        Don't have an account? Register
      </Link>
    </div>
  );
}

export default Login;