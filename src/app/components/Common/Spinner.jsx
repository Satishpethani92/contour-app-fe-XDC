import React from 'react';
import SVG from 'react-inlinesvg';

export default class Spinner extends React.Component {
  render() {
    return (
      <div className="vt-col col-12">
        <div className="cm-form-content-loading" data-testid="loading">
          <SVG
            src="/assets/svgs/load-c.svg"
            className="icon ion-load-c is-text-primary cm-form-content-loading-icon"
          ></SVG>
        </div>
      </div>
    );
  }
}
