import React from 'react';

const JiraWidgetUrl =
  'https://contour.atlassian.net/s/d41d8cd98f00b204e9800998ecf8427e-T/8ur02a/b/23/a44af77267a987a660377e5c46e0fb64/_/download/batch/com.atlassian.jira.collector.plugin.jira-issue-collector-plugin:issuecollector/com.atlassian.jira.collector.plugin.jira-issue-collector-plugin:issuecollector.js?locale=en-GB&collectorId=d0ab5c8d';

const withJiraHelpDesk = Component => {
  const isUAT = window.location.host.includes('uat');

  return class WrappedComponent extends React.Component {
    componentDidMount() {
      if (isUAT) {
        const script = document.createElement('script');

        script.src = JiraWidgetUrl;
        script.async = true;

        document.body.appendChild(script);
      }
    }

    render() {
      return <Component {...this.props} />;
    }
  };
};

export default withJiraHelpDesk;
