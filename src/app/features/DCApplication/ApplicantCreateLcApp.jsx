import { compose } from '@reduxjs/toolkit';
import Spinner from 'Components/Common/Spinner';
import LcApplication from 'Components/LcForm/LcApplication';
import { Container } from 'Layouts';
import { LcPipe } from 'Pipes';
import React from 'react';
import { connect } from 'react-redux';
import { getParties } from 'Services';

import withDCAccessCheck from '../../hocs/withDCAccessCheck';
import { setBNOCacheStatus } from 'src/appv2/modules/app';

class ApplicantCreateLcApp extends React.Component {
  constructor(props) {
    super(props);
    this.state = {
      ...LcPipe.initForm(),
      contentFetched: false
    };
  }

  async componentDidMount() {
    const { currentIdentity, dispatch } = this.props;

    const { bnoCacheStatus, ...parties } = await getParties();
    dispatch(setBNOCacheStatus(bnoCacheStatus));

    const applicant = parties.current;
    this.setState({
      parties: {
        applicant: applicant,
        requestedBy: applicant
      },
      partyAddresses: {
        applicant: currentIdentity?.membershipMetadata?.address
      },
      applicantIdentifierType:
        currentIdentity?.membershipMetadata?.otherIdentifierType,
      applicantLEI: currentIdentity?.membershipMetadata?.aliases?.LEI,
      applicantSWIFTBEI:
        currentIdentity?.membershipMetadata?.aliases?.SWIFT_BEI,
      applicantLegalName: currentIdentity?.membershipMetadata?.legalName,
      applicableRules: 'EUCP_LATEST_VERSION',
      contentFetched: true
    });
  }

  render() {
    if (this.state.contentFetched === false) {
      return (
        <Container className="is-full">
          <div className="dp-side-container is-primary no-print">
            <div className="dp-side is-full"></div>
          </div>
          <Spinner></Spinner>
        </Container>
      );
    }

    return <LcApplication form="applicantApply" content={this.state} />;
  }
}

const mapStateToProps = state => ({
  currentIdentity: state.identity.currentIdentity
});

export default compose(
  withDCAccessCheck(),
  connect(mapStateToProps)
)(ApplicantCreateLcApp);
