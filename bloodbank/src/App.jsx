// src/App.jsx
import React, { Component } from "react";
import "./App.css";
import { callApi, setSession } from "./api";

class App extends Component {
  constructor(props) {
    super(props);
    // bind methods
    this.userRegistration = this.userRegistration.bind(this);
    this.forgetpassword = this.forgetpassword.bind(this);
    this.signin = this.signin.bind(this);
    this.getResponse = this.getResponse.bind(this);
    this.signinResponse = this.signinResponse.bind(this);
    this.showSignin = this.showSignin.bind(this);
    this.showSignup = this.showSignup.bind(this);
    this.closeSignin = this.closeSignin.bind(this);
  }

  showSignin() {
    const popup = document.getElementById("popup");
    if (!popup) return;
    popup.style.display = "block";
    document.getElementById("popupHeader").innerHTML = "LogIn";
    document.getElementById("signin").style.display = "block";
    document.getElementById("signup").style.display = "none";
    const u = document.getElementById("username");
    const p = document.getElementById("password");
    if (u) u.value = "";
    if (p) p.value = "";
  }

  showSignup() {
    const popup = document.getElementById("popup");
    if (!popup) return;
    popup.style.display = "block";
    document.getElementById("popupHeader").innerHTML = "Create new Account";
    document.getElementById("signin").style.display = "none";
    document.getElementById("signup").style.display = "block";
    ["firstname","email","role","signuppassword","confirmpassword"].forEach(id => {
      const el = document.getElementById(id);
      if (el) el.style.border = "";
    });
  }

  closeSignin(event) {
    if (event.target && event.target.id === "popup") {
      const popup = document.getElementById("popup");
      if (popup) popup.style.display = "none";
    }
  }

  userRegistration() {
    const fullname = document.getElementById("firstname");
    const email = document.getElementById("email");
    const role = document.getElementById("role");
    const signuppassword = document.getElementById("signuppassword");
    const confirmpassword = document.getElementById("confirmpassword");

    [fullname, email, role, signuppassword, confirmpassword].forEach(el => {
      if (el) el.style.border = "";
    });

    if (!fullname || !fullname.value) { if (fullname) fullname.style.border = "1px solid red"; if (fullname) fullname.focus(); return; }
    if (!email || !email.value) { if (email) email.style.border = "1px solid red"; if (email) email.focus(); return; }
    if (!role || !role.value) { if (role) role.style.border = "1px solid red"; if (role) role.focus(); return; }
    if (!signuppassword || !signuppassword.value) { if (signuppassword) signuppassword.style.border = "1px solid red"; if (signuppassword) signuppassword.focus(); return; }
    if (!confirmpassword || !confirmpassword.value) { if (confirmpassword) confirmpassword.style.border = "1px solid red"; if (confirmpassword) confirmpassword.focus(); return; }
    if (signuppassword.value !== confirmpassword.value) { if (signuppassword) signuppassword.style.border = "1px solid red"; if (signuppassword) signuppassword.focus(); return; }

    const payload = {
      fullname: fullname.value,
      email: email.value,
      role: Number(role.value),
      password: signuppassword.value
    };

    callApi("POST", "/users/signup", JSON.stringify(payload))
      .then(this.getResponse)
      .catch(err => {
        alert(`Signup request failed: ${err.status || ""} ${err.message}\n${err.body || ""}`);
      });
  }

  getResponse(resText) {
    const resp = (resText || "").split("::");
    alert(resp[1] || "No response text");
    if (resp[0] === "200") {
      const signin = document.getElementById("signin");
      const signup = document.getElementById("signup");
      if (signin) signin.style.display = "block";
      if (signup) signup.style.display = "none";
    }
  }

  forgetpassword() {
    const username = document.getElementById("username");
    if (!username || !username.value) { if (username) username.style.border = "1px solid red"; if (username) username.focus(); return; }
    callApi("GET", `/users/forgetpassword/${encodeURIComponent(username.value)}`)
      .then(this.forgetpasswordResponse)
      .catch(err => {
        alert(`Forget password failed: ${err.status || ""} ${err.message}`);
      });
  }

