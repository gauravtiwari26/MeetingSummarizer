import { Link, useLocation } from 'react-router-dom'
import './Layout.css'

function Layout({ children }) {
  const location = useLocation()
  
  return (
    <div className="layout">
      <nav className="navbar">
        <div className="container">
          <Link to="/" className="navbar-brand">
            Meeting Notes Summarizer
          </Link>
          <div className="navbar-nav">
            <Link 
              to="/" 
              className={location.pathname === '/' ? 'nav-link active' : 'nav-link'}
            >
              Meetings
            </Link>
            <Link 
              to="/upload" 
              className={location.pathname === '/upload' ? 'nav-link active' : 'nav-link'}
            >
              Upload & Process
            </Link>
          </div>
        </div>
      </nav>
      <main className="main-content">
        {children}
      </main>
    </div>
  )
}

export default Layout

