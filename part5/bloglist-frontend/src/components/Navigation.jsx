import { Link } from 'react-router-dom'
import PropTypes from 'prop-types'

const Navigation = ({ user, handleLogout }) => {
  const navStyle = {
    background: 'lightgrey',
    padding: 5,
    marginBottom: 10,
  }

  const padding = { paddingRight: 10 }

  return (
    <nav style={navStyle}>
      <Link style={padding} to="/">blogs</Link>
      {user ? (
        <>
          <Link style={padding} to="/create">create new blog</Link>
          <span>
            {user.name} logged in{' '}
            <button onClick={handleLogout}>logout</button>
          </span>
        </>
      ) : (
        <Link style={padding} to="/login">login</Link>
      )}
    </nav>
  )
}

Navigation.propTypes = {
  user: PropTypes.shape({
    name: PropTypes.string,
  }),
  handleLogout: PropTypes.func.isRequired,
}

export default Navigation