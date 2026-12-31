import { Link } from "react-router-dom";

function Register() {
  return (
    <div>
      <h1>Create Student Account</h1>

      <p>Student Registration</p>

      <Link to="/">
        Back to CampusCoin
      </Link>

      <br />

      <Link to="/login">
        Already have an account? Login
      </Link>
    </div>
  );
}

export default Register;