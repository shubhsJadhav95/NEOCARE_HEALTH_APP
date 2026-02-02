import React, { useContext } from "react";
import logo from "../assets/logo.svg";
import { AppContext } from "../context/AppContext";

const Header = () => {
  const { userData } = useContext(AppContext);

  return (
      <div className="d-flex flex-column align-items-center justify-content-center py-5 px-3 text-center">

        {/* Header Image */}
        <img
            src={logo}
            alt="NeoCare Logo"
            className="mb-4 rounded-circle shadow-sm"
            style={{
              width: "40vw",  // responsive width for mobile
              maxWidth: "200px",
              height: "auto",
            }}
        />

        {/* Greeting */}
        <h5 className="fw-medium mb-2 fs-6 fs-sm-5">
          Welcome {userData ? userData.name : ""} <span role="img" aria-label="wave">👋</span>
        </h5>

        {/* Main Title */}
        <h1 className="fw-bold mb-3 display-6 display-sm-5">
          NeoCare Health Platform
        </h1>

        {/* Description */}
        <p
            className="text-muted mb-4"
            style={{
              maxWidth: "90%",   // keeps text within screen on small devices
              lineHeight: "1.5",
              fontSize: "1rem",
            }}
        >
          Take charge of your wellness—anytime, anywhere.
        </p>

        {/* Get Started Button */}
        <button
            className="btn btn-primary rounded-pill px-5 py-2 shadow-sm"
            style={{ fontSize: "1rem", minWidth: "180px" }}
        >
          Get Started
        </button>

        {/* Optional small tip */}
        <p className="text-muted mt-3" style={{ fontSize: "0.85rem" }}>
          No sign-up needed to explore!
        </p>
      </div>
  );
};

export default Header;
