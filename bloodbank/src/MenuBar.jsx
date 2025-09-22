// src/MenuBar.jsx
import React, { Component } from 'react';
import { callApi, getSession } from './api';
import './MenuBar.css';

class MenuBar extends Component {
  constructor(props) {
    super(props);
    this.state = {
      menuitems: [],
      error: ''
    };
    this.loadMenus = this.loadMenus.bind(this);
    this.onMenuClick = this.onMenuClick.bind(this);
  }

  componentDidMount() {
    // If backend expects csrid use it; otherwise empty body is OK
    const csr = getSession('csrid') || '';
    const body = csr ? JSON.stringify({ csrid: csr }) : '';

    // Using callApi in promise style. If your api.js still supports callback style
    // this will still work because api.js returns a promise when no callback is passed.
    callApi('POST', '/menus/getmenus', body)
      .then(text => this.loadMenus(text))
      .catch(err => {
        console.error('getmenus failed:', err);
        // If backend returns textual error like "401::..." show friendly message
        const msg = err && err.body ? err.body : (err.message || 'Failed to load menus');
        this.setState({ menuitems: [], error: `Error loading menus: ${msg}` });
      });
  }

  loadMenus(response) {
    // Defensive parsing: backend should return JSON array
    try {
      const data = typeof response === 'string' ? JSON.parse(response) : response;
      if (!Array.isArray(data)) {
        throw new Error('Menu response is not an array');
      }
      this.setState({ menuitems: data, error: '' });
    } catch (err) {
      console.error('Could not parse getmenus response:', err, 'raw:', response);
      this.setState({ menuitems: [], error: 'Error: Invalid menu response' });
    }
  }

  onMenuClick(mid) {
    if (typeof this.props.onMenuClick === 'function') {
      this.props.onMenuClick(mid);
    }
  }

  render() {
    const { menuitems, error } = this.state;

    return (
      <div className='menubar'>
        <div className='menuheader'><img src='/menu.png' alt=''/>MENU</div>

        <div className='menulist'>
          {error ? (
            <div style={{ color: 'red', padding: '12px' }}>{error}</div>
          ) : (
            <ul>
              {menuitems.map(row => (
                // use mid as key if unique
                <li key={row.mid} onClick={() => this.onMenuClick(row.mid)}>
                  <img src={row.icon} alt='' />{row.menu}
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    );
  }
}

export default MenuBar;
