import { Link } from 'react-router-dom'
import PropTypes from 'prop-types'
import { AppBar, Toolbar, Button, Typography } from '@mui/material'

const Navigation = ({ user, handleLogout }) => {
  return (
    <AppBar position="static">
      <Toolbar>
        <Typography variant="h6" component="div" sx={{ flexGrow: 1 }}>
          Blog App
        </Typography>
        <Button color="inherit" component={Link} to="/">
          blogs
        </Button>
        {user ? (
          <>
            <Button color="inherit" component={Link} to="/create">
              New Blog
            </Button>
            {/* <Typography component="span" sx={{ mx: 2 }}>
              {user.name} logged in
            </Typography> */}
            <Button color="inherit" onClick={handleLogout}>
              logout
            </Button>
          </>
        ) : (
          <Button color="inherit" component={Link} to="/login">
            login
          </Button>
        )}
      </Toolbar>
    </AppBar>
  )
}

Navigation.propTypes = {
  user: PropTypes.shape({
    name: PropTypes.string,
  }),
  handleLogout: PropTypes.func.isRequired,
}

export default Navigation