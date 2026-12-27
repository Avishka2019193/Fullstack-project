import { useState } from 'react'
import PropTypes from 'prop-types'
import { TextField, Button, Box } from '@mui/material'

const LoginForm = ({ login }) => {
  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')

  const handleSubmit = async (event) => {
    event.preventDefault()
    await login(username, password)
  }

  return (
    <div>
      <h2>Log in to application</h2>
      <Box
        component="form"
        onSubmit={handleSubmit}
        sx={{ display: 'flex', flexDirection: 'column', gap: 2, maxWidth: 250 }}
      >
        <TextField
          variant="standard"
          label="username"
          name="Username"
          value={username}
          onChange={({ target }) => setUsername(target.value)}
        />
        <TextField
          variant="standard"
          label="password"
          name="Password"
          type="password"
          value={password}
          onChange={({ target }) => setPassword(target.value)}
        />
        <Button
          variant="contained"
          color="primary"
          type="submit"
          sx={{ alignSelf: 'flex-start' }}
        >
          login
        </Button>
      </Box>
    </div>
  )
}

LoginForm.propTypes = {
  login: PropTypes.func.isRequired,
}

export default LoginForm