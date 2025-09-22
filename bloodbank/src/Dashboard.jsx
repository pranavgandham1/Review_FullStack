import React, { Component } from "react";
import "./Dashboard.css";
import { callApi, getSession, setSession } from "./api";
import MenuBar from "./MenuBar";
import Donor from "./Donor";
import Inventory from "./Inventory";
import Requests from "./Requests";

class Dashboard extends Component {
  constructor(props) {
    super(props);
    this.state = {
      fullname: "",
      activeComponents: null,
      loadingName: true,
    };
    this.fullnameResponse = this.fullnameResponse.bind(this);
    this.loadComponents = this.loadComponents.bind(this);
  }

  componentDidMount() {
    const crs = getSession("csrid");
    if (!crs) {
      this.logout(); // redirect to login if no token
      return;
    }

    // backend expects POST with { csrid: <token> }
    callApi("POST", "/users/getfullname", { csrid: crs })
      .then((resText) => {
        // your backend returns plain text full name; if it returns JSON adjust accordingly
        // try parse as JSON first, else use raw text
        let name = resText;
        try {
          // if backend returned "200::value" style, handle that
          if (resText.includes("::")) {
            const parts = resText.split("::");
            if (parts.length >= 2) name = parts.slice(1).join("::");
          } else {
            // if valid JSON string like "\"John Doe\"" parse it
            const maybe = JSON.parse(resText);
            if (typeof maybe === "string") name = maybe;
          }
        } catch (err) {
          // ignore, keep raw text
        }
        this.fullnameResponse(name);
      })
      .catch((err) => {
        console.error("Error getting fullname:", err);
        // if unauthorized, clear session & redirect
        if (err.status === 401 || err.status === 403) {
          this.logout();
        } else {
          this.fullnameResponse("");
        }
      });
  }

  fullnameResponse(response) {
    this.setState({ fullname: response || "", loadingName: false });
  }

  logout() {
    setSession("csrid", "", -1);
    window.location.replace("/");
  }

  loadComponents(mid) {
    const components = {
      "1": <Donor />,
      "2": <Inventory />,
      "3": <Requests />,
    };
    // mid might be number or string; convert to string for lookup
    const key = String(mid);
    const comp = components[key] || null;
    this.setState({ activeComponents: comp });
  }

  render() {
    const { fullname, activeComponents } = this.state;
    return (
      <div className="dashboard" style={{ display: "flex", minHeight: "100vh", flexDirection: "column" }}>
        <div className="header" style={{ display: "flex", alignItems: "center", justifyContent: "space-between", padding: 12, borderBottom: "1px solid #ddd", background: "#fff" }}>
          <div style={{ display: "flex", alignItems: "center" }}>
            <img className="logo" src="/logo.jpg" alt="" style={{ width: 48, marginRight: 12 }} />
            <div className="logoText" style={{ fontSize: 28, fontWeight: 700, color: "#d32f2f" }}>Blood Banking System</div>
          </div>
          <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
            <label style={{ fontWeight: 600 }}>{fullname}</label>
            <img className="logout" onClick={() => this.logout()} src="/logout.png" alt="logout" style={{ width: 36, cursor: "pointer" }} />
          </div>
        </div>

        <div style={{ display: "flex", flex: 1 }}>
          <div style={{ width: 260 }}>
            <MenuBar onMenuClick={this.loadComponents} />
          </div>

          <div className="outlet" style={{ flex: 1, padding: 20 }}>{activeComponents}</div>
        </div>
      </div>
    );
  }
}

export default Dashboard;