  forgetpasswordResponse(resText) {
    const data = (resText || "").split("::");
    const div = document.getElementById("responseDiv1");
    if (!div) return;
    if (data[0] === "200") div.innerHTML = `<br/><label style='color:green'>${data[1]}</label>`;
    else div.innerHTML = `<br/><label style='color:red'>${data[1]}</label>`;
  }

  signin() {
    const username = document.getElementById("username");
    const password = document.getElementById("password");
    const responseDiv1 = document.getElementById("responseDiv1");

    if (responseDiv1) responseDiv1.innerHTML = "";

    if (!username || !username.value) { if (username) username.style.border = "1px solid red"; if (username) username.focus(); return; }
    if (!password || !password.value) { if (password) password.style.border = "1px solid red"; if (password) password.focus(); return; }

    const payload = { email: username.value, password: password.value };

    callApi("POST", "/users/signin", JSON.stringify(payload))
      .then(this.signinResponse)
      .catch(err => {
        if (responseDiv1) responseDiv1.innerHTML = `<br/><label style='color:red'>Sign in failed: ${err.status || ""} ${err.message}</label>`;
        else alert(`Sign in failed: ${err.status || ""} ${err.message}`);
      });
  }

  signinResponse(resText) {
    const parts = (resText || "").split("::");
    if (parts[0] === "200") {
      const token = parts[1];
      setSession("csrid", token, 1);
      // redirect to dashboard — change if your routing differs
      window.location.replace("/dashboard");
    } else {
      const responseDiv1 = document.getElementById("responseDiv1");
      if (responseDiv1) responseDiv1.innerHTML = `<br/><label style='color:red'>${parts[1] || "Sign-in failed"}</label>`;
      else alert(parts[1] || "Sign-in failed");
    }
  }

  render() {
    return (
      <div id="container">
        <div id="popup" onClick={this.closeSignin} style={{display:"none"}}>
          <div id="popupWindow">
            <div id="popupHeader">Login</div>

            <div id="signin" style={{display:"block"}}>
              <label className="usernameLabel">User Name</label>
              <input type="text" id="username" />
              <label className="passwordLabel">Password</label>
              <input type="password" id="password" />
              <div className="forgetpassword">Forget <label onClick={this.forgetpassword}>Password?</label></div>
              <button className="siginButton" onClick={this.signin}>SIGN IN</button>
              <div className="div1" id="responseDiv1"></div>
              <div className="div2">
                Don't have an Account?
                <label onClick={this.showSignup}> SIGN UP NOW</label>
              </div>
            </div>

            <div id="signup" style={{display:"none"}}>
              <label className="firstName">FullName:</label>
              <input type="text" id="firstname" />
              <label className="email">Email:</label>
              <input type="text" id="email" />
              <label>Select Role</label>
              <select id="role">
                <option value=""></option>
                <option value="1">Donor</option>
                <option value="2">Inventory</option>
                <option value="3">Requests</option>
              </select>
              <label className="password">Password:</label>
              <input type="password" id="signuppassword" />
              <label className="confirmpassword">Confirm Password</label>
              <input type="password" id="confirmpassword" />
              <button onClick={this.userRegistration}>Register</button>
              <div>Already You have an account?<span onClick={this.showSignin}>signIn</span></div>
            </div>

          </div>
        </div>

        <div id="header">
          <img className="logo" src="logo.jpg" alt="" />
          <div className="logoText"> 2300031498 Blood Banking System</div>
          <img className="signinIcon" src="signin.jpg" alt="" onClick={this.showSignin} />
          <label className="signinText" onClick={this.showSignin}>signIn</label>
        </div>

        <div id="content">
          <img src="dp.jpg" alt="" />
        </div>

        <div id="footer">
          <label className="copyrightText">copyright © 2024 All rights are reserved Blood Banking System</label>
        </div>
      </div>
    );
  }
}

export default App;
