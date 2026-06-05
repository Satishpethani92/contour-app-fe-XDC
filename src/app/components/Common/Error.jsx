import React from 'react';

export default class Error extends React.Component {
  constructor(props) {
    super(props);
    this.state = {
      open: false
    };
  }

  render() {
    let type = this.props.type || 'Oops';
    let message = 'Something went wrong, please try it later';

    if (typeof this.props.message === 'string') {
      message = this.props.message;
    } else if (typeof this.props.message === 'object') {
      message = JSON.stringify(this.props.message, null, 2);
    }

    return (
      <div className="error-container">
        <h2 className="error-title">Oops! :(</h2>
        <p className="error-description">Error type: {type}</p>
        {window.DEBUG_MODE && (
          <>
            <hr />
            <code className="error-code">
              <pre>{message}</pre>
            </code>
          </>
        )}
      </div>
    );
  }
}
