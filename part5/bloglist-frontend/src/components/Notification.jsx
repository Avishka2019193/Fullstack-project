import PropTypes from 'prop-types'
import { Alert } from '@mui/material'

const Notification = ({ message, type }) => {
  if (message === null) {
    return null
  }

  const kind = type === 'error' ? 'error' : 'success'

  return (
    <Alert severity={kind} className={kind} sx={{ mt: 2 }}>
      {message}
    </Alert>
  )
}

Notification.propTypes = {
  message: PropTypes.string,
  type: PropTypes.string,
}

export default Notification